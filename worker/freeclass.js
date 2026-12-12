/* One free class for past students (2026-12-12).
   GET  /api/free-class?t=TOKEN         who the link is for, the sessions still to come, and their pick
   GET  /api/free-class/sessions        the whole timeline, each marked whether it has started (the open page)
   POST /api/free-class {t | email, date}  book (or change) their one class; a confirmation email follows (it
                                        carries a personal link to change it). Without a link, the typed email must
                                        be a past student's; the confirmation goes to that address.
   POST /api/free-class/link {email}    a past student who has no link asks for one; the answer is the same either way
   GET  /api/admin/free-class           every pick, how many asked for a link, the sessions (admins)
   POST /api/admin/free-class/remove {email}  takes a booking off (admins)
   A past student = in an earlier cohort's list, not in the current cohort, not a paying member. */
import { TIMELINE } from '../src/timeline/timeline.js';

// Meet rooms known so far; for the rest the link comes by email on the day
const MEET = { '2026-12-12': 'https://meet.google.com/teo-ogoz-piq' };
const WAT = '+01:00';

export function makeFreeClass({ json, fail, sendMail, sha256, randomToken, adminEmail, SITE }) {
  const lower = (e) => String(e || '').trim().toLowerCase();
  const startOf = (s) => new Date(`${s.date}T${/5:30/.test(s.time) ? '17:30' : '18:00'}:00${WAT}`);
  // the sessions still to come, after the opening class (that was the introduction)
  const upcoming = (now = new Date()) => TIMELINE.sessions
    .filter((s, i) => i > 0 && s.date && startOf(s) > now)
    .map((s) => ({ date: s.date, title: s.title, type: s.type, time: '6 PM WAT', topics: s.topics || [] }));
  // the whole timeline for the page: the ones that have taken place are shown, greyed and not bookable
  const allSessions = (now = new Date()) => TIMELINE.sessions
    .filter((s) => s.date)
    .map((s) => ({ date: s.date, title: s.title, type: s.type, time: '6 PM WAT', started: startOf(s) <= now }));

  async function current(env) {
    const s = await env.cohort.prepare('SELECT cohort_number FROM settings WHERE id = 1').first().catch(() => null);
    return s && s.cohort_number != null ? String(s.cohort_number) : '';
  }
  async function isPastStudent(env, email) {
    const cur = await current(env);
    const past = await env.cohort.prepare('SELECT 1 FROM cohort_students WHERE lower(email) = ? AND cohort_number <> ? LIMIT 1').bind(email, cur).first();
    if (!past) return false;
    const now = await env.cohort.prepare('SELECT 1 FROM cohort_students WHERE lower(email) = ? AND cohort_number = ? UNION SELECT 1 FROM cohort_registrations WHERE lower(email) = ? AND paid_at IS NOT NULL LIMIT 1').bind(email, cur, email).first();
    return !now;
  }
  async function passEmail(env, t) {
    if (!/^[0-9a-f]{64}$/.test(String(t || ''))) return null;
    const row = await env.cohort.prepare('SELECT email FROM free_class_passes WHERE token_hash = ?').bind(await sha256(t)).first();
    return row ? row.email : null;
  }
  async function newPass(env, email) {
    const t = randomToken();
    await env.cohort.prepare('INSERT INTO free_class_passes (token_hash, email) VALUES (?, ?)').bind(await sha256(t), email).run();
    return `${SITE}/free-class?t=${t}`;
  }

  const day = (d) => new Date(`${d}T12:00:00${WAT}`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Lagos' });

  async function confirm(env, email, s, link) {
    const meet = MEET[s.date];
    const when = `${day(s.date)}, 6 PM WAT`;
    const text = [
      `You're booked: ${s.title}.`, '',
      `${when}, on Google Meet.`,
      meet ? `Join here: ${meet}` : 'The Meet link comes by email on the morning of the class.', '',
      `Changed your mind? Choose another class before this one starts: ${link}`, '',
      'Want the rest of the cohort too? The remaining sessions, every recording and the dashboard are ₦66,000 for past students (usually ₦100,000):',
      `${SITE}/join/66`, '',
      'See you there,', 'Paul Elite', '', '--', 'Design Tales · designtales.dev',
    ].join('\n');
    const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const html = `<!DOCTYPE html><html><body style="margin:0;background:#F4F4F4;"><div style="max-width:560px;margin:0 auto;padding:32px 20px;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#454545;font-size:16px;line-height:26px;">
<div style="background:#fff;border:1px solid #EBEBEB;border-radius:16px;padding:36px 40px;">
<img src="${SITE}/brand/designtales-email.png" width="84" alt="Design Tales" style="display:block;width:84px;height:auto;">
<p style="margin:28px 0 0;font-family:'Courier New',Courier,monospace;font-size:13px;letter-spacing:0.08em;color:#857148;">YOUR FREE CLASS</p>
<h1 style="margin:8px 0 0;font-weight:400;font-size:32px;line-height:38px;letter-spacing:-0.02em;color:#1F1F1F;">${esc(s.title)}</h1>
<p style="margin:16px 0 0;color:#1F1F1F;">${esc(when)}, on Google Meet.</p>
${meet ? `<p style="margin:20px 0 0;"><a href="${meet}" style="display:inline-block;padding:12px 20px;background:#FFC93F;border:1px solid #E9A514;border-radius:8px;color:#2A1E00;font-weight:600;text-decoration:none;">Join on Google Meet</a></p>` : '<p style="margin:12px 0 0;">The Meet link comes by email on the morning of the class.</p>'}
<p style="margin:20px 0 0;font-size:14px;color:#707070;">Changed your mind? <a href="${link}" style="color:#707070;">Choose another class</a> before this one starts.</p>
<p style="margin:24px 0 0;padding-top:20px;border-top:1px solid #EBEBEB;">Want the rest of the cohort too? The remaining sessions, every recording and the dashboard are <strong style="color:#1F1F1F;">₦66,000</strong> for past students (usually ₦100,000). <a href="${SITE}/join/66" style="color:#1F1F1F;">Join at ₦66,000</a></p>
<p style="margin:24px 0 0;">See you there,<br><strong style="color:#1F1F1F;font-weight:600;">Paul Elite</strong></p>
</div><p style="margin:16px 0 0;font-size:12px;color:#707070;padding:0 8px;">Design Tales · <a href="${SITE}" style="color:#707070;">designtales.dev</a></p></div></body></html>`;
    await sendMail(env, email, { subject: `You're booked: ${s.title}, ${day(s.date)}`, text, html });
  }

  async function handle(req, env, url) {
    if (url.pathname === '/api/admin/free-class' && req.method === 'GET') {
      if (!(await adminEmail(req, env))) return fail('Admins only', 'forbidden', 403);
      const picks = (await env.cohort.prepare('SELECT email, session_date, picked_at FROM free_class_picks ORDER BY session_date, picked_at').all()).results;
      const asked = await env.cohort.prepare('SELECT COUNT(DISTINCT email) n FROM free_class_passes').first();
      const sessions = TIMELINE.sessions.filter((x, i) => i > 0 && x.date).map((x) => ({ date: x.date, title: x.title, type: x.type, started: startOf(x) <= new Date(), meet: MEET[x.date] || null }));
      return json({ data: { picks, asked: asked ? asked.n : 0, sessions }, error: null });
    }
    // an admin takes a booking off (the person can book again with their link)
    if (url.pathname === '/api/admin/free-class/remove' && req.method === 'POST') {
      if (!(await adminEmail(req, env))) return fail('Admins only', 'forbidden', 403);
      const { email } = await req.json().catch(() => ({}));
      await env.cohort.prepare('DELETE FROM free_class_picks WHERE email = ?').bind(lower(email)).run();
      return json({ data: { ok: true }, error: null });
    }
    if (url.pathname === '/api/free-class' && req.method === 'GET') {
      const email = await passEmail(env, url.searchParams.get('t'));
      if (!email) return fail('This link isn’t valid. Ask for a new one below.', 'bad_link', 404);
      const pick = await env.cohort.prepare('SELECT session_date FROM free_class_picks WHERE email = ?').bind(email).first();
      return json({ data: { email, sessions: allSessions(), picked: pick ? pick.session_date : null }, error: null });
    }
    if (url.pathname === '/api/free-class/sessions' && req.method === 'GET') {
      return json({ data: { sessions: allSessions() }, error: null });
    }
    if (url.pathname === '/api/free-class' && req.method === 'POST') {
      const { t, date, email: typed, website } = await req.json().catch(() => ({}));
      if (website) return json({ data: { picked: date, meet: null }, error: null });
      // with a personal link the email is known; on the open page the person types the one from their old cohort
      let email = t ? await passEmail(env, t) : lower(typed);
      if (t && !email) return fail('This link isn’t valid. Enter your email instead.', 'bad_link', 404);
      if (!t && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail('Enter the email you used in your cohort.', 'invalid_email');
      if (!(await isPastStudent(env, email))) return fail(t ? 'This offer is for students of earlier cohorts. You’re already in this one.' : 'That email isn’t on an earlier cohort’s list, or it’s already in this one. Use the email you joined with, or reply to our email and we’ll sort it out.', 'not_eligible', 403);
      const s = upcoming().find((x) => x.date === date);
      if (!s) return fail('That class has started or isn’t on the timeline. Choose another.', 'bad_session');
      const had = await env.cohort.prepare('SELECT session_date FROM free_class_picks WHERE email = ?').bind(email).first();
      if (had && had.session_date !== date) {
        const prev = TIMELINE.sessions.find((x) => x.date === had.session_date);
        if (prev && startOf(prev) <= new Date()) return fail('You’ve already used your free class.', 'used');
      }
      await env.cohort.prepare('INSERT INTO free_class_picks (email, session_date, picked_at) VALUES (?, ?, ?) ON CONFLICT(email) DO UPDATE SET session_date = excluded.session_date, picked_at = excluded.picked_at').bind(email, date, new Date().toISOString()).run();
      const manage = t ? `${SITE}/free-class?t=${t}` : await newPass(env, email);
      await confirm(env, email, s, manage).catch((e) => console.error('free class confirm', e));
      return json({ data: { picked: date, meet: MEET[date] || null }, error: null });
    }
    if (url.pathname === '/api/free-class/link' && req.method === 'POST') {
      const { email: raw, website } = await req.json().catch(() => ({}));
      const email = lower(raw);
      if (website) return json({ data: { ok: true }, error: null });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail('Enter a valid email address.', 'invalid_email');
      if (await isPastStudent(env, email)) {
        const link = await newPass(env, email);
        await sendMail(env, email, {
          subject: 'Your free Design Tales class: choose one',
          text: `Here's your link to choose one Design Tales 3.0 class to attend free:\n${link}\n\nIt's yours alone, so keep it to yourself.\n\nPaul Elite\nDesign Tales · designtales.dev`,
          html: `<p>Here's your link to choose one Design Tales 3.0 class to attend free:</p><p><a href="${link}">Choose your free class</a></p><p>It's yours alone, so keep it to yourself.</p><p>Paul Elite<br>Design Tales · designtales.dev</p>`,
        }, { copy: false }).catch((e) => console.error('free class link', e));
      }
      // the same answer either way, so the form doesn't reveal who was in a cohort
      return json({ data: { ok: true }, error: null });
    }
    return null;
  }

  return { handle, newPass, isPastStudent };
}
