/* The Design Tales publication's paid tier (the user, 2026-12-14: "a subscription package for the publications arm of
   design tales, 2.99 monthly and 19.99 yearly"; 3.99 and 29.99 since 2026-12-24; "all guides behind paywall"; "there is a free tier but no free trial").

   Free tier: every guide's opening chapter, the essays and the newsletter. Paid: every chapter of every guide.
   Cohort students and admins read everything too (the guides were written for the cohort).

   The guides' words live here, on the server (imported from src/guide/*.js, bundled into the Worker), and the page
   asks for them: a reader without access gets the opening chapter and the other chapters' titles only, so the paid
   text never reaches their browser.

   GET  /api/guide/:slug        the guide, whole or as a preview, and whether this reader has access
   POST /api/subscribe          { plan: monthly|yearly, email } → a Bachs subscription checkout_url
   POST /api/reader/link        { email, next } emails a one-time sign-in link to a subscriber (same answer for anyone)
   GET  /api/reader/callback    the link: a reader session cookie, then back to the guide
   GET  /api/reader             who is reading and whether they have access
   POST /api/reader/billing     a Bachs customer-portal link for the signed-in subscriber (cancel, card, invoices)
   POST /api/reader/logout
   Bachs webhooks (customer.subscription.*) call subscriptionEvent() from the main hook. */
import * as designSystems from '../src/guide/design-systems.js';
import * as designingWithAi from '../src/guide/designing-with-ai.js';
import * as figmaToLive from '../src/guide/figma-to-live.js';
import * as automations from '../src/guide/automations.js';
import * as gettingPaid from '../src/guide/getting-paid.js';
import * as aiLiteracy from '../src/guide/ai-literacy.js';
import * as promptEngineering from '../src/guide/prompt-engineering.js';

const GUIDES = {
  'design-systems': designSystems,
  'designing-with-ai': designingWithAi,
  'figma-to-live': figmaToLive,
  automations,
  'getting-paid': gettingPaid,
  'ai-literacy': aiLiteracy,
  'prompt-engineering': promptEngineering,
};
const FREE_CHAPTERS = 1;
const READER_COOKIE = 'dt_reader';
const OPEN = new Set(['active', 'trialing', 'past_due']);   // past_due: Bachs is retrying a renewal; keep reading meanwhile
const WELCOME_LINK_DAYS = 7;

export function makePublication({ SITE, json, fail, sha256, randomToken, now, cookieOf, sendMail, bachs, cohortsOf, studentEmail, SESSION_DAYS, LINK_MINUTES }) {
  const PLANS = (env) => ({ monthly: env.BACHS_PUB_MONTHLY, yearly: env.BACHS_PUB_YEARLY });
  const validEmail = (e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);
  const safeNext = (n) => (/^\/[a-z0-9-]+$/.test(n || '') ? n : '/');

  async function readerEmail(req, env) {
    const id = cookieOf(req, READER_COOKIE);
    if (id) {
      const row = await env.cohort.prepare('SELECT email FROM reader_sessions WHERE id_hash = ? AND expires_at > ?').bind(await sha256(id), now()).first();
      if (row) return row.email;
    }
    return studentEmail(req, env);   // a signed-in student or admin is a reader too
  }
  async function subOf(env, email) {
    return email ? env.cohort.prepare('SELECT * FROM publication_subs WHERE email = ?').bind(email.toLowerCase()).first() : null;
  }
  // who is reading, and why they may read everything (or not)
  async function access(req, env) {
    const email = await readerEmail(req, env);
    if (!email) return { email: null, full: false };
    const who = await cohortsOf(env, email);
    if (who.admin) return { email, full: true, via: 'admin' };
    if (who.cohorts.length) return { email, full: true, via: 'cohort' };
    const sub = await subOf(env, email);
    if (sub && OPEN.has(sub.status)) return { email, full: true, via: 'subscription', plan: sub.plan, renews: sub.current_period_end, cancelling: !!sub.cancel_at_period_end };
    return { email, full: false, lapsed: !!sub };
  }

  async function guide(req, env, slug) {
    const g = GUIDES[slug];
    if (!g) return fail('Not found', 'not_found', 404);
    const a = await access(req, env);
    const base = { GUIDE: g.GUIDE, SHEETS: g.SHEETS || null, SKILL: g.SKILL || null };
    const body = a.full
      ? { ...base, CHAPTERS: g.CHAPTERS, locked: false }
      : { ...base, SHEETS: null, SKILL: null, locked: true,
          CHAPTERS: g.CHAPTERS.map((c, i) => (i < FREE_CHAPTERS ? c : { id: c.id, nav: c.nav, title: c.title, locked: true, blocks: [] })) };
    return json({ data: { ...body, reader: { email: a.email, full: a.full, via: a.via || null, lapsed: !!a.lapsed } }, error: null }, 200, { 'cache-control': 'private, no-store' });
  }

  async function subscribe(req, env) {
    const { plan, email: raw } = await req.json().catch(() => ({}));
    const email = String(raw || '').trim().toLowerCase();
    const product = PLANS(env)[plan];
    if (!product) return fail('Choose monthly or yearly.');
    if (!validEmail(email)) return fail('Enter a valid email address.');
    if (!env.BACHS_API_KEY) return fail('Subscriptions aren’t switched on yet.', 'off', 503);
    const sub = await subOf(env, email);
    if (sub && OPEN.has(sub.status)) return json({ data: { already: true }, error: null });
    const r = await bachs(env, '/v1/checkout-sessions', { method: 'POST', body: JSON.stringify({
      product_cart: [{ product_id: product, quantity: 1 }],
      customer: { email },
      billing_currency: 'USD',
      metadata: { kind: 'publication', email, plan },
      reference: `pub-${plan}-${randomToken().slice(0, 16)}`,
      success_url: `${SITE}/subscribe?done=1`,
      cancel_url: `${SITE}/subscribe`,
    }) });
    if (!r.ok || !r.body?.checkout_url) { console.error('bachs subscribe refused', r.status, r.body?.error_code); return fail('Couldn’t open checkout just now. Try again in a minute.', 'checkout_failed', 502); }
    return json({ data: { url: r.body.checkout_url }, error: null });
  }

  async function mailLink(env, email, next, { welcome = false } = {}) {
    const token = randomToken();
    const ttl = welcome ? WELCOME_LINK_DAYS * 86400 : LINK_MINUTES * 60;
    await env.cohort.prepare('DELETE FROM login_links WHERE expires_at < ?').bind(now()).run();
    await env.cohort.prepare('INSERT INTO login_links (token_hash, email, expires_at, role) VALUES (?, ?, ?, ?)').bind(await sha256(token), email, now() + ttl, 'reader:' + next).run();
    const link = `${SITE}/api/reader/callback?token=${token}`;
    const mail = welcome ? {
      subject: 'You’re subscribed to Design Tales',
      text: `Thanks for subscribing. Every chapter of every Design Tales field guide is open to you now.\n\nOpen this link to sign in on this device:\n${link}\n\nIt works once and lasts ${WELCOME_LINK_DAYS} days. On another device, open any guide and choose "Already subscribed? Sign in".\n\nPaul\nDesign Tales · designtales.dev`,
      html: `<p>Thanks for subscribing. Every chapter of every Design Tales field guide is open to you now.</p><p><a href="${link}">Sign in and start reading</a></p><p style="color:#666">The link works once and lasts ${WELCOME_LINK_DAYS} days. On another device, open any guide and choose “Already subscribed? Sign in”.</p><p>Paul<br>Design Tales · <a href="${SITE}">designtales.dev</a></p>`,
    } : {
      subject: 'Your Design Tales sign-in link',
      text: `Open this link to sign in and read the Design Tales guides:\n\n${link}\n\nIt works once and expires in ${LINK_MINUTES} minutes. If you didn’t ask for it, ignore this email.`,
      html: `<p>Open this link to sign in and read the Design Tales guides:</p><p><a href="${link}">Sign in</a></p><p style="color:#666">It works once and expires in ${LINK_MINUTES} minutes. If you didn’t ask for it, ignore this email.</p>`,
    };
    await sendMail(env, email, mail, { copy: false });
  }

  async function readerLink(req, env) {
    const { email: raw, next } = await req.json().catch(() => ({}));
    const email = String(raw || '').trim().toLowerCase();
    if (!validEmail(email)) return fail('Enter a valid email address.');
    const ok = json({ data: null, error: null });   // the same answer either way, so the form doesn't reveal who subscribes
    const sub = await subOf(env, email);
    const who = await cohortsOf(env, email);
    if (!(sub && OPEN.has(sub.status)) && !who.admin && !who.cohorts.length) return ok;
    try { await mailLink(env, email, safeNext(next)); } catch (e) { console.error('reader link', e); return fail('We couldn’t send the email just now. Try again in a minute.', 'email_failed', 502); }
    return ok;
  }

  async function readerCallback(url, env) {
    const token = url.searchParams.get('token') || '';
    const row = token && (await env.cohort.prepare("DELETE FROM login_links WHERE token_hash = ? AND role LIKE 'reader:%' RETURNING email, expires_at, role").bind(await sha256(token)).first());
    const next = row ? safeNext(row.role.slice('reader:'.length)) : '/';
    if (!row || row.expires_at < now()) return Response.redirect(`${SITE}${next}?signin=expired`, 302);
    const id = randomToken();
    await env.cohort.prepare('DELETE FROM reader_sessions WHERE expires_at < ?').bind(now()).run();
    await env.cohort.prepare('INSERT INTO reader_sessions (id_hash, email, expires_at) VALUES (?, ?, ?)').bind(await sha256(id), row.email, now() + SESSION_DAYS * 86400).run();
    return new Response(null, { status: 302, headers: { location: next, 'set-cookie': `${READER_COOKIE}=${id}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}` } });
  }

  async function readerLogout(req, env) {
    const id = cookieOf(req, READER_COOKIE);
    if (id) await env.cohort.prepare('DELETE FROM reader_sessions WHERE id_hash = ?').bind(await sha256(id)).run();
    return json({ data: null, error: null }, 200, { 'set-cookie': `${READER_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` });
  }

  async function billing(req, env) {
    const email = await readerEmail(req, env);
    const sub = await subOf(env, email);
    if (!sub?.customer_id) return fail('No subscription on this account.', 'not_found', 404);
    const r = await bachs(env, `/v1/customers/${encodeURIComponent(sub.customer_id)}/portal-sessions`, { method: 'POST' });
    if (!r.ok || !r.body?.url) { console.error('bachs portal', r.status, r.body?.error_code); return fail('Couldn’t open billing just now.', 'portal_failed', 502); }
    return json({ data: { url: r.body.url }, error: null });
  }

  // a customer.subscription.* event: save the whole state; welcome a new subscriber with a sign-in link
  async function subscriptionEvent(env, e) {
    const s = e.data?.object || e.data || {};
    const pubProducts = Object.values(PLANS(env)).filter(Boolean);
    if (s.metadata?.kind !== 'publication' && !pubProducts.includes(s.product_id)) return false;
    // a subscription we already hold keeps the address it is saved under: after a change of email (worker/account.js)
    // Bachs still sends the address the person paid with, and following that would bring the old address back
    const held = s.subscription_id ? await env.cohort.prepare('SELECT email FROM publication_subs WHERE subscription_id = ?').bind(s.subscription_id).first() : null;
    const email = String(held?.email || s.metadata?.email || s.customer?.email || '').toLowerCase();
    if (!email) { console.warn('publication sub without an email', s.subscription_id); return true; }
    const saved = await subOf(env, email);
    const at = e.created_at || new Date().toISOString();
    if (saved?.event_at && Date.parse(saved.event_at) > Date.parse(at) && saved.subscription_id === s.subscription_id) return true;   // an older event, late
    const plan = s.metadata?.plan || (s.product_id === env.BACHS_PUB_YEARLY ? 'yearly' : 'monthly');
    const stamp = new Date().toISOString();
    await env.cohort.prepare(`INSERT INTO publication_subs (email, customer_id, subscription_id, product_id, plan, status, current_period_end, cancel_at_period_end, event_at, created_at, updated_at)
      VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?10)
      ON CONFLICT(email) DO UPDATE SET customer_id = ?2, subscription_id = ?3, product_id = ?4, plan = ?5, status = ?6, current_period_end = ?7, cancel_at_period_end = ?8, event_at = ?9, updated_at = ?10`)
      .bind(email, s.customer?.customer_id || s.customer_id || saved?.customer_id || null, s.subscription_id || null, s.product_id || null, plan, s.status || 'active', s.current_period_end || null, s.cancel_at_period_end ? 1 : 0, at, stamp).run();
    const newcomer = (e.type || e.event) === 'customer.subscription.created' && !(saved && OPEN.has(saved.status));
    if (newcomer && OPEN.has(s.status || 'active')) await mailLink(env, email, '/', { welcome: true }).catch((err) => console.error('welcome reader', err));
    return true;
  }

  async function handle(req, env, url) {
    const p = url.pathname;
    const g = /^\/api\/guide\/([a-z0-9-]+)$/.exec(p);
    if (g && req.method === 'GET') return guide(req, env, g[1]);
    if (p === '/api/subscribe' && req.method === 'POST') return subscribe(req, env);
    if (p === '/api/reader/link' && req.method === 'POST') return readerLink(req, env);
    if (p === '/api/reader/callback' && req.method === 'GET') return readerCallback(url, env);
    if (p === '/api/reader' && req.method === 'GET') { const a = await access(req, env); return json({ data: a, error: null }, 200, { 'cache-control': 'private, no-store' }); }
    if (p === '/api/reader/billing' && req.method === 'POST') return billing(req, env);
    if (p === '/api/reader/logout' && req.method === 'POST') return readerLogout(req, env);
    return null;
  }
  return { handle, subscriptionEvent };
}
