/* Changing the email on an account, and feedback from the Help page (2026-12-26, the user: "create a page on design
   tales that helps people change/update their email … a help and faqs section … where people can leave feedback").
   Tables: d1/0016_account_help.sql.

   GET  /api/account                     who is signed in on this browser (student, admin or reader), and whether
                                         email changes are switched on
   POST /api/account/email               { next } when signed in: emails a link to the NEW address
                                         { current, next } when not: emails a link to the CURRENT address first (it
                                         proves the account is theirs); the answer is the same whether or not that
                                         address has an account
   GET  /api/account/email/pending?t=…   what a link would do (for the page to show before anything happens)
   POST /api/account/email/confirm       { t } does that link's step. A link's GET never changes anything: mail
                                         scanners open every link in an email, and one opening the CURRENT address's
                                         link would otherwise hand the account to whoever asked.
   POST /api/feedback                    { message, topic, name, email, page, website } anyone; website is a honeypot
   GET  /api/admin/feedback              admins: every message, newest first
   POST /api/admin/feedback              admins: { id, status: 'new' | 'done' }
   POST /api/admin/account/test-emails   admins: one copy of each account email to the organiser, with links that do nothing

   An account is an address in the cohort's sign-ups or students, the newsletter list or the reading subscriptions.
   Admin addresses are never changed here (the admins list is edited on /admin). The new address must not already
   have an account: two can't be merged safely, so that is refused and the person is pointed at Help.

   The account's mail goes out through Cloudflare Email Sending from the cohort's own domain (`from`), never with the
   organiser's hidden copy: each carries a link that acts on someone's account. */

const READER_COOKIE = 'dt_reader';
const CHANGE_MINUTES = 30;
const TOPICS = ['question', 'problem', 'idea', 'email', 'other'];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const validEmail = (e) => /^[^\s@<>"',;()]+@[^\s@<>"',;()]+\.[^\s@<>"',;()]{2,}$/.test(e) && e.length <= 254;
const clean = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

// every table that names a person by `email`. plain: rows simply move. keyed: `email` is (part of) the primary key,
// or of a unique pair, so a row the new address already has stays and the old one is dropped (cohort_students is
// here because one person saved twice, in different capitals, would otherwise collide with themselves).
const PLAIN = ['cohort_registrations', 'cohort_payments', 'student_sessions', 'reader_sessions', 'free_class_passes', 'email_passes'];
const KEYED = ['cohort_students', 'student_profiles', 'welcome_emails', 'newsletter_subscribers', 'newsletter_sends', 'free_class_picks', 'class_reminders', 'announcements', 'publication_subs'];

export function makeAccount({ SITE, json, fail, sha256, randomToken, now, cookieOf, sendMail, studentEmail, adminEmail, uploader, COPY_TO, from }) {
  const P = 'font:15px/1.55 -apple-system,Segoe UI,sans-serif;color:#222;margin:0 0 16px';
  const SMALL = 'font:13px/1.5 -apple-system,Segoe UI,sans-serif;color:#777;margin:0 0 12px';
  const BTN = 'display:inline-block;padding:11px 20px;border-radius:999px;background:#111;color:#fff;text-decoration:none;font:500 15px/1 -apple-system,Segoe UI,sans-serif';
  const linkOf = (t) => `${SITE}/change-email?t=${t}`;

  /* ---- the three emails ---- */
  // to the CURRENT address, when someone who isn't signed in asks
  const mailOld = (oldE, newE, t) => ({
    subject: 'Confirm the change of email on your Design Tales account',
    text: `Someone asked to change the email on your Design Tales account.\n\nFrom: ${oldE}\nTo: ${newE}\n\nIf that was you, open this link and confirm:\n${linkOf(t)}\n\nWe'll then send one more link to ${newE} to check it reaches you. This link expires in ${CHANGE_MINUTES} minutes.\n\nIf it wasn't you, ignore this email. Nothing changes unless the link is confirmed.\n\nDesign Tales`,
    html: `<p style="${P}">Someone asked to change the email on your Design Tales account.</p>`
      + `<p style="${P}">From: <b>${esc(oldE)}</b><br>To: <b>${esc(newE)}</b></p>`
      + `<p style="margin:0 0 16px"><a href="${linkOf(t)}" style="${BTN}">Review the change</a></p>`
      + `<p style="${P}">If that was you, open the link and confirm. We’ll then send one more link to ${esc(newE)} to check it reaches you.</p>`
      + `<p style="${SMALL}">The link expires in ${CHANGE_MINUTES} minutes. If it wasn’t you, ignore this email: nothing changes unless the link is confirmed.</p>`
      + `<p style="${SMALL}">Design Tales</p>`,
  });
  // to the NEW address
  const mailNew = (oldE, newE, t) => ({
    subject: 'Confirm your new email for Design Tales',
    text: `Confirm this address to use it for your Design Tales account.\n\nIt replaces: ${oldE}\n\nOpen this link and confirm:\n${linkOf(t)}\n\nThe link expires in ${CHANGE_MINUTES} minutes. If you didn't ask for this, ignore this email and nothing changes.\n\nDesign Tales`,
    html: `<p style="${P}">Confirm this address to use it for your Design Tales account.</p>`
      + `<p style="${P}">It replaces <b>${esc(oldE)}</b>.</p>`
      + `<p style="margin:0 0 16px"><a href="${linkOf(t)}" style="${BTN}">Confirm this email</a></p>`
      + `<p style="${SMALL}">The link expires in ${CHANGE_MINUTES} minutes. If you didn’t ask for this, ignore this email and nothing changes.</p>`
      + `<p style="${SMALL}">Design Tales</p>`,
  });
  // to the OLD address, once it's done
  const mailDone = (oldE, newE) => ({
    subject: 'The email on your Design Tales account was changed',
    text: `The email on your Design Tales account is now ${newE}.\n\nSign-in links, class emails and the newsletter go there from now on, and this address (${oldE}) no longer signs in.\n\nIf you didn't make this change, tell us straight away: ${SITE}/help#feedback\n\nDesign Tales`,
    html: `<p style="${P}">The email on your Design Tales account is now <b>${esc(newE)}</b>.</p>`
      + `<p style="${P}">Sign-in links, class emails and the newsletter go there from now on, and this address (${esc(oldE)}) no longer signs in.</p>`
      + `<p style="${SMALL}">If you didn’t make this change, <a href="${SITE}/help#feedback" style="color:#008fff">tell us straight away</a>.</p>`
      + `<p style="${SMALL}">Design Tales</p>`,
  });
  const mailFeedback = (f) => ({
    subject: `[Design Tales feedback] ${f.topic}: ${clean(f.message, 60)}${f.message.length > 60 ? '…' : ''}`, // clean(): one line, so a message can't add mail headers
    text: `${f.message}\n\nTopic: ${f.topic}\nName: ${f.name || '(none)'}\nReply to: ${f.email || '(none given)'}\nSigned in as: ${f.account_email || '(not signed in)'}\nPage: ${f.page || ''}\n\nAll feedback: ${SITE}/admin#feedback`,
    html: `<p style="${P};white-space:pre-wrap">${esc(f.message)}</p>`
      + `<p style="${SMALL}">Topic: ${esc(f.topic)}<br>Name: ${esc(f.name || '(none)')}<br>Reply to: ${esc(f.email || '(none given)')}<br>Signed in as: ${esc(f.account_email || '(not signed in)')}<br>Page: ${esc(f.page || '')}</p>`
      + `<p style="${SMALL}"><a href="${SITE}/admin#feedback" style="color:#008fff">All feedback</a></p>`,
  });
  const send = (env, to, mail) => sendMail(env, to, mail, { copy: false, from });

  /* ---- who ---- */
  async function whoami(req, env) {
    const id = cookieOf(req, READER_COOKIE);
    if (id) {
      const row = await env.cohort.prepare('SELECT email FROM reader_sessions WHERE id_hash = ? AND expires_at > ?').bind(await sha256(id), now()).first();
      if (row) return row.email.toLowerCase();
    }
    return (await studentEmail(req, env))?.toLowerCase() || null;
  }
  const one = (env, sql, email) => env.cohort.prepare(sql).bind(email).first();
  const isAdmin = async (env, email) => !!(await one(env, 'SELECT 1 FROM admins WHERE lower(email) = ?', email));
  async function hasAccount(env, email) {
    for (const t of ['cohort_registrations', 'cohort_students', 'newsletter_subscribers', 'publication_subs']) if (await one(env, `SELECT 1 FROM ${t} WHERE lower(email) = ?`, email)) return true;
    return false;
  }
  // the new address may be on the newsletter list (the lists just merge), but not a student, a subscriber or an admin
  async function taken(env, email) {
    for (const t of ['admins', 'cohort_registrations', 'cohort_students', 'publication_subs', 'student_profiles']) if (await one(env, `SELECT 1 FROM ${t} WHERE lower(email) = ?`, email)) return true;
    return false;
  }
  const open = (env) => String(env.EMAIL_CHANGE_OPEN || '') === '1';
  const ipHash = async (req) => { const ip = req.headers.get('cf-connecting-ip') || ''; return ip ? (await sha256('ip:' + ip)).slice(0, 32) : null; };
  const hourAgo = () => new Date(Date.now() - 3600e3).toISOString();

  async function makeToken(env, oldE, newE, stage, ip) {
    const t = randomToken();
    await env.cohort.prepare('DELETE FROM email_changes WHERE expires_at < ?').bind(now() - 3600).run(); // kept an hour past expiry, for the rate limits
    await env.cohort.prepare('INSERT INTO email_changes (token_hash, old_email, new_email, stage, expires_at, ip_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(await sha256(t), oldE, newE, stage, now() + CHANGE_MINUTES * 60, ip, new Date().toISOString()).run();
    return t;
  }

  /* ---- the move ---- */
  async function move(env, oldE, newE) {
    if (await isAdmin(env, oldE)) return 'admin';
    if (await taken(env, newE)) return 'taken';
    const prof = await env.cohort.prepare('SELECT photo_key FROM student_profiles WHERE email = ?').bind(oldE).first();
    const db = env.cohort, stmts = [];
    for (const t of PLAIN) stmts.push(db.prepare(`UPDATE ${t} SET email = ?1 WHERE lower(email) = ?2`).bind(newE, oldE));
    for (const t of KEYED) {
      stmts.push(db.prepare(`UPDATE OR IGNORE ${t} SET email = ?1 WHERE lower(email) = ?2`).bind(newE, oldE));
      stmts.push(db.prepare(`DELETE FROM ${t} WHERE lower(email) = ?1`).bind(oldE));
    }
    stmts.push(db.prepare('DELETE FROM login_links WHERE lower(email) = ?').bind(oldE)); // unspent sign-in links for the old address
    stmts.push(db.prepare('DELETE FROM email_changes WHERE old_email = ?').bind(oldE));
    stmts.push(db.prepare('INSERT INTO email_change_log (old_email, new_email, changed_at) VALUES (?, ?, ?)').bind(oldE, newE, new Date().toISOString()));
    await db.batch(stmts); // one transaction: all of it or none
    // the photo's file is named after the address it belongs to (index.js photoHash), so it moves too
    if (prof?.photo_key) {
      try {
        const ext = prof.photo_key.split('.').pop();
        const key = `profiles/${(await sha256('profile:' + newE)).slice(0, 24)}.${ext}`;
        const obj = await env.RECORDINGS.get(prof.photo_key);
        if (obj) {
          await env.RECORDINGS.put(key, await obj.arrayBuffer(), { httpMetadata: { contentType: obj.httpMetadata?.contentType || 'image/png' } });
          await db.prepare('UPDATE student_profiles SET photo_key = ?, updated_at = ? WHERE email = ?').bind(key, new Date().toISOString(), newE).run();
          await env.RECORDINGS.delete(prof.photo_key);
        }
      } catch (e) { console.error('photo move', String(e && e.message)); }
    }
    return 'ok';
  }

  /* ---- routes ---- */
  async function request(req, env) {
    const b = await req.json().catch(() => ({}));
    const done = (sent, to = null) => json({ data: { sent, to }, error: null });
    if (b.website) return done('old'); // a bot
    const next = String(b.next || '').trim().toLowerCase();
    if (!validEmail(next)) return fail('Enter a valid new email address.');
    if (!open(env)) return fail('Email changes aren’t switched on yet. Leave us a message on the Help page and we’ll change it for you.', 'closed', 503);
    const ip = await ipHash(req);
    if (ip && (await env.cohort.prepare('SELECT COUNT(*) n FROM email_changes WHERE ip_hash = ? AND created_at > ?').bind(ip, hourAgo()).first()).n >= 8) return fail('Too many tries. Wait an hour and try again.', 'rate', 429);
    const me = await whoami(req, env);
    const count = async (oldE) => (await env.cohort.prepare('SELECT COUNT(*) n FROM email_changes WHERE old_email = ? AND created_at > ?').bind(oldE, hourAgo()).first()).n;
    if (me) {
      if (next === me) return fail('That’s already the email on your account.');
      if (await isAdmin(env, me)) return fail('Admin addresses are changed on the admin page, under Admins.', 'admin', 403);
      if ((await count(me)) >= 5) return fail('Too many tries. Wait an hour and try again.', 'rate', 429);
      const t = await makeToken(env, me, next, 'new', ip);
      try { await send(env, next, mailNew(me, next, t)); } catch (e) { console.error('email change mail', String(e && e.message)); return fail('We couldn’t send the email just now. Try again in a minute.', 'email_failed', 502); }
      return done('new', next);
    }
    const current = String(b.current || '').trim().toLowerCase();
    if (!validEmail(current)) return fail('Enter the email your account uses now.');
    if (current === next) return fail('The new email is the same as the current one.');
    // from here the answer is always the same, so the form never tells anyone which addresses have accounts
    if ((await hasAccount(env, current)) && !(await isAdmin(env, current)) && (await count(current)) < 3) {
      const t = await makeToken(env, current, next, 'old', ip);
      try { await send(env, current, mailOld(current, next, t)); } catch (e) { console.error('email change mail', String(e && e.message)); }
    }
    return done('old');
  }

  const rowOf = async (env, t) => (/^[0-9a-f]{64}$/.test(t || '') ? env.cohort.prepare('SELECT * FROM email_changes WHERE token_hash = ?').bind(await sha256(t)).first() : null);
  const GONE = () => fail('This link has expired or was already used. Start again and we’ll send a new one.', 'expired', 410);

  async function pending(url, env) {
    const row = await rowOf(env, url.searchParams.get('t'));
    if (!row || row.expires_at < now()) return GONE();
    return json({ data: { stage: row.stage, from: row.old_email, to: row.new_email }, error: null });
  }

  async function confirm(req, env) {
    const { t } = await req.json().catch(() => ({}));
    const row = await rowOf(env, t);
    if (!row || row.expires_at < now()) return GONE();
    const spend = () => env.cohort.prepare('DELETE FROM email_changes WHERE token_hash = ? RETURNING token_hash').bind(row.token_hash).first();
    if (row.stage === 'old') {
      if (!(await spend())) return GONE(); // two taps at once: only the first goes on
      const t2 = await makeToken(env, row.old_email, row.new_email, 'new', row.ip_hash);
      try { await send(env, row.new_email, mailNew(row.old_email, row.new_email, t2)); } catch (e) { console.error('email change mail', String(e && e.message)); return fail('We couldn’t send the email to your new address just now. Start again in a minute.', 'email_failed', 502); }
      return json({ data: { stage: 'old', to: row.new_email }, error: null });
    }
    if (!(await spend())) return GONE();
    const r = await move(env, row.old_email, row.new_email);
    if (r === 'taken') return fail('That address already has a Design Tales account, so the two can’t be joined here. Leave us a message on the Help page and we’ll sort it out.', 'taken', 409);
    if (r === 'admin') return fail('Admin addresses are changed on the admin page, under Admins.', 'admin', 403);
    await send(env, row.old_email, mailDone(row.old_email, row.new_email)).catch((e) => console.error('email changed notice', String(e && e.message)));
    return json({ data: { stage: 'new', done: true, email: row.new_email }, error: null });
  }

  async function feedback(req, env) {
    const b = await req.json().catch(() => ({}));
    if (b.website) return json({ data: { ok: true }, error: null }); // a bot
    const message = String(b.message ?? '').replace(/\r/g, '').trim().slice(0, 4000);
    if (message.length < 5) return fail('Write a little more so we can help.');
    const email = String(b.email || '').trim().toLowerCase();
    if (email && !validEmail(email)) return fail('That email doesn’t look right. Fix it, or leave it empty.');
    const ip = await ipHash(req);
    if (ip && (await env.cohort.prepare('SELECT COUNT(*) n FROM feedback WHERE ip_hash = ? AND created_at > ?').bind(ip, hourAgo()).first()).n >= 5) return fail('That’s a lot of messages. Wait an hour and try again.', 'rate', 429);
    const f = { topic: TOPICS.includes(b.topic) ? b.topic : 'other', message, name: clean(b.name, 80) || null, email: email || null, account_email: await whoami(req, env), page: clean(b.page, 200) || null };
    await env.cohort.prepare('INSERT INTO feedback (created_at, topic, message, name, email, account_email, page, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(new Date().toISOString(), f.topic, f.message, f.name, f.email, f.account_email, f.page, ip).run();
    // the organiser hears about it by email; the message is saved either way
    await send(env, COPY_TO, mailFeedback(f)).catch((e) => console.error('feedback mail', String(e && e.message)));
    return json({ data: { ok: true }, error: null });
  }

  async function admin(req, env, url) {
    const p = url.pathname;
    if (p === '/api/admin/account/test-emails' && req.method === 'POST') {
      if (!(await uploader(req, env))) return fail('Admins only.', 'forbidden', 403);
      const oldE = 'old.address@example.com', newE = 'new.address@example.com', t = '0'.repeat(64);
      const mails = [mailOld(oldE, newE, t), mailNew(oldE, newE, t), mailDone(oldE, newE), mailFeedback({ topic: 'question', message: 'A sample message left on the Help page.\nIt can run over a few lines.', name: 'Sample Person', email: 'sample@example.com', account_email: null, page: '/help' })];
      for (const m of mails) await send(env, COPY_TO, { ...m, subject: '[Test] ' + m.subject });
      return json({ data: { test: true, sent: mails.length }, error: null });
    }
    if (!(await adminEmail(req, env))) return fail('Admins only.', 'forbidden', 403);
    if (p === '/api/admin/feedback' && req.method === 'GET') {
      const rows = (await env.cohort.prepare('SELECT id, created_at, topic, message, name, email, account_email, page, status FROM feedback ORDER BY created_at DESC LIMIT 500').all()).results;
      return json({ data: { feedback: rows }, error: null });
    }
    if (p === '/api/admin/feedback' && req.method === 'POST') {
      const { id, status } = await req.json().catch(() => ({}));
      if (!Number.isInteger(id) || !['new', 'done'].includes(status)) return fail('Which message, and new or done?', 'bad_request', 400);
      await env.cohort.prepare('UPDATE feedback SET status = ? WHERE id = ?').bind(status, id).run();
      return json({ data: { id, status }, error: null });
    }
    return null;
  }

  async function handle(req, env, url) {
    const p = url.pathname, m = req.method;
    if (p === '/api/account' && m === 'GET') return json({ data: { email: await whoami(req, env), open: open(env) }, error: null });
    if (p === '/api/account/email' && m === 'POST') return request(req, env);
    if (p === '/api/account/email/pending' && m === 'GET') return pending(url, env);
    if (p === '/api/account/email/confirm' && m === 'POST') return confirm(req, env);
    if (p === '/api/feedback' && m === 'POST') return feedback(req, env);
    if (p === '/api/admin/feedback' || p === '/api/admin/account/test-emails') return admin(req, env, url);
    return null;
  }
  return { handle };
}
