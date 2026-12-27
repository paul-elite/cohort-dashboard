/* The cohort site's Worker (2026-11-27). It serves the built site (./dist) and, under /api, the data the
   site and its admin page used to get from Supabase, now kept in Cloudflare D1 (binding `cohort`).

   /api/db             one query at a time, in the shape src/supabase.js sends (table, op, filters, order…).
                       What a caller may do is decided here, per table:
                         · anyone: read the settings and starter to-dos, and the published sessions,
                           resources and tools; add a registration (checked as the old table's rules did)
                         · a signed-in admin: everything else
   /api/auth/link      emails a one-time sign-in link, only to addresses on the admins list
   /api/auth/callback  the link: swaps it for a session cookie and goes to /admin
   /api/auth/google    signs in with Google instead (?as=student for the dashboard; see below)
   /api/me             the signed-in student (or admin) the dashboard is for; /api/me/logout signs a student out
   /api/profile        the signed-in student's own profile: name, photo (PUT/DELETE /api/profile/photo), cohort, free class, subscription
   /api/auth/session   who is signed in
   /api/auth/logout    signs out

   Email goes out through Resend (secret RESEND_API_KEY), or else Cloudflare Email Sending (binding `EMAIL`),
   from mail.paulelite.com. */

import WELCOME_HTML from '../emails/welcome.html';
import WELCOME_TEXT from '../emails/welcome.txt';
import { makeNewsletter } from './newsletter.js';
import { makeFreeClass } from './freeclass.js';
import { makePublication } from './publication.js';
import { makeAccount } from './account.js';

const SITE = 'https://designtales.dev';
const FROM = { name: 'DesignTales', email: 'signin@mail.paulelite.com' };
// Class emails (reminders, invitations, announcements) come from a person on the cohort's own domain (the user,
// 2026-12-13), apart from sign-in links and the newsletter, so Gmail doesn't file them with bulk mail.
// designtales.dev is onboarded to Cloudflare Email Sending; replies go to CLASS_REPLY_TO when that's set.
const CLASS_FROM = { name: 'Paul at DesignTales', email: 'paul@designtales.dev' };
const LINK_MINUTES = 15;
const SESSION_DAYS = 30;
const COOKIE = 'cohort_session';

// Every table and column the API knows. json: stored as text, sent as JSON. bool: stored as 0/1.
const T = {
  settings: { key: 'id', cols: ['id', 'brand', 'workspace', 'meet_link', 'cohort_name', 'cohort_number', 'live_title', 'live_date', 'live_on', 'programme_name', 'start_date', 'close_date', 'price', 'registration_open', 'updated_at'], bool: ['live_on', 'registration_open'], read: 'public' },
  sessions: { key: 'id', cols: ['id', 'date', 'title', 'time_label', 'tags', 'page', 'published', 'created_at'], json: ['tags', 'page'], bool: ['published'], read: 'published' },
  resources: { key: 'id', cols: ['id', 'name', 'kind', 'icon', 'href', 'added_at', 'position', 'published'], bool: ['published'], read: 'published' },
  tools: { key: 'id', cols: ['id', 'name', 'mark', 'color', 'href', 'position', 'published'], bool: ['published'], read: 'published' },
  starter_todos: { key: 'id', cols: ['id', 'text', 'done', 'position'], bool: ['done'], read: 'public' },
  cohort_registrations: { key: 'id', cols: ['id', 'created_at', 'cohort_number', 'full_name', 'email', 'whatsapp', 'location', 'level', 'link', 'goals', 'heard_from', 'paid_at', 'payment_ref'], insert: 'public' },
  admins: { key: 'email', cols: ['email', 'created_at'] },
  // past cohorts' students and their class recordings (2026-11-30): admins only, through the admin page
  cohort_students: { key: 'id', cols: ['id', 'email', 'cohort_number', 'full_name', 'added_at'] },
  recordings: { key: 'id', cols: ['id', 'cohort_number', 'title', 'date', 'file_key', 'size', 'duration', 'position', 'published'], bool: ['published'] },
};

const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
const fail = (message, code = 'error', status = 400) => json({ data: null, error: { message, code } }, status);

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const sha256 = async (s) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const randomToken = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const now = () => Math.floor(Date.now() / 1000);
const cookieOf = (req, name) => (req.headers.get('cookie') || '').split(/;\s*/).map((c) => c.split('=')).find(([k]) => k === name)?.[1];

async function adminEmail(req, env) {
  const id = cookieOf(req, COOKIE);
  if (!id) return null;
  const row = await env.cohort.prepare('SELECT s.email FROM admin_sessions s JOIN admins a ON lower(a.email) = lower(s.email) WHERE s.id_hash = ? AND s.expires_at > ?').bind(await sha256(id), now()).first();
  return row ? row.email : null;
}

/* ---- students (2026-11-30) ----
   Who may open the dashboard: an admin, or anyone whose registration is paid. A student's session cookie is
   separate from an admin's and only ever answers /api/me; it gives no access to the admin API. */
const STUDENT_COOKIE = 'cohort_student';
async function standing(env, email) {
  if (await env.cohort.prepare('SELECT email FROM admins WHERE lower(email) = ?').bind(email).first()) return { ok: true, role: 'admin' };
  const reg = await env.cohort.prepare('SELECT full_name, cohort_number, paid_at FROM cohort_registrations WHERE lower(email) = ? ORDER BY paid_at IS NULL, created_at DESC').bind(email).first();
  const past = await env.cohort.prepare('SELECT full_name, cohort_number FROM cohort_students WHERE lower(email) = ? ORDER BY cohort_number DESC').bind(email).first();
  if (past && !reg?.paid_at) return { ok: true, role: 'student', name: past.full_name, cohort: past.cohort_number };
  if (!reg) return { ok: false, why: 'not_registered' };
  if (!reg.paid_at) return { ok: false, why: 'unpaid' };
  return { ok: true, role: 'student', name: reg.full_name, cohort: reg.cohort_number };
}
async function studentEmail(req, env) {
  const id = cookieOf(req, STUDENT_COOKIE);
  if (id) {
    const row = await env.cohort.prepare('SELECT email FROM student_sessions WHERE id_hash = ? AND expires_at > ?').bind(await sha256(id), now()).first();
    if (row) return row.email;
  }
  return adminEmail(req, env); // an admin signed in on /admin can open the dashboard too
}
/* ---- Save date: a calendar invitation by email (2026-12-12, the user: "save date should go to calendar so they can
   say yes"). A METHOD:REQUEST invite with the student as an attendee, so Gmail and Google Calendar add the class and
   show Yes / Maybe / No; replies go to the organiser address, which forwards to the user. The UID is the session's
   date, so sending again updates the same event instead of adding another. */
const icsStamp = (t) => t.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
const icsText = (v) => String(v || '').replace(/[\\;,]/g, (c) => '\\' + c).replace(/\r?\n/g, '\\n');
function icsFold(line) { const out = []; while (line.length > 74) { out.push(line.slice(0, 74)); line = ' ' + line.slice(74); } out.push(line); return out.join('\r\n'); }
/* The class's calendar invitation and its email, for one person. Shared by Save date (sendInvite) and the class-day
   reminder (sendReminders). Both use the same UID, so a reminder updates the event a student already saved. */
async function classInvite(env, date, email, { reminder = false } = {}) {
  const s = await env.cohort.prepare('SELECT title, time_label FROM sessions WHERE date = ? AND published = 1').bind(date).first();
  if (!s) return null;
  const set = await env.cohort.prepare('SELECT meet_link, cohort_name FROM settings WHERE id = 1').first();
  const meet = set?.meet_link || '';
  // "6 PM WAT" → a two-hour event (WAT is UTC+1); anything else is all day
  const m = /^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*WAT$/i.exec((s.time_label || '').trim());
  const d = date.replace(/-/g, '');
  let when = ['DTSTART;VALUE=DATE:' + d];
  if (m) {
    const h = (+m[1] % 12) + (/pm/i.test(m[3]) ? 12 : 0);
    const start = new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10), h - 1, +(m[2] || 0)));
    when = ['DTSTART:' + icsStamp(start), 'DTEND:' + icsStamp(new Date(start.getTime() + 2 * 3600e3))];
  }
  const desc = `${set?.cohort_name || 'DesignTales'} class: ${s.title}.` + (meet ? `\nJoin on Google Meet: ${meet}` : '') + `\nYour dashboard: ${SITE}/dashboard`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DesignTales//Cohort//EN', 'CALSCALE:GREGORIAN', 'METHOD:REQUEST', 'BEGIN:VEVENT',
    // a reminder carries the Meet link the Save-date invite may not have had: a higher SEQUENCE makes it the newer copy
    `UID:session-${d}@designtales.dev`, 'SEQUENCE:' + (reminder ? 1 : 0), 'DTSTAMP:' + icsStamp(new Date()), ...when,
    'SUMMARY:' + icsText(`${s.title} · DesignTales`), 'DESCRIPTION:' + icsText(desc), 'LOCATION:' + icsText(meet || `${SITE}/dashboard`),
    ...(meet ? ['URL:' + meet] : []),
    `ORGANIZER;CN=DesignTales:mailto:${FROM.email}`,
    `ATTENDEE;CUTYPE=INDIVIDUAL;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE;CN=${icsText(email)}:mailto:${email}`,
    'STATUS:CONFIRMED', 'TRANSP:OPAQUE',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(s.title), 'TRIGGER:-PT30M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'].map(icsFold).join('\r\n');
  const day = new Date(date + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const lead = reminder
    ? `Class is today at ${s.time_label || 'the usual time'}. Join with the link below, and keep the invitation to have it in your calendar.`
    : 'This invitation adds the class to your calendar. Say yes in Gmail or your calendar app to keep it there.';
  const P = 'font:14px/1.5 -apple-system,Segoe UI,sans-serif';
  const tg = reminder && env.TELEGRAM_LINK;
  const text = `${s.title}\n${day}, ${s.time_label || ''}\n\n${lead}` + (meet ? `\n\nGoogle Meet: ${meet}` : '') + `\nYour dashboard: ${SITE}/dashboard` + (tg ? `\n\nNot in the class Telegram group yet? Join here: ${tg}` : '') + `\n\nDesignTales`;
  const html = `<p style="font:16px/1.5 -apple-system,Segoe UI,sans-serif;color:#111;margin:0 0 4px"><b>${s.title}</b></p>`
    + `<p style="${P};color:#555;margin:0 0 16px">${day}, ${s.time_label || ''}</p>`
    + `<p style="${P};color:#333;margin:0 0 16px">${lead}</p>`
    + (meet ? (reminder
      ? `<p style="margin:0 0 16px"><a href="${meet}" style="display:inline-block;padding:10px 18px;border-radius:999px;background:#111;color:#fff;text-decoration:none;${P}">Join the class</a></p><p style="${P};color:#555;margin:0 0 16px">Or open ${meet}</p>`
      : `<p style="${P};margin:0 0 16px"><a href="${meet}" style="color:#008fff">Join on Google Meet</a></p>`) : '')
    + `<p style="${P};margin:0 0 16px"><a href="${SITE}/dashboard" style="color:#008fff">Open your dashboard</a></p>`
    + (tg ? `<p style="${P};color:#333;margin:0 0 16px">Not in the class Telegram group yet? <a href="${tg}" style="color:#008fff">Join it here</a>.</p>` : '')
    + `<p style="font:13px/1.5 -apple-system,Segoe UI,sans-serif;color:#888;margin:0">DesignTales</p>`;
  return { s, day, text, html, attachments: [{ filename: 'invite.ics', type: 'text/calendar; charset=utf-8; method=REQUEST', content: ics }] };
}
async function sendInvite(req, env) {
  const email = await studentEmail(req, env);
  if (!email) return json({ data: null, error: { message: 'Sign in first.' } }, 401);
  const { date } = await req.json().catch(() => ({}));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return json({ data: null, error: { message: 'Which session?' } }, 400);
  const inv = await classInvite(env, date, email);
  if (!inv) return json({ data: null, error: { message: 'No session that day.' } }, 404);
  try {
    // no hidden copy to the user: a copy of someone else's invite would put their RSVP buttons in the user's inbox
    await sendMail(env, email, { subject: `Invitation: ${inv.s.title} · ${inv.day}`, text: inv.text, html: inv.html, attachments: inv.attachments }, { copy: false, from: CLASS_FROM });
  } catch (e) {
    console.error('invite', e);
    return json({ data: null, error: { message: 'Couldn’t send the invitation.' } }, 502);
  }
  return json({ data: { sent: email }, error: null });
}
// Everyone who may attend the current cohort's classes: paid sign-ups and students of the current cohort, plus past
// students who picked `date` as their free class. cohort_number is text in one table and a number in the other.
async function cohortEmails(env, date = '') {
  const set = await env.cohort.prepare('SELECT cohort_number FROM settings WHERE id = 1').first();
  return (await env.cohort.prepare(`SELECT lower(email) e FROM cohort_registrations WHERE paid_at IS NOT NULL AND CAST(cohort_number AS INTEGER) = CAST(?1 AS INTEGER)
    UNION SELECT lower(email) FROM cohort_students WHERE CAST(cohort_number AS INTEGER) = CAST(?1 AS INTEGER)
    UNION SELECT lower(email) FROM free_class_picks WHERE session_date = ?2`).bind(String(set?.cohort_number ?? ''), date).all()).results.map((r) => r.e).filter((e) => e && e.includes('@'));
}
/* A one-off email to the cohort (2026-12-13). Body: { id, subject, html, text, test }. `test` sends only to the
   user's own inbox (COPY_TO) and records nothing. Otherwise each person is claimed in `announcements` under `id`
   before sending, so running it again never repeats; a failed send drops the claim. Admins or the upload token. */
async function sendAnnouncement(req, env) {
  if (!(await uploader(req, env))) return fail('Admins only.', 'forbidden', 403);
  const { id, subject, html, text, test, audience } = await req.json().catch(() => ({}));
  if (!/^[a-z0-9-]{3,60}$/.test(id || '') || !subject || !html || !text) return fail('id, subject, html and text are needed.', 'bad_request', 400);
  if (test) {
    await sendMail(env, COPY_TO, { subject: '[Test] ' + subject, html, text }, { copy: false, from: CLASS_FROM });
    return json({ data: { test: true, sent: 1 }, error: null });
  }
  // audience 'free-upcoming': past students whose free class is still to come (the user, 2026-12-13)
  const today = new Date(Date.now() + 3600e3).toISOString().slice(0, 10); // WAT
  // audience 'everyone': every person who can open the dashboard, any cohort: students and paid sign-ups (the user,
  // 2026-12-16: "every single person on the dashboard"); admins are left out
  const rows = audience === 'free-upcoming'
    ? (await env.cohort.prepare('SELECT lower(email) e FROM free_class_picks WHERE session_date >= ?').bind(today).all()).results.map((r) => r.e)
    : audience === 'everyone'
      ? (await env.cohort.prepare(`SELECT lower(email) e FROM cohort_students UNION SELECT lower(email) FROM cohort_registrations WHERE paid_at IS NOT NULL`).all()).results.map((r) => r.e).filter((e) => e && e.includes('@'))
      : await cohortEmails(env);
  let sent = 0, skipped = 0; const failed = [], sentTo = [];
  for (const email of rows) {
    const claimed = await env.cohort.prepare('INSERT OR IGNORE INTO announcements (announcement, email, sent_at) VALUES (?, ?, ?) RETURNING email').bind(id, email, new Date().toISOString()).first();
    if (!claimed) { skipped++; continue; }
    try { await sendMail(env, email, { subject, html, text }, { copy: false, from: CLASS_FROM }); sent++; sentTo.push(email); }
    catch (e) {
      console.error('announcement failed', id, String(e && e.message));
      failed.push(email.replace(/^(.).*@/, '$1…@'));
      await env.cohort.prepare('DELETE FROM announcements WHERE announcement = ? AND email = ?').bind(id, email).run();
    }
  }
  await sendGroupCopy(env, { subject, html, text }, sentTo, 'announcement');
  return json({ data: { eligible: rows.length, sent, skipped, failed }, error: null });
}
/* Class-day reminder (2026-12-13): the link and the invitation to everyone who may attend that session — the current
   cohort's paid sign-ups and students, and past students who picked it as their free class. Admins (or the upload
   token) only. Each person is claimed in class_reminders before sending, so running it again sends to nobody twice;
   a failed send drops the claim so the next run retries it. ?dry=1 only counts. */
async function sendReminders(req, env, url) {
  if (!(await uploader(req, env))) return fail('Admins only.', 'forbidden', 403);
  const date = url.searchParams.get('date') || '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail('Which session?', 'bad_request', 400);
  const rows = await cohortEmails(env, date);
  if (url.searchParams.get('dry')) {
    const done = (await env.cohort.prepare('SELECT COUNT(*) n FROM class_reminders WHERE session_date = ?').bind(date).first()).n;
    return json({ data: { eligible: rows.length, alreadySent: done }, error: null });
  }
  let sent = 0, skipped = 0; const failed = [], sentTo = []; let last = null;
  for (const email of rows) {
    const claimed = await env.cohort.prepare('INSERT OR IGNORE INTO class_reminders (email, session_date, sent_at) VALUES (?, ?, ?) RETURNING email').bind(email, date, new Date().toISOString()).first();
    if (!claimed) { skipped++; continue; }
    try {
      const inv = await classInvite(env, date, email, { reminder: true });
      if (!inv) return fail('No session that day.', 'not_found', 404);
      await sendMail(env, email, { subject: `Today at ${inv.s.time_label || ''}: ${inv.s.title}`, text: inv.text, html: inv.html, attachments: inv.attachments }, { copy: false, from: CLASS_FROM });
      sent++; sentTo.push(email); last = inv;
    } catch (e) {
      console.error('reminder failed', String(e && e.message));
      failed.push(email.replace(/^(.).*@/, '$1…@'));
      await env.cohort.prepare('DELETE FROM class_reminders WHERE email = ? AND session_date = ?').bind(email, date).run();
    }
  }
  if (last) await sendGroupCopy(env, { subject: `Today at ${last.s.time_label || ''}: ${last.s.title}`, html: last.html, text: last.text }, sentTo, 'class reminder, calendar invite left off this copy');
  return json({ data: { eligible: rows.length, sent, skipped, failed }, error: null });
}

async function me(req, env) {
  const email = await studentEmail(req, env);
  if (!email) return json({ data: null, error: null });
  const s = await standing(env, email.toLowerCase());
  if (!s.ok) return json({ data: null, error: null });
  const prof = await profileRow(env, email.toLowerCase()).catch(() => null);
  // a live reading subscription, for the plan named under the person's name in the sidebar (Free, Premium or Cohort Pass)
  const premium = !!(await env.cohort.prepare("SELECT 1 FROM publication_subs WHERE lower(email) = ? AND status IN ('active', 'trialing')").bind(email.toLowerCase()).first().catch(() => null));
  return json({ data: { email, role: s.role, name: prof?.name || s.name || null, photo: photoUrl(prof), cohort: s.cohort || null, premium, liveTest: LIVE_TESTERS.has(email.toLowerCase()), telegram: env.TELEGRAM_LINK || null, discord: env.DISCORD_LINK || null }, error: null });
}
// Accounts that always see the dashboard's Live now card with the next session, to test it outside class
// (the user, 2026-12-12). Kept here so the addresses never reach the page's code.
const LIVE_TESTERS = new Set(['elitethedev@gmail.com']);
async function studentLogout(req, env) {
  const id = cookieOf(req, STUDENT_COOKIE);
  if (id) await env.cohort.prepare('DELETE FROM student_sessions WHERE id_hash = ?').bind(await sha256(id)).run();
  return json({ data: null, error: null }, 200, { 'set-cookie': `${STUDENT_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` });
}
/* ---- Profile (2026-12-19, the user: "lets have a profile page on Design Tales") ----
   The signed-in student's own account: the name they choose, a photo (R2, profiles/<hash>.<ext>, 2 MB, images
   only), and read-only facts (email, cohort, free class, reading subscription). Only the signed-in person can read
   or change their own; the photo is served to them and to admins. */
const PHOTO_TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };
const PHOTO_MAX = 2 * 1024 * 1024;
const photoHash = async (email) => (await sha256('profile:' + email)).slice(0, 24);
async function profileRow(env, email) {
  return env.cohort.prepare('SELECT name, photo_key, updated_at FROM student_profiles WHERE email = ?').bind(email).first();
}
// a student's own email, if they may use the dashboard; null otherwise
async function profileOwner(req, env) {
  const email = (await studentEmail(req, env))?.toLowerCase();
  if (!email) return null;
  const s = await standing(env, email);
  return s.ok ? { email, s } : null;
}
const photoUrl = (row) => (row?.photo_key ? `/api/profile/photo/${row.photo_key.split('/').pop().split('.')[0]}?v=${encodeURIComponent(row.updated_at || '')}` : null);
async function profile(req, env, url) {
  const p = url.pathname;
  if (p.startsWith('/api/profile/photo/') && req.method === 'GET') {
    const who = await profileOwner(req, env);
    if (!who) return fail('Sign in first.', 'unauthorized', 401);
    const hash = p.slice('/api/profile/photo/'.length);
    if (!/^[0-9a-f]{24}$/.test(hash)) return fail('Not found', 'not_found', 404);
    if (who.s.role !== 'admin' && hash !== (await photoHash(who.email))) return fail('Not found', 'not_found', 404);
    const row = await env.cohort.prepare('SELECT photo_key FROM student_profiles WHERE photo_key LIKE ?').bind(`profiles/${hash}.%`).first();
    const obj = row && (await env.RECORDINGS.get(row.photo_key));
    if (!obj) return fail('Not found', 'not_found', 404);
    return new Response(obj.body, { headers: { 'content-type': obj.httpMetadata?.contentType || 'image/png', 'cache-control': 'private, max-age=86400', 'x-content-type-options': 'nosniff' } });
  }
  const who = await profileOwner(req, env);
  if (!who) return fail('Sign in first.', 'unauthorized', 401);
  const { email, s } = who;
  if (p === '/api/profile' && req.method === 'GET') {
    const row = await profileRow(env, email);
    const pick = await env.cohort.prepare('SELECT f.session_date, s.title, s.time_label FROM free_class_picks f LEFT JOIN sessions s ON s.date = f.session_date WHERE lower(f.email) = ?').bind(email).first();
    const sub = await env.cohort.prepare('SELECT plan, status, current_period_end, cancel_at_period_end FROM publication_subs WHERE lower(email) = ?').bind(email).first();
    return json({ data: {
      email, role: s.role, cohort: s.cohort || null,
      name: row?.name || s.name || null, registeredName: s.name || null,
      photo: photoUrl(row),
      freeClass: pick ? { date: pick.session_date, title: pick.title || null, time: pick.time_label || null } : null,
      subscription: sub ? { plan: sub.plan, status: sub.status, renews: sub.current_period_end, cancelling: !!sub.cancel_at_period_end } : null,
    }, error: null });
  }
  /* Billing (2026-12-19, the user: "a billing tab ... showing them all the money they have paid so far, under profile").
     Only this person's rows. Bachs payments get their amount from Bachs (nothing local stores it); payments taken
     on Selar before Bachs came back are listed by their Selar code with no amount, since none was recorded. */
  if (p === '/api/profile/billing' && req.method === 'GET') {
    // ?sample=1, admins only (2026-12-20, the user: "add some payments for my account so i can see how it looks"):
    // made-up payments to preview the Billing tab, never written anywhere, so no real totals or lists change.
    if (url.searchParams.get('sample') && s.role === 'admin') {
      const ago = (d) => new Date(Date.now() - d * 864e5).toISOString();
      const sampleItems = [
        { date: ago(12), for: 'Design Tales 3.0 cohort', via: 'Bachs', ref: 'SAMPLE01', amount: '100000', currency: 'NGN', status: 'Paid' },
        { date: ago(30), for: 'Reading · Monthly', via: 'Bachs', ref: 'SAMPLE02', amount: '3.99', currency: 'USD', status: 'Paid' },
        { date: ago(280), for: 'Design Tales 1.0 cohort', via: 'Selar', ref: 'SAMPLE03', amount: null, currency: null, status: 'Paid' },
      ];
      return json({ data: { sample: true, items: sampleItems, totals: [{ currency: 'NGN', amount: '100000.00' }, { currency: 'USD', amount: '3.99' }], unrecorded: 1,
        subscription: { plan: 'monthly', status: 'active', since: ago(30), renews: new Date(Date.now() + 864e5 * 1).toISOString(), cancelling: false, price: { amount: '3.99', currency: 'USD', per: 'month' } },
        added: false, role: s.role }, error: null });
    }
    const items = [];
    const pays = (await env.cohort.prepare("SELECT reference, cohort_number, checkout_id, paid_at FROM cohort_payments WHERE lower(email) = ? AND status = 'paid' ORDER BY paid_at").bind(email).all()).results;
    for (const r of pays) {
      let amount = null, currency = null;
      if (r.checkout_id && env.BACHS_API_KEY) {
        const b = await bachs(env, `/v1/checkout-sessions/${encodeURIComponent(r.checkout_id)}`).catch(() => null);
        const c = b?.ok ? (b.body.charge || b.body) : null;
        const a = c && (c.amount ?? c.amount_total ?? c.total ?? b.body.amount_total);
        if (a != null && !Number.isNaN(Number(a))) { amount = String(a); currency = String(c.currency || b.body.currency || '').toUpperCase() || null; }
      }
      items.push({ date: r.paid_at, for: r.reference.startsWith('recordings-') ? `Cohort ${r.cohort_number} recordings` : `Design Tales ${r.cohort_number}.0 cohort`, via: 'Bachs', ref: r.reference.slice(-8).toUpperCase(), amount, currency, status: 'Paid' });
    }
    const regs = (await env.cohort.prepare('SELECT cohort_number, paid_at, payment_ref FROM cohort_registrations WHERE lower(email) = ? AND paid_at IS NOT NULL ORDER BY paid_at').bind(email).all()).results;
    for (const r of regs) {
      if (!r.payment_ref || pays.some((x) => x.reference === r.payment_ref)) continue;
      const selar = /^selar:/i.test(r.payment_ref);
      items.push({ date: r.paid_at, for: `Design Tales ${r.cohort_number}.0 cohort`, via: selar ? 'Selar' : 'Card', ref: selar ? r.payment_ref.slice(6) : null, amount: null, currency: null, status: 'Paid' });
    }
    const sub = await env.cohort.prepare('SELECT plan, status, current_period_end, cancel_at_period_end, created_at FROM publication_subs WHERE lower(email) = ?').bind(email).first();
    const subscription = sub ? { plan: sub.plan, status: sub.status, since: sub.created_at, renews: sub.current_period_end, cancelling: !!sub.cancel_at_period_end,
      price: sub.plan === 'yearly' ? { amount: '29.99', currency: 'USD', per: 'year' } : sub.plan === 'monthly' ? { amount: '3.99', currency: 'USD', per: 'month' } : null } : null;
    items.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const totals = {};
    for (const i of items) if (i.amount != null && i.currency) totals[i.currency] = (totals[i.currency] || 0) + Number(i.amount);
    const added = !items.length && !!(await env.cohort.prepare('SELECT 1 FROM cohort_students WHERE lower(email) = ?').bind(email).first());
    return json({ data: { items, totals: Object.entries(totals).map(([currency, amount]) => ({ currency, amount: amount.toFixed(2) })), unrecorded: items.filter((i) => i.amount == null).length, subscription, added, role: s.role }, error: null });
  }
  if (p === '/api/profile' && req.method === 'POST') {
    const b = await req.json().catch(() => ({}));
    const name = String(b.name ?? '').replace(/\s+/g, ' ').trim();
    if (name.length > 80) return fail('Keep your name under 80 characters.', 'bad_request', 400);
    await env.cohort.prepare(`INSERT INTO student_profiles (email, name, updated_at) VALUES (?1, ?2, ?3)
      ON CONFLICT(email) DO UPDATE SET name = ?2, updated_at = ?3`).bind(email, name || null, new Date().toISOString()).run();
    return json({ data: { name: name || s.name || null }, error: null });
  }
  if (p === '/api/profile/photo' && req.method === 'PUT') {
    // PUT with an image type can't be sent by another site without CORS asking first, so no JSON-only rule here
    const type = (req.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const ext = PHOTO_TYPES[type];
    if (!ext) return fail('Use a PNG, JPG, WebP or GIF image.', 'bad_request', 415);
    const len = Number(req.headers.get('content-length') || 0);
    if (len > PHOTO_MAX) return fail('Choose an image under 2 MB.', 'too_large', 413);
    const buf = await req.arrayBuffer();
    if (!buf.byteLength) return fail('That file is empty.', 'bad_request', 400);
    if (buf.byteLength > PHOTO_MAX) return fail('Choose an image under 2 MB.', 'too_large', 413);
    const hash = await photoHash(email);
    const key = `profiles/${hash}.${ext}`;
    const old = await profileRow(env, email);
    await env.RECORDINGS.put(key, buf, { httpMetadata: { contentType: type } });
    if (old?.photo_key && old.photo_key !== key) await env.RECORDINGS.delete(old.photo_key);
    const at = new Date().toISOString();
    await env.cohort.prepare(`INSERT INTO student_profiles (email, photo_key, updated_at) VALUES (?1, ?2, ?3)
      ON CONFLICT(email) DO UPDATE SET photo_key = ?2, updated_at = ?3`).bind(email, key, at).run();
    return json({ data: { photo: photoUrl({ photo_key: key, updated_at: at }) }, error: null });
  }
  if (p === '/api/profile/photo' && req.method === 'DELETE') {
    const old = await profileRow(env, email);
    if (old?.photo_key) await env.RECORDINGS.delete(old.photo_key);
    await env.cohort.prepare('UPDATE student_profiles SET photo_key = NULL, updated_at = ? WHERE email = ?').bind(new Date().toISOString(), email).run();
    return json({ data: { photo: null }, error: null });
  }
  return null;
}
/* A personal link from a cohort email (table email_passes, d1/0009): signs that student in and opens `next`.
   Reusable until it expires; a bad or old link falls back to the normal sign-in. `next` must be a dashboard path. */
async function emailPass(url, env) {
  const t = url.searchParams.get('t') || '';
  const row = /^[0-9a-f]{64}$/.test(t) && (await env.cohort.prepare('SELECT email, next, expires_at FROM email_passes WHERE token_hash = ?').bind(await sha256(t)).first());
  if (!row || row.expires_at < now()) return Response.redirect(`${SITE}/dashboard?signin=expired`, 302);
  const next = /^\/dashboard(\/[a-z0-9\/-]*)?$/.test(row.next) ? row.next : '/dashboard';
  return startStudent(env, row.email, [], next);
}

async function startStudent(env, email, extra = [], next = '/dashboard') {
  const id = randomToken();
  await env.cohort.prepare('DELETE FROM student_sessions WHERE expires_at < ?').bind(now()).run();
  await env.cohort.prepare('INSERT INTO student_sessions (id_hash, email, expires_at) VALUES (?, ?, ?)').bind(await sha256(id), email, now() + SESSION_DAYS * 86400).run();
  const h = new Headers({ location: next });
  h.append('set-cookie', `${STUDENT_COOKIE}=${id}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`);
  for (const c of extra) h.append('set-cookie', c);
  return new Response(null, { status: 302, headers: h });
}

/* ---- class recordings (2026-11-30): past cohorts only ----
   /api/recordings            every published recording, by cohort, each marked whether this person may watch it
   /api/recordings/:id/video  the video itself from R2 (binding RECORDINGS), with byte ranges so it streams and seeks,
                              only for an admin or a student of that recording's cohort
   /api/admin/upload/*        multipart upload into R2 in parts under 90 MB (a Worker request can't carry more),
                              for a signed-in admin or with the UPLOAD_TOKEN secret */
async function cohortsOf(env, email) {
  if (!email) return { admin: false, cohorts: [] };
  const e = email.toLowerCase();
  if (await env.cohort.prepare('SELECT email FROM admins WHERE lower(email) = ?').bind(e).first()) return { admin: true, cohorts: [] };
  const a = await env.cohort.prepare('SELECT cohort_number FROM cohort_students WHERE lower(email) = ?').bind(e).all();
  const b = await env.cohort.prepare('SELECT cohort_number FROM cohort_registrations WHERE lower(email) = ? AND paid_at IS NOT NULL').bind(e).all();
  return { admin: false, cohorts: [...new Set([...a.results, ...b.results].map((r) => String(r.cohort_number)))] };
}
async function recordingsList(req, env) {
  const viewer = await studentEmail(req, env);
  const who = await cohortsOf(env, viewer);
  const bought = who.admin ? [] : await boughtOf(env, viewer);
  const signedIn = who.admin || who.cohorts.length > 0 || bought.length > 0;
  const rows = (await env.cohort.prepare('SELECT id, cohort_number, title, date, size, duration FROM recordings WHERE published = 1 ORDER BY cohort_number DESC, date, position').all()).results;
  const can = (c) => who.admin || who.cohorts.includes(String(c)) || bought.includes(String(c));
  // A cohort this person can't watch comes back as one locked set: how many classes and how long, and its price when it's
  // on sale (the user, 2026-12-21: "locked as one object with an opportunity to buy them"). No titles or dates leave the server.
  const shut = {};
  for (const r of rows) if (!can(r.cohort_number)) { const k = String(r.cohort_number); (shut[k] ??= { cohort: k, count: 0, duration: 0 }).count++; shut[k].duration += Number(r.duration) || 0; }
  const locked = await Promise.all(Object.values(shut).map(async (l) => ({ ...l, price: signedIn ? await recordingsPrice(req, env, l.cohort) : null })));
  return json({ data: { signedIn, viewer: signedIn ? viewer : null, mine: who.cohorts, rows: rows.filter((r) => can(r.cohort_number)).map((r) => ({ ...r, open: true })), locked }, error: null });
}
/* ---- Buying another cohort's recordings ----
   BACHS_RECORDINGS (wrangler.jsonc) maps a cohort to its Bachs product: {"1":"prod_…"}. A cohort that isn't in it is simply
   not on sale. The buyer must be signed in: access goes to the email they're signed in with, whatever they type at checkout.
   It unlocks that cohort's recordings and nothing else: no place in the cohort, no welcome email. */
const recordingsProduct = (env, cohort) => { try { return JSON.parse(env.BACHS_RECORDINGS || '{}')[String(cohort)] || null; } catch { return null; } };
async function boughtOf(env, email) {
  if (!email) return [];
  const r = await env.cohort.prepare("SELECT DISTINCT cohort_number FROM cohort_payments WHERE lower(email) = ? AND status = 'paid' AND reference LIKE 'recordings-%'").bind(email.toLowerCase()).all();
  return r.results.map((x) => String(x.cohort_number));
}
const recPrices = new Map();
async function recordingsPrice(req, env, cohort) {
  const product = recordingsProduct(env, cohort);
  if (!product || !env.BACHS_API_KEY) return null;
  let hit = recPrices.get(product);
  if (!hit || Date.now() - hit.at > 600000) {
    const r = await bachs(env, `/v1/products/${encodeURIComponent(product)}`).catch(() => null);
    if (!r?.ok || !r.body.price) return null;
    const p = r.body.price;
    hit = { at: Date.now(), prices: [{ amount: p.amount, currency: p.currency }, ...(p.currency_options || []).map((o) => ({ amount: o.amount, currency: o.currency }))] };
    recPrices.set(product, hit);
  }
  return hit.prices.find((x) => x.currency === currencyFor(req)) || hit.prices[0];
}
async function buyRecordings(req, env, url) {
  const back = (q) => Response.redirect(`${url.origin}/dashboard/recordings${q}`, 302);
  const cohort = String(url.searchParams.get('cohort') || '');
  const email = String(await studentEmail(req, env) || '').toLowerCase();
  if (!email) return Response.redirect(`${url.origin}/dashboard?signin=start`, 302);
  const who = await cohortsOf(env, email);
  if (who.admin || who.cohorts.includes(cohort) || (await boughtOf(env, email)).includes(cohort)) return back('');
  const product = recordingsProduct(env, cohort);
  if (!product || !env.BACHS_API_KEY) return back('?buy=failed');
  const reference = 'recordings-' + crypto.randomUUID(), cur = currencyFor(req);
  const session = (extra, key) => bachs(env, '/v1/checkout-sessions', { method: 'POST', headers: { 'idempotency-key': key }, body: JSON.stringify({
    product_cart: [{ product_id: product, quantity: 1 }], reference, metadata: { recordings: cohort, currency: cur },
    success_url: `${url.origin}/dashboard/recordings?bought=${reference}`, cancel_url: `${url.origin}/dashboard/recordings`, ...extra }) });
  let r = await session({ billing_currency: cur }, reference);
  if (!r.ok && /^BILLING_CURRENCY/.test(String(r.body.error_code || ''))) r = await session({}, reference + '-any');
  if (!r.ok || !r.body.checkout_url) { console.error('bachs recordings checkout refused', r.status, r.body.error_code); return back('?buy=failed'); }
  await env.cohort.prepare('INSERT INTO cohort_payments (reference, email, cohort_number, checkout_id, status, created_at) VALUES (?, ?, ?, ?, ?, ?)').bind(reference, email, cohort, r.body.checkout_id || null, 'open', iso()).run();
  return new Response(null, { status: 302, headers: { location: r.body.checkout_url, 'cache-control': 'no-store' } });
}
// the same noise for the same recording every time, so the list doesn't flicker between visits
async function recordingVideo(req, env, id) {
  const rec = await env.cohort.prepare('SELECT cohort_number, file_key FROM recordings WHERE id = ? AND published = 1').bind(id).first();
  if (!rec) return fail('Not found', 'not_found', 404);
  const email = await studentEmail(req, env), who = await cohortsOf(env, email), c = String(rec.cohort_number);
  if (!who.admin && !who.cohorts.includes(c) && !(await boughtOf(env, email)).includes(c)) return fail('This recording is for its cohort’s students.', 'forbidden', 403);
  if (!env.RECORDINGS) return fail('Recordings aren’t switched on yet.', 'off', 503);
  // (the user, 2026-12-12: "make it impossible for anyone to download the videos") only the page's own video player
  // gets the file: a browser asking for it as a page, a download or a script fetch (Sec-Fetch-Dest other than
  // "video") is refused, and it only ever comes in pieces of at most CHUNK bytes, never whole. Screen recording
  // can't be stopped from here; the player overlays the viewer's email for that.
  const dest = req.headers.get('sec-fetch-dest');
  if (dest && dest !== 'video') return fail('Recordings play on the Recordings page.', 'forbidden', 403);
  const range = req.headers.get('range');
  const m = range && range.match(/bytes=(\d*)-(\d*)/);
  if (!m) return fail('Recordings play on the Recordings page.', 'forbidden', 403);
  const CHUNK = 4 * 1024 * 1024;
  const head = await env.RECORDINGS.head(rec.file_key);
  if (!head) return fail('Not found', 'not_found', 404);
  const total = head.size;
  const base = { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'cache-control': 'private, no-store', 'content-disposition': 'inline' };
  if (m) {
    const start = m[1] ? Number(m[1]) : Math.max(0, total - Number(m[2]));
    const end = Math.min(m[1] && m[2] ? Number(m[2]) : total - 1, start + CHUNK - 1, total - 1);
    if (start >= total) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${total}` } });
    const obj = await env.RECORDINGS.get(rec.file_key, { range: { offset: start, length: end - start + 1 } });
    return new Response(obj.body, { status: 206, headers: { ...base, 'content-length': String(end - start + 1), 'content-range': `bytes ${start}-${end}/${total}` } });
  }
}
async function uploader(req, env) {
  const tok = req.headers.get('x-upload-token');
  if (env.UPLOAD_TOKEN && tok && tok === env.UPLOAD_TOKEN) return true;
  return !!(await adminEmail(req, env));
}
async function upload(req, env, url) {
  if (!(await uploader(req, env))) return fail('Admins only', 'forbidden', 403);
  if (!env.RECORDINGS) return fail('R2 isn’t bound yet', 'off', 503);
  const key = url.searchParams.get('key');
  if (!key || !/^[a-z0-9][a-z0-9/_.-]{2,120}$/.test(key)) return fail('Bad key');
  const step = url.pathname.split('/').pop();
  if (step === 'start') { const u = await env.RECORDINGS.createMultipartUpload(key, { httpMetadata: { contentType: 'video/mp4' } }); return json({ data: { uploadId: u.uploadId }, error: null }); }
  const up = env.RECORDINGS.resumeMultipartUpload(key, url.searchParams.get('uploadId'));
  if (step === 'part') { const p = await up.uploadPart(Number(url.searchParams.get('n')), req.body); return json({ data: p, error: null }); }
  if (step === 'finish') { const { parts } = await req.json(); const o = await up.complete(parts); return json({ data: { size: o.size, key }, error: null }); }
  return fail('Not found', 'not_found', 404);
}

/* ---- rows in and out ---- */
function toRow(t, r) {
  const o = { ...r };
  (t.json || []).forEach((c) => { if (c in o && o[c] != null) { try { o[c] = JSON.parse(o[c]); } catch { /* leave as text */ } } });
  (t.bool || []).forEach((c) => { if (c in o) o[c] = !!o[c]; });
  return o;
}
function fromValues(t, v) {
  const o = {};
  for (const [k, val] of Object.entries(v || {})) {
    if (!t.cols.includes(k)) continue;
    if ((t.json || []).includes(k)) o[k] = val == null ? null : JSON.stringify(val);
    else if ((t.bool || []).includes(k)) o[k] = val ? 1 : 0;
    else o[k] = val === undefined ? null : val;
  }
  return o;
}
function where(t, filters, extra = []) {
  const parts = [];
  const args = [];
  for (const [col, op, val] of [...(filters || []), ...extra]) {
    if (!t.cols.includes(col) || op !== 'eq') throw new Error('Unsupported filter');
    if (val === null) parts.push(`${col} IS NULL`);
    else {
      parts.push((t.bool || []).includes(col) ? `${col} = ?` : `${col} = ?`);
      args.push((t.bool || []).includes(col) ? (val ? 1 : 0) : val);
    }
  }
  return { sql: parts.length ? ' WHERE ' + parts.join(' AND ') : '', args };
}

/* The registration form's rules (they were checks on the Supabase table) */
function checkRegistration(v) {
  const len = (s) => (s == null ? 0 : String(s).length);
  // only the email is asked for on the front page now (2026-11-28); name and WhatsApp may be empty
  if (len(v.full_name) > 120) return 'That name is too long.';
  if (len(v.email) > 200 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email || '')) return 'Enter a valid email.';
  if (len(v.whatsapp) > 40) return 'That number is too long.';
  if (len(v.location) > 120 || len(v.level) > 60 || len(v.link) > 300 || len(v.goals) > 2000 || len(v.heard_from) > 120) return 'One of the answers is too long.';
  return null;
}

async function db(req, env) {
  let q;
  try {
    q = await req.json();
  } catch {
    return fail('Bad request');
  }
  const t = T[q.table];
  if (!t) return fail('Unknown table');
  const admin = await adminEmail(req, env);
  const op = q.op;
  const allowed =
    admin ||
    (op === 'select' && (t.read === 'public' || t.read === 'published')) ||
    (op === 'insert' && t.insert === 'public');
  if (!allowed) return fail('Not allowed', '42501', 403);

  try {
    if (op === 'select') {
      const cols = q.columns && q.columns !== '*' ? q.columns.split(',').map((c) => c.trim()).filter((c) => t.cols.includes(c)) : t.cols;
      // visitors only ever see what's published, whatever they ask for
      const w = where(t, q.filters, !admin && t.read === 'published' ? [['published', 'eq', true]] : []);
      const order = (q.order || []).filter(([c]) => t.cols.includes(c)).map(([c, asc]) => `${c} ${asc ? 'ASC' : 'DESC'}`);
      const sql = `SELECT ${cols.join(', ')} FROM ${q.table}${w.sql}${order.length ? ' ORDER BY ' + order.join(', ') : ''}`;
      const { results } = await env.cohort.prepare(sql).bind(...w.args).all();
      const rows = results.map((r) => toRow(t, r));
      if (q.single) {
        if (rows.length > 1) return fail('More than one row', 'PGRST116');
        if (!rows.length) return q.single === 'maybe' ? json({ data: null, error: null }) : fail('No rows', 'PGRST116', 406);
        return json({ data: rows[0], error: null });
      }
      return json({ data: rows, error: null });
    }

    if (op === 'insert') {
      const list = Array.isArray(q.values) ? q.values : [q.values];
      const out = [];
      for (const raw of list) {
        const v = fromValues(t, raw);
        if (q.table === 'cohort_registrations') {
          const bad = checkRegistration(v);
          if (bad) return fail(bad, '23514');
          // closed in the admin's settings means closed here too, not only on the page
          const s = await env.cohort.prepare('SELECT registration_open FROM settings WHERE id = 1').first();
          if (!admin && s && !s.registration_open) return fail('Registration is closed', 'P0001', 403);
          delete v.created_at;
          delete v.paid_at; delete v.payment_ref; // only a confirmed payment sets these
        }
        if (q.table === 'admins') v.email = String(v.email || '').trim().toLowerCase();
        if (t.key === 'id') v.id = crypto.randomUUID();
        const keys = Object.keys(v);
        await env.cohort.prepare(`INSERT INTO ${q.table} (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`).bind(...keys.map((k) => v[k])).run();
        out.push({ [t.key]: v[t.key] });
        if (admin && q.table === 'cohort_students') await welcomeSafe(env, v.email, v.cohort_number);
      }
      // visitors get nothing back from the tables they can only write to
      if (!admin) return json({ data: null, error: null });
      return json({ data: q.single ? out[0] : out, error: null });
    }

    if (op === 'update') {
      const v = fromValues(t, q.values);
      delete v[t.key];
      if (q.table === 'settings') v.updated_at = new Date().toISOString();
      const keys = Object.keys(v);
      if (!keys.length) return json({ data: null, error: null });
      const w = where(t, q.filters);
      if (!w.args.length) return fail('An update needs a filter');
      const { results } = await env.cohort.prepare(`UPDATE ${q.table} SET ${keys.map((k) => `${k} = ?`).join(', ')}${w.sql} RETURNING ${t.key}`).bind(...keys.map((k) => v[k]), ...w.args).all();
      // an admin marking a registration paid, or moving a student into this cohort, welcomes them
      if ((q.table === 'cohort_registrations' && v.paid_at) || (q.table === 'cohort_students' && 'cohort_number' in v)) {
        for (const r of results) {
          const p = await env.cohort.prepare(`SELECT email, cohort_number${q.table === 'cohort_registrations' ? ', paid_at' : ''} FROM ${q.table} WHERE id = ?`).bind(r.id).first();
          if (p && (q.table === 'cohort_students' || p.paid_at)) await welcomeSafe(env, p.email, p.cohort_number);
        }
      }
      return json({ data: q.single ? results[0] || null : results, error: null });
    }

    if (op === 'delete') {
      const w = where(t, q.filters);
      if (!w.args.length) return fail('A delete needs a filter');
      if (q.table === 'admins' && w.args.some((a) => String(a).toLowerCase() === admin.toLowerCase())) {
        const { n } = await env.cohort.prepare('SELECT count(*) AS n FROM admins').first();
        if (n <= 1) return fail('You are the last admin. Add someone else before removing yourself.');
      }
      await env.cohort.prepare(`DELETE FROM ${q.table}${w.sql}`).bind(...w.args).run();
      return json({ data: null, error: null });
    }
    return fail('Unknown operation');
  } catch (e) {
    const m = String(e && e.message);
    if (/UNIQUE constraint failed/i.test(m)) return fail('Already exists', '23505', 409);
    if (/Unsupported filter/.test(m)) return fail(m);
    console.error(e);
    return fail('Something went wrong on our side.', 'internal', 500);
  }
}

/* ---- email: Resend first (secret RESEND_API_KEY, 2026-11-30), then Cloudflare Email Sending (binding EMAIL) ----
   Resend only sends from a domain verified on its account; until mail.paulelite.com is, its attempt fails and the
   Cloudflare binding is tried instead. */
/* every email the site sends goes to the user too, as a hidden copy the recipient can't see (2026-12-09: "any email
   going out should copy me" / "not copying me in a way they see my email, just send a copy to me"), except sign-in
   links: those carry a one-time token for someone else's account, and a link scanner in a second inbox can spend it
   before the student clicks. Pass { copy: false } for mail like that. */
const COPY_TO = 'elitethedev@gmail.com';
/* One copy of a group send to the user (2026-12-16, the user: "why did you stop copying me for emails"). Class emails
   go out one per person with no per-person copy (39 identical copies would bury the inbox, and an invitation's copy
   would carry RSVP buttons), so after the batch the user gets ONE copy: who it went to, then the email as they saw it.
   Calendar attachments are left off the copy. */
async function sendGroupCopy(env, { subject, html, text }, sentTo, note = '') {
  if (!sentTo.length) return;
  const list = sentTo.join(', ');
  const head = `Sent to ${sentTo.length} ${sentTo.length === 1 ? 'person' : 'people'}${note ? ' · ' + note : ''}: ${list}`;
  const P = 'font:12px/1.5 -apple-system,Segoe UI,sans-serif;color:#666;margin:0 0 18px;padding:0 0 12px;border-bottom:1px solid #eee';
  try {
    await sendMail(env, COPY_TO, { subject: `[Copy · sent to ${sentTo.length}] ${subject}`, html: `<p style="${P}">${head}</p>` + html, text: head + '\n\n' + text }, { copy: false, from: CLASS_FROM });
  } catch (e) { console.error('group copy', String(e && e.message)); }
}
async function sendMail(env, to, { subject, text, html, headers, attachments }, { copy = true, from = null } = {}) {
  const cc = copy && String(to).toLowerCase() !== COPY_TO ? [COPY_TO] : [];
  let first;
  // a class sender is only onboarded on Cloudflare Email Sending, so it skips Resend
  if (env.RESEND_API_KEY && !from) {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: `${FROM.name} <${FROM.email}>`, to: [to], ...(cc.length ? { bcc: cc } : {}), ...(headers ? { headers } : {}), subject, text, html,
        ...(attachments ? { attachments: attachments.map((a) => ({ filename: a.filename, content: btoa(unescape(encodeURIComponent(a.content))), content_type: a.type })) } : {}) }),
    });
    if (r.ok) return;
    first = new Error(`resend ${r.status} ${(await r.text()).slice(0, 200)}`);
    console.error('email', first.message);
  }
  if (env.EMAIL) {
    const replyTo = from && env.CLASS_REPLY_TO ? { replyTo: env.CLASS_REPLY_TO } : {};
    await env.EMAIL.send({ from: from || FROM, to, subject, text, html, ...replyTo, ...(attachments ? { attachments: attachments.map((a) => ({ disposition: 'attachment', filename: a.filename, type: a.type, content: a.content })) } : {}) });
    // the fallback sends the copy as its own message, so a problem with it never stops the real one
    for (const c of cc) await env.EMAIL.send({ from: from || FROM, to: c, subject: `[Copy to ${to}] ${subject}`, text, html }).catch((e) => console.error('email copy', e));
    return;
  }
  throw first || new Error('no email transport');
}

/* ---- sign-in ---- */
/* ---- the welcome email (emails/welcome.html + .txt), sent once to each new member of the CURRENT cohort ----
   (the user, 2026-12-08: "let this be sent to any new person who joins"). A person joins when a Bachs payment lands
   (markPaid), when an admin adds them as a student, or when an admin marks a registration paid. The row in
   welcome_emails is claimed before sending, so two triggers at once still send one email; if the send fails the
   claim is dropped and the next trigger tries again. Past cohorts get nothing: the email is about this one. */
async function welcome(env, email, cohort) {
  email = String(email || '').trim().toLowerCase();
  if (!email.includes('@')) return;
  const set = await env.cohort.prepare('SELECT cohort_number FROM settings WHERE id = 1').first().catch(() => null);
  const current = set && set.cohort_number != null ? String(set.cohort_number) : '';
  if (!current || String(cohort ?? current) !== current) return;
  const claimed = await env.cohort.prepare('INSERT OR IGNORE INTO welcome_emails (email, cohort_number, sent_at) VALUES (?, ?, ?) RETURNING email').bind(email, current, new Date().toISOString()).first();
  if (!claimed) return;
  try {
    await sendMail(env, email, { subject: "You're in. Welcome to Design Tales 3.0", text: WELCOME_TEXT, html: WELCOME_HTML });
    console.log('welcome sent', email);
  } catch (e) {
    console.error('welcome failed', email, String(e && e.message));
    await env.cohort.prepare('DELETE FROM welcome_emails WHERE email = ? AND cohort_number = ?').bind(email, current).run();
  }
}
// never let the welcome email break the thing that triggered it
const welcomeSafe = (env, email, cohort) => welcome(env, email, cohort).catch((e) => console.error('welcome', e));

async function sendLink(req, env) {
  const { email: raw, as } = await req.json().catch(() => ({}));
  const email = String(raw || '').trim().toLowerCase();
  const role = as === 'student' ? 'student' : 'admin';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('Enter a valid email address.');
  const ok = json({ data: null, error: null });
  // the same answer either way, so the form doesn't reveal who is an admin or a student
  const listed = role === 'student' ? (await standing(env, email)).ok : await env.cohort.prepare('SELECT email FROM admins WHERE lower(email) = ?').bind(email).first();
  if (!listed) return ok;
  if (!env.RESEND_API_KEY && !env.EMAIL) return fail('Email sign-in isn’t switched on yet.', 'email_off', 503);
  const token = randomToken();
  await env.cohort.prepare('DELETE FROM login_links WHERE expires_at < ?').bind(now()).run();
  await env.cohort.prepare('INSERT INTO login_links (token_hash, email, expires_at, role) VALUES (?, ?, ?, ?)').bind(await sha256(token), email, now() + LINK_MINUTES * 60, role).run();
  const link = `${SITE}/api/auth/callback?token=${token}`;
  const mail = {
    subject: role === 'student' ? 'Your sign-in link for the cohort' : 'Your sign-in link for the cohort admin',
    text: `Open this link to sign in to the DesignTales ${role === 'student' ? 'cohort' : 'cohort admin'}:\n\n${link}\n\nIt works once and expires in ${LINK_MINUTES} minutes. If you didn’t ask for it, ignore this email.`,
    html: `<p>Open this link to sign in to the DesignTales ${role === 'student' ? 'cohort' : 'cohort admin'}:</p><p><a href="${link}">Sign in</a></p><p style="color:#666">It works once and expires in ${LINK_MINUTES} minutes. If you didn’t ask for it, ignore this email.</p>`,
  };
  try {
    await sendMail(env, email, mail, { copy: false });
  } catch (e) {
    console.error('email', e);
    return fail('We couldn’t send the email just now. Try again in a minute.', 'email_failed', 502);
  }
  return ok;
}

async function callback(url, env) {
  const token = url.searchParams.get('token') || '';
  const row = token && (await env.cohort.prepare('DELETE FROM login_links WHERE token_hash = ? RETURNING email, expires_at, role').bind(await sha256(token)).first());
  if (row && row.role === 'student') return row.expires_at < now() ? Response.redirect(`${SITE}/dashboard?signin=expired`, 302) : startStudent(env, row.email);
  if (!row || row.expires_at < now()) return Response.redirect(`${SITE}/admin?signin=expired`, 302);
  return startSession(env, row.email);
}

async function startSession(env, email, extra = []) {
  const id = randomToken();
  await env.cohort.prepare('DELETE FROM admin_sessions WHERE expires_at < ?').bind(now()).run();
  await env.cohort.prepare('INSERT INTO admin_sessions (id_hash, email, expires_at) VALUES (?, ?, ?)').bind(await sha256(id), email, now() + SESSION_DAYS * 86400).run();
  const h = new Headers({ location: '/admin' });
  h.append('set-cookie', `${COOKIE}=${id}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`);
  for (const c of extra) h.append('set-cookie', c);
  return new Response(null, { status: 302, headers: h });
}

/* ---- Google sign-in (2026-11-30): admins only, the same admins list as the email link ----
   /api/auth/google            sends the browser to Google with a one-time state kept in a short cookie
   /api/auth/google/callback   swaps Google's code for the account's verified email (server to server, with the
                               secret GOOGLE_CLIENT_SECRET), and signs in if that email is on the admins list */
const GOOGLE_STATE = 'cohort_gstate';
const GOOGLE_CB = `${SITE}/api/auth/google/callback`;
function googleStart(env, url) {
  const as = url.searchParams.get('as') === 'student' ? 'student' : 'admin';
  const home = as === 'student' ? 'dashboard' : 'admin';
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) return Response.redirect(`${SITE}/${home}?signin=google_off`, 302);
  const state = `${as}.${randomToken()}`;
  const q = new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: GOOGLE_CB, response_type: 'code', scope: 'openid email', state, prompt: 'select_account' });
  return new Response(null, { status: 302, headers: { location: `https://accounts.google.com/o/oauth2/v2/auth?${q}`, 'set-cookie': `${GOOGLE_STATE}=${state}; Path=/api/auth/google; HttpOnly; Secure; SameSite=Lax; Max-Age=600` } });
}
async function googleBack(req, url, env) {
  const clear = `${GOOGLE_STATE}=; Path=/api/auth/google; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
  const code = url.searchParams.get('code'); const state = url.searchParams.get('state');
  const as = String(state || '').startsWith('student.') ? 'student' : 'admin';
  const back = (why) => new Response(null, { status: 302, headers: { location: `${SITE}/${as === 'student' ? 'dashboard' : 'admin'}?signin=${why}`, 'set-cookie': clear } });
  if (!code || !state || state !== cookieOf(req, GOOGLE_STATE)) return back('google_failed');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: GOOGLE_CB, grant_type: 'authorization_code' }),
  });
  if (!r.ok) { console.error('google token', r.status, (await r.text()).slice(0, 200)); return back('google_failed'); }
  const { id_token } = await r.json();
  // the token came straight from Google over TLS in answer to our secret, so its claims can be read as they are
  let claims = {};
  try { claims = JSON.parse(atob(id_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch { return back('google_failed'); }
  const email = String(claims.email || '').toLowerCase();
  if (!email || !claims.email_verified || claims.aud !== env.GOOGLE_CLIENT_ID) return back('google_failed');
  if (as === 'student') {
    const s = await standing(env, email);
    return s.ok ? startStudent(env, email, [clear]) : back(s.why);
  }
  const listed = await env.cohort.prepare('SELECT email FROM admins WHERE lower(email) = ?').bind(email).first();
  if (!listed) return back('not_admin');
  return startSession(env, email, [clear]);
}

async function logout(req, env) {
  const id = cookieOf(req, COOKIE);
  if (id) await env.cohort.prepare('DELETE FROM admin_sessions WHERE id_hash = ?').bind(await sha256(id)).run();
  return json({ data: null, error: null }, 200, { 'set-cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` });
}

/* ---- Paying for a place, through Bachs (bachs.io) ----
   POST /api/pay            { email, cohort_number } → a Bachs checkout for the cohort product; the page goes to its url
   GET  /api/pay/info       the product's price, read from Bachs, for the page to show
   GET  /api/pay/confirm    ?ref=… → asks Bachs whether that checkout was paid, and records it
   POST /api/webhooks/bachs Bachs telling us itself (signed); the same record, so a closed tab still counts
   The key and the webhook secret are Worker secrets. A payment is only ever trusted from Bachs' own answer:
   the return address proves nothing, since anyone can type it. */
const bachsBase = (env) => env.BACHS_API_BASE || (String(env.BACHS_API_KEY || '').startsWith('sk_live_') ? 'https://api.bachs.io' : 'https://sandbox-api.bachs.io');
async function bachs(env, path, init = {}) {
  const res = await fetch(bachsBase(env) + path, { ...init, headers: { authorization: `Bearer ${env.BACHS_API_KEY}`, 'content-type': 'application/json', ...init.headers } });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}
const iso = () => new Date().toISOString();
// A payment has landed. Since 2026-12-07 the Join button goes straight to Bachs, so the buyer's email is first learnt
// here, from the checkout (customer_details); a registration is made for it if that email has none yet.
async function markPaid(env, reference, buyer = {}) {
  const row = await env.cohort.prepare('SELECT email, checkout_id, cohort_number FROM cohort_payments WHERE reference = ?').bind(reference).first();
  if (!row) return null;
  // a cohort's recordings: the row is the access (boughtOf), kept to the email that was signed in; nothing else follows
  if (reference.startsWith('recordings-')) return env.cohort.prepare("UPDATE cohort_payments SET status = 'paid', paid_at = coalesce(paid_at, ?) WHERE reference = ? RETURNING email, cohort_number, paid_at").bind(iso(), reference).first();
  let email = String(row.email || buyer.email || '').trim().toLowerCase(), name = String(buyer.name || '').trim();
  if (!email && row.checkout_id) {
    const r = await bachs(env, `/v1/checkout-sessions/${encodeURIComponent(row.checkout_id)}`);
    const d = (r.ok && (r.body.customer_details || r.body.customer)) || {};
    email = String(d.email || '').trim().toLowerCase(); name = name || String(d.name || '').trim();
  }
  const pay = await env.cohort.prepare("UPDATE cohort_payments SET status = 'paid', paid_at = coalesce(paid_at, ?), email = ? WHERE reference = ? RETURNING email, cohort_number, paid_at").bind(iso(), email, reference).first();
  if (!email) { console.error('paid checkout without an email', reference); return pay; }
  const has = await env.cohort.prepare('SELECT id FROM cohort_registrations WHERE lower(email) = ? LIMIT 1').bind(email).first();
  if (has) await env.cohort.prepare('UPDATE cohort_registrations SET paid_at = coalesce(paid_at, ?), payment_ref = ? WHERE lower(email) = ?').bind(pay.paid_at, reference, email).run();
  else await env.cohort.prepare('INSERT INTO cohort_registrations (id, created_at, cohort_number, full_name, email, whatsapp, paid_at, payment_ref) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(crypto.randomUUID(), iso(), Number(pay.cohort_number) || null, name, email, '', pay.paid_at, reference).run();
  await welcomeSafe(env, email, pay.cohort_number);
  return pay;
}
// One price per visitor (the user, 2026-12-07: "just charge people from outside Nigeria $80"): naira in Nigeria,
// dollars everywhere else, by the country Cloudflare sees the request come from.
const currencyFor = (req) => ((req.cf && req.cf.country) === 'NG' ? 'NGN' : 'USD');
let priceCache = null;
async function payInfo(req, env) {
  if (!env.BACHS_API_KEY || !env.BACHS_PRODUCT_ID) return json({ data: { ready: false }, error: null });
  if (!priceCache || Date.now() - priceCache.at > 600000) {
    const r = await bachs(env, `/v1/products/${encodeURIComponent(env.BACHS_PRODUCT_ID)}`);
    if (!r.ok) return json({ data: { ready: false }, error: null });
    const p = r.body.price || {};
    priceCache = { at: Date.now(), name: r.body.name, prices: [{ amount: p.amount, currency: p.currency }, ...(p.currency_options || []).map((o) => ({ amount: o.amount, currency: o.currency }))] };
  }
  const want = currencyFor(req);
  const mine = priceCache.prices.find((x) => x.currency === want) || priceCache.prices[0];
  return json({ data: { ready: true, name: priceCache.name, amount: mine.amount, currency: mine.currency, other: [] }, error: null });
}
/* GET /join (the user, 2026-12-07: "scrap the middle page, let the join cohort go straight to the bachs portal").
   Every Join button links here; the Worker makes a Bachs checkout in the visitor's currency and redirects to it.
   Bachs asks for the buyer's email and name itself. Back from Bachs, /join?paid=<ref> is the site's confirmation
   page; a cancelled checkout goes back to the front page. Crawlers are sent home so they don't open checkouts. */
async function join(req, env, url, offer = null) {
  // offer: a second product sold on its own link (the user, 2026-12-10: "a separate link on bachs that still reserves the
  // cohort on the 66k discounted price"). Same checkout, same reservation; only the product (and its naira-only price) differ.
  const product = offer ? offer.product : env.BACHS_PRODUCT_ID, billCur = offer ? offer.currency : currencyFor(req);
  if (url.searchParams.get('paid') || url.searchParams.get('pay') === 'failed') return env.ASSETS.fetch(req);
  const home = (q = '') => Response.redirect(`${url.origin}/${q}`, 302);
  if (url.searchParams.get('pay') === 'cancelled') return home();
  if (/bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|slack|discord|headless|lighthouse|curl|wget|python|monitor/i.test(req.headers.get('user-agent') || '')) return home();
  if (!env.BACHS_API_KEY || !product) return Response.redirect(`${url.origin}/join?pay=failed`, 302);
  const set = await env.cohort.prepare('SELECT cohort_number FROM settings WHERE id = 1').first().catch(() => null);
  const cohort = String(set?.cohort_number ?? '');
  const reference = 'cohort-' + crypto.randomUUID();
  // the checkout opens in the visitor's currency (billing_currency). If Bachs can't charge that currency just now
  // (say, no card route for dollars), the checkout is made without it and Bachs offers what it can.
  const session = (extra, key) => bachs(env, '/v1/checkout-sessions', {
    method: 'POST', headers: { 'idempotency-key': key },
    body: JSON.stringify({
      product_cart: [{ product_id: product, quantity: 1 }],
      reference, metadata: { cohort, currency: billCur, ...(offer ? { offer: offer.name } : {}) },
      success_url: `${url.origin}/join?paid=${reference}`, cancel_url: `${url.origin}/join?pay=cancelled`, ...extra,
    }),
  });
  let r = await session({ billing_currency: billCur }, reference);
  if (!r.ok && /^BILLING_CURRENCY/.test(String(r.body.error_code || ''))) {
    console.warn('bachs: billing currency refused', billCur, r.body.error_code);
    r = await session({}, reference + '-any');
  }
  if (!r.ok || !r.body.checkout_url) {
    console.error('bachs checkout refused', r.status, r.body.error_code);
    return Response.redirect(`${url.origin}/join?pay=failed`, 302);
  }
  await env.cohort.prepare('INSERT INTO cohort_payments (reference, email, cohort_number, checkout_id, status, created_at) VALUES (?, ?, ?, ?, ?, ?)').bind(reference, '', cohort, r.body.checkout_id || null, 'open', iso()).run();
  return new Response(null, { status: 302, headers: { location: r.body.checkout_url, 'cache-control': 'no-store' } });
}
async function confirmPay(env, url) {
  const reference = url.searchParams.get('ref') || '';
  const row = /^(cohort|recordings)-[0-9a-f-]{36}$/.test(reference) && (await env.cohort.prepare('SELECT email, checkout_id, status FROM cohort_payments WHERE reference = ?').bind(reference).first());
  if (!row) return fail('No such payment.', 'not_found', 404);
  if (row.status !== 'paid' && row.checkout_id && env.BACHS_API_KEY) {
    const r = await bachs(env, `/v1/checkout-sessions/${encodeURIComponent(row.checkout_id)}`);
    if (r.ok && r.body.status === 'completed') { const p = await markPaid(env, reference, r.body.customer_details || r.body.customer || {}); row.status = 'paid'; row.email = p?.email || row.email; }
    else if (r.ok && r.body.status === 'expired') { await env.cohort.prepare("UPDATE cohort_payments SET status = 'expired' WHERE reference = ?").bind(reference).run(); row.status = 'expired'; }
  }
  return json({ data: { status: row.status, email: row.email }, error: null });
}
/* Is this delivery really from Bachs? Its dashboard says: "payloads are signed using HMAC with your shared secret;
   verify the Bachs-Signature header". The header is read under each name Bachs has used (Bachs-Signature,
   X-Bachs-Signature-V2, X-Bachs-Signature), as "t=…,v1=…" or as a bare hex digest beside a timestamp header.
   The digest is HMAC-SHA256, hex, over "{timestamp}.{raw body}" (or the raw body alone when no timestamp is
   sent). The secret is tried as shown (whsec_…) and without that prefix, since the dashboard doesn't say which
   is the key; both come from the same secret, so nothing is weakened. Five minutes' grace on the timestamp. */
const hmacHex = async (secret, text) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), new TextEncoder().encode(text)));
const sameText = (a, b) => a.length === b.length && [...a].reduce((d, c, i) => d | (c.charCodeAt(0) ^ b.charCodeAt(i)), 0) === 0; // no early exit
async function signedByBachs(raw, headers, secret) {
  if (!secret) return 'no secret set';
  const head = headers.get('bachs-signature') || headers.get('x-bachs-signature-v2') || headers.get('x-bachs-signature');
  if (!head) return 'no signature header';
  let t = headers.get('bachs-timestamp') || headers.get('x-bachs-timestamp'), sigs = [head.trim()];
  if (head.includes('=')) { const pairs = head.split(',').map((x) => x.trim().split('=', 2)); t = pairs.find(([k]) => k === 't')?.[1] ?? t; sigs = pairs.filter(([k]) => k === 'v1' || k === 'v0' || k === 'sha256').map(([, v]) => v); }
  sigs = sigs.map((x) => x.toLowerCase().replace(/^sha256=/, ''));
  if (!sigs.length) return 'no digest in the header';
  if (t && (!/^\d+$/.test(t) || Math.abs(Date.now() / 1000 - Number(t) / (t.length > 11 ? 1000 : 1)) > 300)) return 'timestamp too old';
  const keys = [secret, secret.replace(/^whsec_/, '')].filter((k, i, l) => k && l.indexOf(k) === i);
  const texts = t ? [`${t}.${raw}`, raw] : [raw];
  for (const k of keys) for (const text of texts) { const want = await hmacHex(k, text); if (sigs.some((x) => sameText(x, want))) return true; }
  return 'digest does not match';
}
async function bachsHook(req, env) {
  const raw = await req.text();
  const signed = await signedByBachs(raw, req.headers, env.BACHS_WEBHOOK_SECRET);
  if (signed !== true) {
    // why, and which headers came (names only, never their values), so a mismatch can be diagnosed from the logs
    console.warn('bachs hook refused:', signed, '| headers:', [...req.headers.keys()].filter((k) => /bachs|signature|timestamp/i.test(k)).join(', ') || 'none');
    return fail('Bad signature', 'unauthorized', 401);
  }
  let e; try { e = JSON.parse(raw); } catch { return fail('Bad request', 'error', 400); }
  const o = e.data?.object || e.data || {};
  const reference = o.reference || o.metadata?.reference;
  console.log('bachs hook accepted:', e.type || e.event || 'unknown event', '| reference:', reference ? 'present' : 'none');
  if (/^(checkout\.completed|collection\.succeeded)$/.test(e.type || e.event || '') && /^(cohort|recordings)-/.test(reference || '')) await markPaid(env, reference, o.customer_details || o.customer || {});
  if (/^customer\.subscription\./.test(e.type || e.event || '')) await publication.subscriptionEvent(env, e);   // throws → 500 → Bachs retries
  return json({ received: true });
}

// pages with their own share card: the app is one index.html, so the Worker swaps the title and OG tags
const SHARE = {
  '/cursors': {
    title: 'Better Cursors · Design Tales',
    desc: 'How cursors should move in demos, and when they should change.',
    image: '/og-cursors.png',
    alt: 'Better Cursors',
  },
};
SHARE['/better-cursors'] = SHARE['/cursors'];
// essays and guides written on the site (2026-12-24)
SHARE['/shape-operators'] = { title: 'Binary Shape Operators · Design Tales', desc: 'The secret geometry behind your favourite icons: shape operators and pathfinders.', image: '/essays/binary-shape-operators-for-designers.jpg', alt: 'Binary Shape Operators' };
SHARE['/binary-shape-operators'] = SHARE['/binary-shape-operators-for-designers'] = SHARE['/shape-operators'];
// the cohort's article moved to /cohort (2026-12-14) and keeps the cohort's share card; the front page is the publication
SHARE['/cohort'] = {
  title: 'Design Tales 3.0 · Building Better Software with AI',
  desc: 'A two-week cohort with Paul Elite, 9 to 20 December 2026: prompting, design systems, shipping, AI literacy, motion and designing better with AI.',
  image: '/og-image.jpg',
  alt: 'Design Tales 3.0',
};
// Frames × Design Tales (2026-12-07): the Frames icon beside the Design Tales logo, from the cohort Figma file (node 281:306)
SHARE['/frames'] = {
  title: 'Frames × Design Tales · a month of Pro, free',
  desc: 'Everyone in Design Tales gets one month of Frames Pro, free. What it unlocks, how to claim it, and what happens after.',
  image: '/og-frames.png',
  alt: 'Frames and Design Tales',
};

async function sharePage(req, env, url, s) {
  const res = await env.ASSETS.fetch(req);
  if (!(res.headers.get('content-type') || '').includes('text/html')) return res;
  const img = url.origin + s.image;
  const set = (v) => ({ element(el) { el.setAttribute('content', v); } });
  return new HTMLRewriter()
    .on('title', { element(el) { el.setInnerContent(s.title); } })
    .on('meta[name="description"]', set(s.desc))
    .on('meta[property="og:url"]', set(url.origin + url.pathname))
    .on('meta[property="og:title"]', set(s.title))
    .on('meta[name="twitter:title"]', set(s.title))
    .on('meta[property="og:description"]', set(s.desc))
    .on('meta[name="twitter:description"]', set(s.desc))
    .on('meta[property="og:image"]', set(img))
    .on('meta[name="twitter:image"]', set(img))
    .on('meta[property="og:image:alt"]', set(s.alt))
    .transform(res);
}

// the newsletter (worker/newsletter.js); built here so it shares the site's mail, sessions and responses
const newsletter = makeNewsletter({ json, fail, adminEmail, sendMail, randomToken });
// one free class for past students (worker/freeclass.js)
const freeClass = makeFreeClass({ json, fail, sendMail, sha256, randomToken, adminEmail, SITE });
// the publication's paid tier (2026-12-14): guides served from here, subscriptions through Bachs (worker/publication.js)
const publication = makePublication({ SITE, json, fail, sha256, randomToken, now, cookieOf, sendMail, bachs, cohortsOf, studentEmail, SESSION_DAYS, LINK_MINUTES });
// changing the email on an account, and feedback from /help (2026-12-26; worker/account.js)
const account = makeAccount({ SITE, json, fail, sha256, randomToken, now, cookieOf, sendMail, studentEmail, adminEmail, uploader, COPY_TO, from: CLASS_FROM });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    // designtales.dev is the cohort's address (2026-12-12). The old one and www send visitors there, path and
    // query kept (sign-in links already in inboxes still work); posts (payment webhooks) are answered where they land.
    if ((url.hostname === 'cohort.paulelite.com' || url.hostname === 'www.designtales.dev') && (req.method === 'GET' || req.method === 'HEAD')) {
      return Response.redirect(`https://designtales.dev${url.pathname}${url.search}`, 301);
    }
    // a common misspelling of the newsletter page
    if (/^\/newletter\/?$/.test(url.pathname)) return Response.redirect(`${url.origin}/newsletter${url.search}`, 301);
    const share = SHARE[url.pathname.replace(/\/$/, '')];
    if (share && req.method === 'GET') return sharePage(req, env, url, share);
    if (url.pathname === '/join/66' && req.method === 'GET') { try { return await join(req, env, url, { product: env.BACHS_OFFER66_PRODUCT_ID, currency: 'NGN', name: '66k' }); } catch (e) { console.error(e); return Response.redirect(`${url.origin}/join?pay=failed`, 302); } }
    if (url.pathname === '/join' && req.method === 'GET') { try { return await join(req, env, url); } catch (e) { console.error(e); return Response.redirect(`${url.origin}/join?pay=failed`, 302); } }
    // the profile's short address (2026-12-19)
    if (/^\/profile\/?$/.test(url.pathname) && (req.method === 'GET' || req.method === 'HEAD')) return Response.redirect(`${url.origin}/dashboard/profile`, 302);
    // Help's other names, and the change-email page's (2026-12-26)
    if (/^\/(faq|faqs|support|feedback)\/?$/.test(url.pathname) && (req.method === 'GET' || req.method === 'HEAD')) return Response.redirect(`${url.origin}/help${/^\/feedback/.test(url.pathname) ? '#feedback' : ''}`, 302);
    if (/^\/(account\/email|update-email)\/?$/.test(url.pathname) && (req.method === 'GET' || req.method === 'HEAD')) return Response.redirect(`${url.origin}/change-email${url.search}`, 302);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    // The newsletter list as CSV for the user's Google Sheet (2026-12-20, the user: "i want the newsletter list to be
    // connected to the docs"; chose a Google Sheet). The sheet's A1 is =IMPORTDATA(this URL with ?key=…), so Google
    // refreshes it by itself. Only with the secret key (Worker secret NEWSLETTER_SHEET_KEY); nothing is cached.
    if (url.pathname === '/api/newsletter/sheet.csv' && req.method === 'GET') {
      const key = url.searchParams.get('key') || '';
      const want = env.NEWSLETTER_SHEET_KEY || '';
      let same = !!want && key.length === want.length;
      for (let i = 0; same && i < want.length; i++) if (key.charCodeAt(i) !== want.charCodeAt(i)) same = false;
      if (!same) return new Response('Not found', { status: 404 });
      const rows = (await env.cohort.prepare('SELECT email, status, source, created_at, unsubscribed_at FROM newsletter_subscribers ORDER BY created_at DESC').all()).results;
      const where = { cohort_3: 'Cohort 3 students', past_students: 'Past students', home_hero: 'Homepage (top)', home: 'Homepage (bottom)', article: 'Cohort article', newsletter_page: 'Newsletter page', subscribe: 'Subscribe page', footer: 'Page footer', owner: 'Added by Paul' };
      const day = (d) => (d ? d.slice(0, 10) : '');
      const q = (x) => '"' + String(x ?? '').replace(/"/g, '""') + '"';
      const csv = [['Email', 'Status', 'Signed up', 'Where', 'Unsubscribed'].map(q).join(','),
        ...rows.map((r) => [r.email, r.status === 'active' ? 'Subscribed' : 'Unsubscribed', day(r.created_at), where[r.source] || r.source || '', day(r.unsubscribed_at)].map(q).join(','))].join('\n');
      return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
    }
    // the homepage label (2026-12-20, the user: "let the design tales label be the number of members we have"): everyone
    // the site knows of, counted once: students of every cohort, paid sign-ups, newsletter subscribers and free-class
    // pickers. Only the number leaves; cached for five minutes.
    if (url.pathname === '/api/members' && req.method === 'GET') {
      const row = await env.cohort.prepare(`SELECT COUNT(*) n FROM (SELECT lower(email) e FROM cohort_students
        UNION SELECT lower(email) FROM cohort_registrations WHERE paid_at IS NOT NULL
        UNION SELECT lower(email) FROM newsletter_subscribers WHERE status = 'active'
        UNION SELECT lower(email) FROM free_class_picks)`).first().catch(() => null);
      if (!row) return fail('Something went wrong on our side.', 'internal', 500);
      return new Response(JSON.stringify({ data: { count: row.n }, error: null }), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=300' } });
    }
    // the unsubscribe page and its form, and mail apps' one-click unsubscribe, which posts a form rather than JSON
    if (url.pathname === '/api/newsletter/unsubscribe' && (req.method === 'GET' || req.method === 'POST')) return await newsletter.unsubscribe(req, env, url).catch((e) => { console.error(e); return fail('Something went wrong on our side.', 'internal', 500); });
    // writes only as JSON from this site: a form on another site can't send that without asking first
    if (req.method === 'POST' && !(req.headers.get('content-type') || '').includes('application/json')) return fail('Bad request', 'error', 415);
    if (url.pathname === '/api/free-class' || url.pathname.startsWith('/api/free-class/') || url.pathname === '/api/admin/free-class' || url.pathname === '/api/admin/free-class/remove') {
      const r = await freeClass.handle(req, env, url).catch((e) => { console.error('free class', e); return fail('Something went wrong on our side.', 'internal', 500); });
      if (r) return r;
    }
    if (url.pathname === '/api/subscribe' || url.pathname.startsWith('/api/guide/') || url.pathname === '/api/reader' || url.pathname.startsWith('/api/reader/')) {
      const r = await publication.handle(req, env, url).catch((e) => { console.error('publication', e); return fail('Something went wrong on our side.', 'internal', 500); });
      if (r) return r;
    }
    if (url.pathname === '/api/account' || url.pathname.startsWith('/api/account/') || url.pathname === '/api/feedback' || url.pathname === '/api/admin/feedback' || url.pathname === '/api/admin/account/test-emails') {
      const r = await account.handle(req, env, url).catch((e) => { console.error('account', e); return fail('Something went wrong on our side.', 'internal', 500); });
      if (r) return r;
    }
    if (url.pathname === '/api/profile' || url.pathname.startsWith('/api/profile/')) {
      const r = await profile(req, env, url).catch((e) => { console.error('profile', e); return fail('Something went wrong on our side.', 'internal', 500); });
      if (r) return r;
    }
    if (url.pathname.startsWith('/api/admin/upload/') && (req.method === 'PUT' || req.method === 'POST')) return await upload(req, env, url).catch((e) => { console.error(e); return fail('Upload failed', 'error', 500); });
    try {
      if (url.pathname === '/api/db' && req.method === 'POST') return await db(req, env);
      if (url.pathname === '/api/newsletter/subscribe' && req.method === 'POST') return await newsletter.subscribe(req, env);
      if (url.pathname === '/api/admin/newsletter' || url.pathname.startsWith('/api/admin/newsletter/')) return await newsletter.admin(req, env, url);
      if (url.pathname === '/api/auth/link' && req.method === 'POST') return await sendLink(req, env);
      if (url.pathname === '/api/auth/callback' && req.method === 'GET') return await callback(url, env);
      if (url.pathname === '/api/auth/pass' && req.method === 'GET') return await emailPass(url, env);
      if (url.pathname === '/api/auth/google' && req.method === 'GET') return googleStart(env, url);
      if (url.pathname === '/api/me' && req.method === 'GET') return await me(req, env);
      if (url.pathname === '/api/invite' && req.method === 'POST') return await sendInvite(req, env);
      if (url.pathname === '/api/admin/announce' && req.method === 'POST') return await sendAnnouncement(req, env);
      if (url.pathname === '/api/admin/remind' && req.method === 'POST') return await sendReminders(req, env, url);
      if (url.pathname === '/api/admin/copy-sent' && req.method === 'POST') {
        // a copy, to the user only, of an announcement or class reminder that already went out (no one else is emailed)
        if (!(await uploader(req, env))) return fail('Admins only.', 'forbidden', 403);
        const b = await req.json().catch(() => ({}));
        if (b.announcement) {
          const to = (await env.cohort.prepare('SELECT email FROM announcements WHERE announcement = ? ORDER BY sent_at').bind(b.announcement).all()).results.map((r) => r.email);
          if (!b.subject || !b.html || !b.text) return fail('subject, html and text are needed.', 'bad_request', 400);
          await sendGroupCopy(env, b, to, 'announcement, copy sent afterwards'); return json({ data: { copied: to.length }, error: null });
        }
        if (b.reminder) {
          const to = (await env.cohort.prepare('SELECT email FROM class_reminders WHERE session_date = ? ORDER BY sent_at').bind(b.reminder).all()).results.map((r) => r.email);
          const inv = to.length ? await classInvite(env, b.reminder, to[0], { reminder: true }) : null;
          if (!inv) return fail('Nothing sent that day.', 'not_found', 404);
          await sendGroupCopy(env, { subject: `Today at ${inv.s.time_label || ''}: ${inv.s.title}`, html: inv.html, text: inv.text }, to, 'class reminder, copy sent afterwards; calendar invite left off');
          return json({ data: { copied: to.length }, error: null });
        }
        return fail('Which send?', 'bad_request', 400);
      }
      if (url.pathname === '/api/recordings' && req.method === 'GET') return await recordingsList(req, env);
      if (url.pathname === '/api/recordings/buy' && req.method === 'GET') return await buyRecordings(req, env, url);
      { const m = url.pathname.match(/^\/api\/recordings\/([a-z0-9-]+)\/video$/); if (m && req.method === 'GET') return await recordingVideo(req, env, m[1]); }
      if (url.pathname === '/api/me/logout' && req.method === 'POST') return await studentLogout(req, env);
      if (url.pathname === '/api/auth/google/callback' && req.method === 'GET') return await googleBack(req, url, env);
      if (url.pathname === '/api/auth/session' && req.method === 'GET') {
        const email = await adminEmail(req, env);
        return json({ data: { session: email ? { user: { email } } : null }, error: null });
      }
      if (url.pathname === '/api/auth/logout' && req.method === 'POST') return await logout(req, env);
      if (url.pathname === '/api/pay/info' && req.method === 'GET') return await payInfo(req, env);
      if (url.pathname === '/api/pay/confirm' && req.method === 'GET') return await confirmPay(env, url);
      if (url.pathname === '/api/webhooks/bachs' && req.method === 'POST') return await bachsHook(req, env);
      return fail('Not found', 'not_found', 404);
    } catch (e) {
      console.error(e);
      return fail('Something went wrong on our side.', 'internal', 500);
    }
  },
};
