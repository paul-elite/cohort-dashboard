/* The cohort site's Worker (2026-11-27). It serves the built site (./dist) and, under /api, the data the
   site and its admin page used to get from Supabase, now kept in Cloudflare D1 (binding `cohort`).

   /api/db             one query at a time, in the shape src/supabase.js sends (table, op, filters, order…).
                       What a caller may do is decided here, per table:
                         · anyone: read the settings and starter to-dos, and the published sessions,
                           resources and tools; add a registration (checked as the old table's rules did)
                         · a signed-in admin: everything else
   /api/auth/link      emails a one-time sign-in link, only to addresses on the admins list
   /api/auth/callback  the link: swaps it for a session cookie and goes to /admin
   /api/auth/session   who is signed in
   /api/auth/logout    signs out

   Email goes out through Cloudflare Email Sending (binding `EMAIL`, from mail.paulelite.com). */

const SITE = 'https://cohort.paulelite.com';
const FROM = { name: 'DesignTales', email: 'signin@mail.paulelite.com' };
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
  cohort_registrations: { key: 'id', cols: ['id', 'created_at', 'cohort_number', 'full_name', 'email', 'whatsapp', 'location', 'level', 'link', 'goals', 'heard_from'], insert: 'public' },
  admins: { key: 'email', cols: ['email', 'created_at'] },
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
        }
        if (q.table === 'admins') v.email = String(v.email || '').trim().toLowerCase();
        if (t.key === 'id') v.id = crypto.randomUUID();
        const keys = Object.keys(v);
        await env.cohort.prepare(`INSERT INTO ${q.table} (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`).bind(...keys.map((k) => v[k])).run();
        out.push({ [t.key]: v[t.key] });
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

/* ---- sign-in ---- */
async function sendLink(req, env) {
  const { email: raw } = await req.json().catch(() => ({}));
  const email = String(raw || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('Enter a valid email address.');
  const ok = json({ data: null, error: null });
  const listed = await env.cohort.prepare('SELECT email FROM admins WHERE lower(email) = ?').bind(email).first();
  // the same answer either way, so the form doesn't reveal who is an admin
  if (!listed) return ok;
  if (!env.EMAIL) return fail('Email sign-in isn’t switched on yet.', 'email_off', 503);
  const token = randomToken();
  await env.cohort.prepare('DELETE FROM login_links WHERE expires_at < ?').bind(now()).run();
  await env.cohort.prepare('INSERT INTO login_links (token_hash, email, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), email, now() + LINK_MINUTES * 60).run();
  const link = `${SITE}/api/auth/callback?token=${token}`;
  try {
    await env.EMAIL.send({
      from: FROM,
      to: email,
      subject: 'Your sign-in link for the cohort admin',
      text: `Open this link to sign in to the DesignTales cohort admin:\n\n${link}\n\nIt works once and expires in ${LINK_MINUTES} minutes. If you didn’t ask for it, ignore this email.`,
      html: `<p>Open this link to sign in to the DesignTales cohort admin:</p><p><a href="${link}">Sign in</a></p><p style="color:#666">It works once and expires in ${LINK_MINUTES} minutes. If you didn’t ask for it, ignore this email.</p>`,
    });
  } catch (e) {
    console.error('email', e);
    return fail('We couldn’t send the email just now. Try again in a minute.', 'email_failed', 502);
  }
  return ok;
}

async function callback(url, env) {
  const token = url.searchParams.get('token') || '';
  const row = token && (await env.cohort.prepare('DELETE FROM login_links WHERE token_hash = ? RETURNING email, expires_at').bind(await sha256(token)).first());
  if (!row || row.expires_at < now()) return Response.redirect(`${SITE}/admin?signin=expired`, 302);
  const id = randomToken();
  await env.cohort.prepare('DELETE FROM admin_sessions WHERE expires_at < ?').bind(now()).run();
  await env.cohort.prepare('INSERT INTO admin_sessions (id_hash, email, expires_at) VALUES (?, ?, ?)').bind(await sha256(id), row.email, now() + SESSION_DAYS * 86400).run();
  return new Response(null, {
    status: 302,
    headers: { location: '/admin', 'set-cookie': `${COOKIE}=${id}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}` },
  });
}

async function logout(req, env) {
  const id = cookieOf(req, COOKIE);
  if (id) await env.cohort.prepare('DELETE FROM admin_sessions WHERE id_hash = ?').bind(await sha256(id)).run();
  return json({ data: null, error: null }, 200, { 'set-cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    // writes only as JSON from this site: a form on another site can't send that without asking first
    if (req.method === 'POST' && !(req.headers.get('content-type') || '').includes('application/json')) return fail('Bad request', 'error', 415);
    try {
      if (url.pathname === '/api/db' && req.method === 'POST') return await db(req, env);
      if (url.pathname === '/api/auth/link' && req.method === 'POST') return await sendLink(req, env);
      if (url.pathname === '/api/auth/callback' && req.method === 'GET') return await callback(url, env);
      if (url.pathname === '/api/auth/session' && req.method === 'GET') {
        const email = await adminEmail(req, env);
        return json({ data: { session: email ? { user: { email } } : null }, error: null });
      }
      if (url.pathname === '/api/auth/logout' && req.method === 'POST') return await logout(req, env);
      return fail('Not found', 'not_found', 404);
    } catch (e) {
      console.error(e);
      return fail('Something went wrong on our side.', 'internal', 500);
    }
  },
};
