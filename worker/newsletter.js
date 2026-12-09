/* The Design Tales newsletter (2026-12-09). Own list in D1 (d1/0008_newsletter.sql), sent through the same sendMail as
   every other email the site sends.

   POST /api/newsletter/subscribe            { email, source, website } anyone; website is a honeypot
   GET  /api/newsletter/unsubscribe?t=…      a small page asking to confirm (link scanners only ever GET, so a GET
                                             never unsubscribes anyone)
   POST /api/newsletter/unsubscribe?t=…      does it; also the one-click POST mail apps send (RFC 8058)
   GET  /api/admin/newsletter                admins: subscriber counts and list, and the issues
   POST /api/admin/newsletter/issue          admins: create or save a draft { id?, subject, preheader, body }
   POST /api/admin/newsletter/delete         admins: delete a draft { id }
   POST /api/admin/newsletter/preview        admins: { subject, preheader, body } → the email's HTML
   POST /api/admin/newsletter/send           admins: { id, test: true } sends one copy to the admin;
                                             { id } sends the next batch to subscribers who haven't had it and says
                                             how many remain, so the admin page calls it until nothing does

   Newsletter mail never carries the organiser's hidden copy: one per subscriber would flood that inbox. The test
   send is the organiser's copy. */

const SITE = 'https://cohort.paulelite.com';
const BATCH = 10; // emails per request, well inside a Worker's subrequest limit

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 254;
const nowIso = () => new Date().toISOString();

const FONT = "Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const DISPLAY = "'Hedvig Letters Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";

/* ---- the body: plain text with a little markdown ---- */
function inline(s) {
  let t = esc(s);
  t = t.replace(/\*\*(.+?)\*\*/g, '<strong style="font-weight:600;color:#1F1F1F;">$1</strong>');
  t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" style="color:#1F1F1F;text-decoration:underline;">$1</a>');
  t = t.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" style="color:#1F1F1F;text-decoration:underline;">$2</a>');
  return t;
}
// paragraphs split on blank lines; a heading line, and a run of list lines, are blocks of their own even without one
function blocks(body) {
  const out = [];
  for (const chunk of String(body || '').replace(/\r/g, '').split(/\n{2,}/)) {
    let cur = [], kind = '';
    const flush = () => { if (cur.length) out.push(cur.join('\n')); cur = []; kind = ''; };
    for (const raw of chunk.split('\n')) {
      const line = raw.trimEnd();
      if (!line.trim()) continue;
      const k = /^## /.test(line) ? 'h' : /^[-*] /.test(line) ? 'li' : 'p';
      if (k === 'h') { flush(); out.push(line); continue; }
      if (k !== kind) flush();
      kind = k; cur.push(line);
    }
    flush();
  }
  return out;
}
function bodyHtml(body) {
  return blocks(body).map((b) => {
    if (b.startsWith('## ')) return `<h2 style="margin:28px 0 10px;font-family:${DISPLAY};font-weight:400;font-size:22px;line-height:28px;letter-spacing:-0.01em;color:#1F1F1F;">${inline(b.slice(3))}</h2>`;
    const lines = b.split('\n');
    if (lines.every((l) => /^[-*] /.test(l))) return `<ul style="margin:0 0 16px;padding-left:20px;">${lines.map((l) => `<li style="margin:0 0 6px;">${inline(l.slice(2))}</li>`).join('')}</ul>`;
    return `<p style="margin:0 0 16px;">${lines.map(inline).join('<br>')}</p>`;
  }).join('\n');
}
function bodyText(body) {
  return blocks(body).map((b) => b.replace(/^## /, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1 ($2)')).join('\n\n');
}

export function renderIssue({ subject, preheader, body }, unsubUrl) {
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting"><meta name="color-scheme" content="light only"><title>${esc(subject)}</title>
<style>
  @font-face { font-family: 'Hedvig Letters Sans'; src: url('${SITE}/fonts/HedvigLettersSans.woff2') format('woff2'); font-weight: 400; }
  body { margin: 0; padding: 0; background: #F4F4F4; -webkit-text-size-adjust: 100%; }
  @media (max-width: 620px) { .wrap { width: 100% !important; } .pad { padding-left: 24px !important; padding-right: 24px !important; } .h1 { font-size: 28px !important; line-height: 32px !important; } }
</style></head>
<body style="margin:0;padding:0;background:#F4F4F4;">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${esc(preheader || '')}&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F4F4F4;"><tr><td align="center" style="padding:40px 12px 56px;">
  <table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;background:#FFFFFF;border:1px solid #EBEBEB;border-radius:12px;">
    <tr><td class="pad" style="padding:40px 48px 8px;">
      <a href="${SITE}"><img src="${SITE}/brand/designtales-email.png" width="84" height="48" alt="Design Tales" style="display:block;border:0;width:84px;height:auto;"></a>
      <h1 class="h1" style="margin:28px 0 0;font-family:${DISPLAY};font-weight:400;font-size:34px;line-height:38px;letter-spacing:-0.02em;color:#1F1F1F;">${esc(subject)}</h1>
    </td></tr>
    <tr><td class="pad" style="padding:20px 48px 24px;font-family:${FONT};font-size:16px;line-height:26px;color:#454545;">
${bodyHtml(body)}
    </td></tr>
    <tr><td class="pad" style="padding:0 48px;"><div style="height:1px;background:#EBEBEB;line-height:1px;font-size:0;">&nbsp;</div></td></tr>
    <tr><td class="pad" style="padding:24px 48px 36px;font-family:${FONT};">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle" style="padding-right:12px;"><img src="${SITE}/brand/paul.jpg" width="40" height="40" alt="Paul Elite" style="display:block;border:0;border-radius:20px;"></td>
        <td valign="middle" style="font-size:15px;line-height:22px;"><strong style="font-weight:600;color:#1F1F1F;">Paul Elite</strong><br><span style="color:#707070;">Design Tales</span></td>
      </tr></table>
    </td></tr>
  </table>
  <table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;">
    <tr><td class="pad" style="padding:24px 48px 0;font-family:${FONT};font-size:12px;line-height:18px;color:#707070;">
      You're getting this because you subscribed to the Design Tales newsletter.<br>
      <a href="${unsubUrl}" style="color:#707070;">Unsubscribe</a> &middot; <a href="${SITE}" style="color:#707070;">cohort.paulelite.com</a>
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;
  const text = `${subject}\n\n${bodyText(body)}\n\nPaul Elite\nDesign Tales\n\n--\nYou're getting this because you subscribed to the Design Tales newsletter.\nUnsubscribe: ${unsubUrl}\n`;
  return { html, text };
}

/* ---- the unsubscribe page, drawn by the Worker ---- */
function page(title, body, form = '') {
  return new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} · Design Tales</title>
<style>@font-face{font-family:'Hedvig Letters Sans';src:url('/fonts/HedvigLettersSans.woff2') format('woff2')}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f4f4;font:16px/1.6 Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#454545}
main{width:min(440px,calc(100vw - 48px));background:#fff;border:1px solid #ebebeb;border-radius:12px;padding:36px}
img{display:block;width:84px;height:auto;margin-bottom:24px}h1{margin:0 0 8px;font:400 28px/1.15 'Hedvig Letters Sans',sans-serif;letter-spacing:-.02em;color:#1f1f1f}
p{margin:0 0 20px}button{height:40px;padding:0 18px;border:1px solid #1f1f1f;border-radius:8px;background:#1f1f1f;color:#fff;font:500 15px Inter,sans-serif;cursor:pointer;transition:transform 150ms ease-out}
button:active{transform:scale(.97)}a{color:#1f1f1f}</style></head>
<body><main><img src="/brand/designtales-email.png" alt="Design Tales"><h1>${esc(title)}</h1><p>${body}</p>${form}</main></body></html>`,
  { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
}

export function makeNewsletter({ json, fail, adminEmail, sendMail, randomToken }) {
  async function subscribe(req, env) {
    let b; try { b = await req.json(); } catch { return fail('Bad request'); }
    if (b.website) return json({ data: { ok: true }, error: null }); // a bot filled the hidden field
    const email = String(b.email || '').trim().toLowerCase();
    if (!validEmail(email)) return fail('Enter a valid email address.', 'invalid_email');
    const source = String(b.source || '').slice(0, 40) || null;
    const row = await env.cohort.prepare('SELECT status FROM newsletter_subscribers WHERE email = ?').bind(email).first();
    if (!row) await env.cohort.prepare('INSERT INTO newsletter_subscribers (email, status, token, source, created_at) VALUES (?, ?, ?, ?, ?)').bind(email, 'active', randomToken(), source, nowIso()).run();
    else if (row.status !== 'active') await env.cohort.prepare("UPDATE newsletter_subscribers SET status = 'active', unsubscribed_at = NULL WHERE email = ?").bind(email).run();
    return json({ data: { ok: true }, error: null });
  }

  async function unsubscribe(req, env, url) {
    const t = url.searchParams.get('t') || '';
    const row = t && await env.cohort.prepare('SELECT email, status FROM newsletter_subscribers WHERE token = ?').bind(t).first();
    if (!row) return page('Link not recognised', 'This unsubscribe link doesn’t match anyone on the list. If you keep getting the newsletter, reply to any issue and I’ll take you off.');
    if (req.method === 'POST') {
      await env.cohort.prepare("UPDATE newsletter_subscribers SET status = 'unsubscribed', unsubscribed_at = ? WHERE token = ?").bind(nowIso(), t).run();
      return page('You’re unsubscribed', `${esc(row.email)} won’t get the Design Tales newsletter any more. Changed your mind? <a href="/newsletter">Subscribe again</a>.`);
    }
    if (row.status !== 'active') return page('Already unsubscribed', `${esc(row.email)} isn’t getting the newsletter. <a href="/newsletter">Subscribe again</a>.`);
    return page('Unsubscribe?', `Stop sending the Design Tales newsletter to ${esc(row.email)}?`,
      `<form method="post" action="/api/newsletter/unsubscribe?t=${encodeURIComponent(t)}"><button type="submit">Unsubscribe</button></form>`);
  }

  const unsubUrl = (token) => `${SITE}/api/newsletter/unsubscribe?t=${encodeURIComponent(token)}`;
  const listHeaders = (token) => ({ 'List-Unsubscribe': `<${unsubUrl(token)}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' });

  async function admin(req, env, url) {
    const me = await adminEmail(req, env);
    if (!me) return fail('Not allowed', '42501', 403);
    const path = url.pathname.slice('/api/admin/newsletter'.length);
    if (path === '' && req.method === 'GET') {
      const subs = (await env.cohort.prepare('SELECT email, status, source, created_at, unsubscribed_at FROM newsletter_subscribers ORDER BY created_at DESC').all()).results;
      const issues = (await env.cohort.prepare('SELECT * FROM newsletter_issues ORDER BY created_at DESC').all()).results;
      return json({ data: { subscribers: subs, issues }, error: null });
    }
    let b; try { b = await req.json(); } catch { return fail('Bad request'); }
    if (path === '/issue') {
      const v = { subject: String(b.subject || '').slice(0, 200), preheader: String(b.preheader || '').slice(0, 200), body: String(b.body || '').slice(0, 50000) };
      if (b.id) {
        const cur = await env.cohort.prepare('SELECT status FROM newsletter_issues WHERE id = ?').bind(b.id).first();
        if (!cur) return fail('Not found', 'not_found', 404);
        if (cur.status !== 'draft') return fail('This issue has already gone out, so it can’t be changed.', 'sent');
        await env.cohort.prepare('UPDATE newsletter_issues SET subject = ?, preheader = ?, body = ? WHERE id = ?').bind(v.subject, v.preheader, v.body, b.id).run();
        return json({ data: { id: b.id }, error: null });
      }
      const id = crypto.randomUUID();
      await env.cohort.prepare('INSERT INTO newsletter_issues (id, subject, preheader, body, status, created_at) VALUES (?, ?, ?, ?, ?, ?)').bind(id, v.subject, v.preheader, v.body, 'draft', nowIso()).run();
      return json({ data: { id }, error: null });
    }
    if (path === '/delete') {
      await env.cohort.prepare("DELETE FROM newsletter_issues WHERE id = ? AND status = 'draft'").bind(b.id).run();
      return json({ data: { ok: true }, error: null });
    }
    if (path === '/preview') return json({ data: { html: renderIssue(b, unsubUrl('preview')).html }, error: null });
    if (path === '/send') {
      const issue = await env.cohort.prepare('SELECT * FROM newsletter_issues WHERE id = ?').bind(b.id).first();
      if (!issue) return fail('Not found', 'not_found', 404);
      if (!issue.subject.trim() || !issue.body.trim()) return fail('Add a subject and some text first.', 'empty');
      if (b.test) {
        const { html, text } = renderIssue(issue, unsubUrl('preview'));
        await sendMail(env, me, { subject: `[Test] ${issue.subject}`, html, text }, { copy: false });
        return json({ data: { sent: 1, remaining: 0, to: me }, error: null });
      }
      if (issue.status === 'sent') return json({ data: { sent: 0, remaining: 0, done: true }, error: null });
      if (issue.status === 'draft') await env.cohort.prepare("UPDATE newsletter_issues SET status = 'sending' WHERE id = ?").bind(issue.id).run();
      const todo = (await env.cohort.prepare(`SELECT s.email, s.token FROM newsletter_subscribers s WHERE s.status = 'active'
        AND NOT EXISTS (SELECT 1 FROM newsletter_sends d WHERE d.issue_id = ? AND d.email = s.email) ORDER BY s.created_at LIMIT ?`).bind(issue.id, BATCH).all()).results;
      let sent = 0; const failed = [];
      for (const s of todo) {
        const { html, text } = renderIssue(issue, unsubUrl(s.token));
        try {
          await sendMail(env, s.email, { subject: issue.subject, html, text, headers: listHeaders(s.token) }, { copy: false });
          await env.cohort.prepare('INSERT OR IGNORE INTO newsletter_sends (issue_id, email, sent_at) VALUES (?, ?, ?)').bind(issue.id, s.email, nowIso()).run();
          sent++;
        } catch (e) { console.error('newsletter send', s.email, String(e && e.message)); failed.push(s.email); }
      }
      if (failed.length && !sent) return fail(`Couldn’t send to ${failed.join(', ')}. Try again in a minute.`, 'send_failed', 502);
      const left = (await env.cohort.prepare(`SELECT COUNT(*) n FROM newsletter_subscribers s WHERE s.status = 'active'
        AND NOT EXISTS (SELECT 1 FROM newsletter_sends d WHERE d.issue_id = ? AND d.email = s.email)`).bind(issue.id).first()).n;
      const total = (await env.cohort.prepare('SELECT COUNT(*) n FROM newsletter_sends WHERE issue_id = ?').bind(issue.id).first()).n;
      if (!left) await env.cohort.prepare("UPDATE newsletter_issues SET status = 'sent', sent_at = ?, sent_count = ? WHERE id = ?").bind(nowIso(), total, issue.id).run();
      else await env.cohort.prepare('UPDATE newsletter_issues SET sent_count = ? WHERE id = ?').bind(total, issue.id).run();
      return json({ data: { sent, remaining: left, total, failed, done: !left }, error: null });
    }
    return fail('Not found', 'not_found', 404);
  }

  return { subscribe, unsubscribe, admin };
}
