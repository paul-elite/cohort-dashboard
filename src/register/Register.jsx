import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '../supabase.js';
import { HERO, ESSAY, WHY, LEARN, BIO, INCLUDED, QUOTES, FAQ } from './copy.js';
import './register.css';

/* The cohort's front page (cohort.paulelite.com, also /register), made to look just like aiforui.dev (the user,
   2026-11-27), from that page's own measurements: Inter on #fdfdfc, one 700px column, a 48px headline at weight
   575, 18px paragraphs in #404040, 26px section titles, a white 52px email field with a blue gradient button,
   hairline-framed quotes, 12px cards with a 1px ring, a #f7f7f7 final card with 40px corners, 56px question rows.
   The words live in ./copy.js. The form writes to cohort_registrations through the site's Worker. */

const LEVELS = ['Just starting out', 'Self-taught, still learning', 'Junior designer', 'Mid-level designer', 'Senior designer', 'Switching careers into design'];
const HEARD = ['X (Twitter)', 'LinkedIn', 'Instagram', 'A friend', 'A past cohort member', 'Somewhere else'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const rich = (s) => s.split(/(\*\*[^*]+\*\*)/).map((p, i) => (p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p));
const dayOf = (k) => new Date(k + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const still = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* The falling letters over the hero (aiforui.dev draws falling code on a 1200 × 400 canvas in #5eb1ef). Columns of
   letters drop at their own speeds; each column's head is brightest and its trail fades; letters change as they
   fall. About 24 frames a second, and only while it's on screen; a still frame with reduced motion. */
function Rain() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv.getContext('2d');
    const W = 1200, H = 400, CW = 14, CH = 18;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    const set = 'AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz0123456789&@?!';
    const pick = () => set[(Math.random() * set.length) | 0];
    const cols = Math.floor(W / CW), rows = Math.ceil(H / CH);
    const grid = Array.from({ length: cols }, () => Array.from({ length: rows }, pick));
    const drops = Array.from({ length: cols }, () => ({ y: Math.random() * rows * 2, v: 0.1 + Math.random() * 0.25, len: 12 + Math.random() * 24 }));
    ctx.font = '500 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (let c = 0; c < cols; c++) {
        const d = drops[c];
        for (let r = 0; r < rows; r++) {
          const behind = d.y - r; // how far behind the head this letter is
          if (behind < 0 || behind > d.len) continue;
          const a = behind < 1 ? 0.95 : 0.12 + 0.5 * (1 - behind / d.len);
          ctx.fillStyle = `rgba(94, 177, 239, ${a.toFixed(3)})`;
          ctx.fillText(grid[c][r], c * CW + CW / 2, r * CH + 13);
        }
      }
    };
    const step = () => {
      for (let c = 0; c < cols; c++) {
        const d = drops[c];
        d.y += d.v;
        if (d.y - d.len > rows) { d.y = -Math.random() * 6; d.v = 0.1 + Math.random() * 0.25; d.len = 12 + Math.random() * 24; }
        if (Math.random() < 0.04) grid[c][(Math.random() * rows) | 0] = pick();
      }
    };
    if (still()) { drops.forEach((d) => { d.y = Math.random() * rows; }); draw(); return undefined; }
    let raf = 0, last = 0, on = true;
    const loop = (t) => {
      raf = requestAnimationFrame(loop);
      if (!on || t - last < 42) return;
      last = t; step(); draw();
    };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; });
    io.observe(cv);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);
  return <canvas ref={ref} className="lp-rain" width="1200" height="400" aria-hidden="true" />;
}

function Field({ id, label, hint, error, children }) {
  return (
    <div className={'rg-field' + (error ? ' has-error' : '')}>
      <label htmlFor={id} className="rg-label">{label}{hint && <span className="rg-hint">{hint}</span>}</label>
      {children}
      {error && <p className="rg-error" id={id + '-err'}>{error}</p>}
    </div>
  );
}

/* The two live demos under the bio, as aiforui shows Sonner and Vaul: pieces of the cohort space to play with */
function Demo({ kind }) {
  const [on, setOn] = useState(false);
  const [text, setText] = useState('');
  if (kind === 'type') {
    return (
      <div className="lp-demo-stage">
        <button type="button" className="lp-demo-btn" aria-pressed={on} onClick={() => setOn((o) => !o)}>{on ? 'Hide the lines' : 'Show the lines'}</button>
        <div className={'lp-anatomy' + (on ? ' on' : '')} aria-hidden="true">
          <span className="lp-anatomy-glyphs">Hxgy</span>
          <i className="l-cap" /><i className="l-x" /><i className="l-base" /><i className="l-desc" />
          <b className="t-cap">Cap height</b><b className="t-x">x-height</b><b className="t-base">Baseline</b><b className="t-desc">Descender</b>
        </div>
      </div>
    );
  }
  return (
    <div className="lp-demo-stage">
      <label className={'lp-demo-input' + (text ? ' filled' : '')}>
        <span>Your name</span>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type to try it" />
      </label>
    </div>
  );
}

function Art({ kind }) {
  if (kind === 'live') return <div className="lp-art lp-art--live"><span className="lp-live-dot" /> Live now<span className="lp-live-btn">Join Meet</span></div>;
  if (kind === 'space') return <div className="lp-art lp-art--space">{['Overview', 'Calendar', 'Resources', 'To-dos', 'Tools'].map((t, i) => <span key={t} className={i === 1 ? 'on' : ''}>{t}</span>)}</div>;
  if (kind === 'files') return <div className="lp-art lp-art--files">{[['Session 1 recording', 'Video'], ['Display font', 'Font'], ['Kit', 'ZIP archive']].map(([n, k]) => <span key={n}><b>{n}</b>{k}</span>)}</div>;
  return <div className="lp-art lp-art--practice"><span className="lp-glyph">Ag</span><span className="lp-input">Email<i /></span></div>;
}

function Quote({ q }) {
  return (
    <figure className="lp-quote" data-in>
      <blockquote>“{rich(q.text)}”</blockquote>
      <figcaption><b>{q.name}</b><span>{q.role}</span></figcaption>
    </figure>
  );
}

function Faq() {
  const [open, setOpen] = useState(null);
  return FAQ.map((g) => (
    <section key={g.group} className="lp-faq" aria-label={g.group}>
      <h3>{g.group}</h3>
      {g.items.map((it) => {
        const k = g.group + it.q;
        const isOpen = open === k;
        return (
          <div key={k} className={'lp-faq-row' + (isOpen ? ' open' : '')}>
            <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : k)}>
              {it.q}
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <div className="lp-faq-a"><div><p>{it.a}</p></div></div>
          </div>
        );
      })}
    </section>
  ));
}

export default function Register() {
  const [cohort, setCohort] = useState({ name: 'DesignTales', number: null });
  const [sessions, setSessions] = useState([]);
  const [v, setV] = useState({ full_name: '', email: '', whatsapp: '', location: '', level: '', link: '', goals: '', heard_from: '', company: '' });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle · sending · done · failed
  const [failure, setFailure] = useState('');
  const [quick, setQuick] = useState('');
  const join = useRef(null);

  useEffect(() => {
    supabase.from('settings').select('cohort_name, cohort_number').eq('id', 1).maybeSingle()
      .then(({ data }) => { if (data) setCohort({ name: data.cohort_name || 'DesignTales', number: data.cohort_number || null }); });
    supabase.from('sessions').select('date, title, tags').eq('published', true).order('date')
      .then(({ data }) => { if (Array.isArray(data)) setSessions(data); });
  }, []);
  useEffect(() => { document.title = `${cohort.name}${cohort.number ? ' · Cohort #' + cohort.number : ''}`; }, [cohort]);
  useEffect(() => {
    const els = document.querySelectorAll('.lp [data-in]');
    if (!('IntersectionObserver' in window) || still()) { els.forEach((e) => e.classList.add('in')); return undefined; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [sessions.length, state]);

  const set = (k) => (e) => { setV((o) => ({ ...o, [k]: e.target.value })); if (errors[k]) setErrors((o) => ({ ...o, [k]: '' })); };
  const toForm = (focus = 'rg-full_name') => {
    join.current?.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => document.getElementById(focus)?.focus({ preventScroll: true }), 550);
  };
  const start = (e) => { e.preventDefault(); if (quick.trim()) setV((o) => ({ ...o, email: quick.trim() })); toForm('rg-full_name'); };

  const check = () => {
    const e = {};
    if (v.full_name.trim().length < 2) e.full_name = 'Tell us your name.';
    if (!EMAIL.test(v.email.trim())) e.email = 'Enter an email address we can reach you on.';
    if (v.whatsapp.replace(/[^\d]/g, '').length < 7) e.whatsapp = 'Enter a WhatsApp number, with the country code.';
    if (!v.level) e.level = 'Pick the one closest to you.';
    if (v.link.trim() && !/^(https?:\/\/)?[^\s.]+\.[^\s]+$/i.test(v.link.trim())) e.link = 'That doesn’t look like a link.';
    return e;
  };
  const submit = async (ev) => {
    ev.preventDefault();
    if (v.company) { setState('done'); return; } // the hidden field only bots fill in
    const e = check();
    setErrors(e);
    if (Object.values(e).some(Boolean)) { const first = Object.keys(e).find((k) => e[k]); document.getElementById('rg-' + first)?.focus(); return; }
    setState('sending'); setFailure('');
    const row = {
      cohort_number: cohort.number, full_name: v.full_name.trim(), email: v.email.trim().toLowerCase(), whatsapp: v.whatsapp.trim(),
      location: v.location.trim() || null, level: v.level, link: v.link.trim() || null, goals: v.goals.trim() || null, heard_from: v.heard_from || null,
    };
    const { error } = await supabase.from('cohort_registrations').insert(row);
    if (!error) { setState('done'); return; }
    setState('failed');
    setFailure(error.code === '23505' ? 'This email is already registered for this cohort. We’ll be in touch.' : 'We couldn’t save your registration just now. Check your connection and try again.');
  };

  const which = cohort.number ? `Cohort #${cohort.number}` : 'the next cohort';

  return (
    <div className="lp">
      <nav className="lp-nav" aria-label="Site">
        <a href="/dashboard" className="lp-nav-link">Cohort space</a>
        <button type="button" className="lp-btn" onClick={() => toForm()}>Register</button>
      </nav>

      <header className="lp-hero">
        <Rain />
        <h1>{HERO.title.map((l) => <span key={l}>{l}</span>)}</h1>
        <p className="lp-lead">{HERO.lead}</p>
        <p className="lp-by"><span className="lp-orb" aria-hidden="true" /><span>Taught by <a href={BIO.link.href} target="_blank" rel="noreferrer">Paul Elite</a></span></p>
      </header>

      <main className="lp-col">
        <section className="lp-enrol" data-in>
          <h3>Registration for {which} is open</h3>
          <p>Live sessions, a small group and a home for everything we cover. Start with your email and <strong>save your seat</strong> in under two minutes.</p>
          <form className="lp-field" onSubmit={start}>
            <label htmlFor="lp-quick" className="sr-only">Email</label>
            <input id="lp-quick" type="email" autoComplete="email" placeholder="Email" value={quick} onChange={(e) => setQuick(e.target.value)} />
            <button type="submit" className="lp-btn lp-btn--lg">Save my seat</button>
          </form>
        </section>

        <section className="lp-prose lp-essay" data-in>{ESSAY.map((p) => <p key={p}>{rich(p)}</p>)}</section>

        <section className="lp-prose" data-in>
          <h2>{WHY.title}</h2>
          {WHY.body.map((p) => <p key={p}>{rich(p)}</p>)}
        </section>

        {QUOTES[0] && <Quote q={QUOTES[0]} />}

        <section className="lp-prose" data-in>
          <h2>What you’ll learn</h2>
          <p>{LEARN.intro}</p>
          <ul className="lp-list">{LEARN.items.map((t) => <li key={t}>{rich(t)}</li>)}</ul>
          <p>{rich(LEARN.outro)}</p>
          {sessions.length > 0 && (
            <ol className="lp-sessions">
              {sessions.map((s) => (
                <li key={s.date}>
                  <span className="lp-date">{dayOf(s.date)}</span>
                  <span className="lp-stitle">{s.title}</span>
                  {(s.tags || []).filter((t) => t.label).slice(0, 3).map((t) => <span key={t.label} className="lp-tag" style={{ background: t.color, color: t.ink }}>{t.label}</span>)}
                </li>
              ))}
            </ol>
          )}
        </section>

        {QUOTES.length > 1 && (
          <section className="lp-wall" data-in>
            <h2 className="lp-wall-title">What people said</h2>
            <div className="lp-wall-grid">
              {QUOTES.slice(1).map((q) => (
                <article key={q.name} className="lp-card-quote">
                  <p>{rich(q.text)}</p>
                  <footer><b>{q.name}</b><span>{q.role}</span></footer>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="lp-prose" data-in>
          <h2>{BIO.title}</h2>
          {BIO.body.map((p) => <p key={p}>{rich(p)}</p>)}
          <div className="lp-demos">
            {BIO.demos.map((d) => (
              <figure key={d.kind} className="lp-demo">
                <Demo kind={d.kind} />
                <figcaption><strong>{d.caption}</strong>, {d.note}</figcaption>
              </figure>
            ))}
          </div>
          <p>More of my work lives at <a href={BIO.link.href} target="_blank" rel="noreferrer">{BIO.link.label}</a>.</p>
        </section>

        <section className="lp-prose" data-in>
          <h2>What’s included</h2>
          <p>Alongside the live sessions, everything you need to keep going between them.</p>
          <ul className="lp-cards">
            {INCLUDED.map((c) => (
              <li key={c.title}>
                <p><strong>{c.title}</strong>, {c.body.charAt(0).toLowerCase() + c.body.slice(1)}</p>
                <Art kind={c.art} />
              </li>
            ))}
          </ul>
        </section>
      </main>

      <section ref={join} id="join" className="lp-join" aria-labelledby="join-h">
        <div className="lp-shell" data-in>
          <div className="lp-shell-card">
            <img className="lp-shell-mark" src="/favicon.svg" alt="" width="64" height="64" />
            {state === 'done' ? (
              <div role="status">
                <span className="rg-tick" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
                <h2 id="join-h">You’re registered</h2>
                <p>Thanks, {v.full_name.trim().split(/\s+/)[0] || 'friend'}. Your spot on {cohort.name} {which} is in. We’ll reach you on {v.email.trim()} and WhatsApp with what happens next.</p>
              </div>
            ) : (
              <>
                <h2 id="join-h">Join {cohort.name} {which}.</h2>
                <p>A few details so we can save your seat and send you everything you need before the <strong>first session</strong>.</p>
              </>
            )}
          </div>
          {state !== 'done' && (
            <form className="lp-form" onSubmit={submit} noValidate>
              <p className="lp-form-title">Registration is open for {which}</p>
              <Field id="rg-full_name" label="Full name" error={errors.full_name}>
                <input id="rg-full_name" className="rg-input" autoComplete="name" value={v.full_name} onChange={set('full_name')} aria-invalid={!!errors.full_name} aria-describedby={errors.full_name ? 'rg-full_name-err' : undefined} />
              </Field>
              <div className="rg-row">
                <Field id="rg-email" label="Email" error={errors.email}>
                  <input id="rg-email" className="rg-input" type="email" autoComplete="email" inputMode="email" value={v.email} onChange={set('email')} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'rg-email-err' : undefined} />
                </Field>
                <Field id="rg-whatsapp" label="WhatsApp number" error={errors.whatsapp}>
                  <input id="rg-whatsapp" className="rg-input" type="tel" autoComplete="tel" inputMode="tel" placeholder="+234 …" value={v.whatsapp} onChange={set('whatsapp')} aria-invalid={!!errors.whatsapp} aria-describedby={errors.whatsapp ? 'rg-whatsapp-err' : undefined} />
                </Field>
              </div>
              <Field id="rg-location" label="Where are you based?" hint="Optional">
                <input id="rg-location" className="rg-input" autoComplete="address-level2" placeholder="City, country" value={v.location} onChange={set('location')} />
              </Field>
              <Field id="rg-level" label="Where are you in design?" error={errors.level}>
                <div className="rg-select">
                  <select id="rg-level" className="rg-input" value={v.level} onChange={set('level')} aria-invalid={!!errors.level} aria-describedby={errors.level ? 'rg-level-err' : undefined}>
                    <option value="" disabled>Choose one</option>
                    {LEVELS.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </div>
              </Field>
              <Field id="rg-link" label="Portfolio, Behance or X link" hint="Optional" error={errors.link}>
                <input id="rg-link" className="rg-input" type="url" inputMode="url" placeholder="https://" value={v.link} onChange={set('link')} aria-invalid={!!errors.link} aria-describedby={errors.link ? 'rg-link-err' : undefined} />
              </Field>
              <Field id="rg-goals" label="What do you want to get out of the cohort?" hint="Optional">
                <textarea id="rg-goals" className="rg-input rg-area" rows={4} maxLength={2000} value={v.goals} onChange={set('goals')} />
              </Field>
              <Field id="rg-heard_from" label="How did you hear about it?" hint="Optional">
                <div className="rg-select">
                  <select id="rg-heard_from" className="rg-input" value={v.heard_from} onChange={set('heard_from')}>
                    <option value="">Choose one</option>
                    {HEARD.map((h) => <option key={h}>{h}</option>)}
                  </select>
                </div>
              </Field>
              <div className="rg-trap" aria-hidden="true"><label>Company<input tabIndex={-1} autoComplete="off" value={v.company} onChange={set('company')} /></label></div>
              {state === 'failed' && <p className="rg-failure" role="alert">{failure}</p>}
              <button type="submit" className="lp-btn lp-btn--lg lp-submit" disabled={state === 'sending'}>{state === 'sending' ? 'Saving your seat…' : 'Register'}</button>
            </form>
          )}
        </div>
      </section>

      <div className="lp-col lp-faqs"><Faq /></div>

      <footer className="lp-foot">
        <span>cohort<em>.paulelite.com</em></span>
        <a href="/admin">Sign in</a>
      </footer>
    </div>
  );
}
