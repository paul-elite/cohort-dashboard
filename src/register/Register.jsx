import React, { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../supabase.js';
import { HERO, ESSAY, WHY, BIO, INCLUDED, QUOTES, FAQ } from './copy.js';
import './register.css';

/* The cohort's public page (cohort.paulelite.com/register), laid out after aiforui.dev (2026-11-27): one quiet
   column on a near-white page. The headline and who teaches it; a card to start registering; a short essay;
   what the sessions cover (the published sessions, from the site's data); who's teaching; what's included;
   the registration form in its own card; questions; a footer. The words live in ./copy.js.
   The form writes to cohort_registrations through the site's Worker, as before. */

const LEVELS = ['Just starting out', 'Self-taught, still learning', 'Junior designer', 'Mid-level designer', 'Senior designer', 'Switching careers into design'];
const HEARD = ['X (Twitter)', 'LinkedIn', 'Instagram', 'A friend', 'A past cohort member', 'Somewhere else'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// **bold** in the copy
const rich = (s) => s.split(/(\*\*[^*]+\*\*)/).map((p, i) => (p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p));
const dayOf = (k) => new Date(k + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

/* The hero's ground: faint columns of letters drifting down, after aiforui.dev's falling code, in the
   cohort's blue. Letters, not code: it's a design cohort. Fixed per load (no randomness on re-render). */
function Rain() {
  const cols = useMemo(() => {
    let seed = 7;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const set = 'AaBbCcDdEeFfGgHhKkMmNnRrSsTtgaQ&@?!0123456789';
    return Array.from({ length: 34 }, (_, i) => ({
      left: (i / 34) * 100 + r() * 1.5,
      dur: 18 + r() * 22,
      delay: -r() * 30,
      o: 0.25 + r() * 0.6,
      text: Array.from({ length: 16 }, () => set[Math.floor(r() * set.length)]).join('\n'),
    }));
  }, []);
  return (
    <div className="lp-rain" aria-hidden="true">
      {cols.map((c, i) => (
        <span key={i} style={{ left: c.left + '%', animationDuration: c.dur + 's', animationDelay: c.delay + 's', opacity: c.o }}>
          {c.text}
        </span>
      ))}
    </div>
  );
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

function Art({ kind }) {
  if (kind === 'live') return <div className="lp-art lp-art--live"><span className="lp-live-dot" /> Live now<span className="lp-live-btn">Join Meet</span></div>;
  if (kind === 'space') return <div className="lp-art lp-art--space">{['Overview', 'Calendar', 'Resources', 'To-dos', 'Tools'].map((t, i) => <span key={t} className={i === 1 ? 'on' : ''}>{t}</span>)}</div>;
  if (kind === 'files') return <div className="lp-art lp-art--files">{[['Session 1 recording', 'Video'], ['Display font', 'Font'], ['Kit', 'ZIP archive']].map(([n, k]) => <span key={n}><b>{n}</b>{k}</span>)}</div>;
  return <div className="lp-art lp-art--practice"><span className="lp-glyph">Ag</span><span className="lp-input">Email<i /></span></div>;
}

function Faq() {
  return FAQ.map((g) => (
    <section key={g.group} className="lp-faq" aria-label={g.group}>
      <h3>{g.group}</h3>
      {g.items.map((it) => (
        <details key={it.q}>
          <summary>{it.q}<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></summary>
          <div><p>{it.a}</p></div>
        </details>
      ))}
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
  useEffect(() => {
    document.title = `Register · ${cohort.name}${cohort.number ? ' #' + cohort.number : ''}`;
  }, [cohort]);
  // reveal sections as they come into view
  useEffect(() => {
    const els = document.querySelectorAll('.lp [data-in]');
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach((e) => e.classList.add('in')); return undefined; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [sessions.length]);

  const set = (k) => (e) => { setV((o) => ({ ...o, [k]: e.target.value })); if (errors[k]) setErrors((o) => ({ ...o, [k]: '' })); };
  const toForm = (focus = 'rg-full_name') => {
    join.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => document.getElementById(focus)?.focus({ preventScroll: true }), 500);
  };
  // the first card's email carries into the form below
  const start = (e) => {
    e.preventDefault();
    if (quick.trim()) setV((o) => ({ ...o, email: quick.trim() }));
    toForm('rg-full_name');
  };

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
      cohort_number: cohort.number,
      full_name: v.full_name.trim(),
      email: v.email.trim().toLowerCase(),
      whatsapp: v.whatsapp.trim(),
      location: v.location.trim() || null,
      level: v.level,
      link: v.link.trim() || null,
      goals: v.goals.trim() || null,
      heard_from: v.heard_from || null,
    };
    const { error } = await supabase.from('cohort_registrations').insert(row);
    if (!error) { setState('done'); return; }
    setState('failed');
    setFailure(error.code === '23505' ? 'This email is already registered for this cohort. We’ll be in touch.' : 'We couldn’t save your registration just now. Check your connection and try again.');
  };

  const which = cohort.number ? `Cohort #${cohort.number}` : 'the next cohort';
  const Quote = ({ q }) => (
    <figure className="lp-quote" data-in>
      <blockquote>“{rich(q.text)}”</blockquote>
      <figcaption><b>{q.name}</b>{q.role}</figcaption>
    </figure>
  );

  return (
    <div className="lp">
      <header className="lp-top">
        <a href="/register" className="lp-brand">{cohort.name}</a>
        <button type="button" className="lp-btn lp-btn--blue" onClick={() => toForm()}>Register</button>
      </header>

      <section className="lp-hero">
        <Rain />
        <h1>{HERO.title.map((l) => <span key={l}>{l}</span>)}</h1>
        <p className="lp-lead">{HERO.lead}</p>
        <p className="lp-by"><span className="lp-orb" aria-hidden="true" />Taught by <a href={BIO.link.href} target="_blank" rel="noreferrer">Paul Elite</a></p>
      </section>

      <main className="lp-col">
        <section className="lp-enrol" data-in>
          <h2>Registration for {which} is open</h2>
          <p>Live sessions, a small group and a home for everything we cover. Start with your email and <strong>save your seat</strong> in under two minutes.</p>
          <form className="lp-inline" onSubmit={start}>
            <label htmlFor="lp-quick" className="sr-only">Email</label>
            <input id="lp-quick" type="email" autoComplete="email" placeholder="Email" value={quick} onChange={(e) => setQuick(e.target.value)} />
            <button type="submit" className="lp-btn lp-btn--blue">Save my seat</button>
          </form>
        </section>

        <section className="lp-prose" data-in>
          {ESSAY.map((p) => <p key={p}>{rich(p)}</p>)}
        </section>

        <section className="lp-prose" data-in>
          <h2>{WHY.title}</h2>
          {WHY.body.map((p) => <p key={p}>{rich(p)}</p>)}
        </section>

        {QUOTES[0] && <Quote q={QUOTES[0]} />}

        {sessions.length > 0 && (
          <section className="lp-prose" data-in>
            <h2>What we’ll cover</h2>
            <p>The sessions, in order. Each one comes with its notes in the cohort space.</p>
            <ol className="lp-sessions">
              {sessions.map((s) => (
                <li key={s.date}>
                  <span className="lp-date">{dayOf(s.date)}</span>
                  <span className="lp-stitle">{s.title}</span>
                  {(s.tags || []).filter((t) => t.label).slice(0, 3).map((t) => <span key={t.label} className="lp-tag" style={{ background: t.color, color: t.ink }}>{t.label}</span>)}
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="lp-prose" data-in>
          <h2>{BIO.title}</h2>
          {BIO.body.map((p) => <p key={p}>{rich(p)}</p>)}
          <p>More of my work lives at <a href={BIO.link.href} target="_blank" rel="noreferrer">{BIO.link.label}</a>.</p>
        </section>

        {QUOTES[1] && <Quote q={QUOTES[1]} />}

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

        {QUOTES.slice(2).map((q) => <Quote key={q.name} q={q} />)}
      </main>

      <section ref={join} id="join" className="lp-join" aria-labelledby="join-h">
        <div className="lp-join-card" data-in>
          {/* the site's own mark, standing over the card as aiforui's icon does */}
          <img className="lp-join-mark" src="/favicon.svg" alt="" width="72" height="72" />
          {state === 'done' ? (
            <div className="lp-join-head" role="status">
              <span className="rg-tick" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
              <h2 id="join-h">You’re registered</h2>
              <p>Thanks, {v.full_name.trim().split(/\s+/)[0] || 'friend'}. Your spot on {cohort.name} {which} is in. We’ll reach you on {v.email.trim()} and WhatsApp with what happens next.</p>
            </div>
          ) : (
            <>
              <div className="lp-join-head">
                <h2 id="join-h">Join {cohort.name} {which}</h2>
                <p>A few details so we can save your seat and send you everything you need before the <strong>first session</strong>.</p>
              </div>
              <form className="lp-form" onSubmit={submit} noValidate>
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
                {/* for bots only: people never see or fill this */}
                <div className="rg-trap" aria-hidden="true"><label>Company<input tabIndex={-1} autoComplete="off" value={v.company} onChange={set('company')} /></label></div>
                {state === 'failed' && <p className="rg-failure" role="alert">{failure}</p>}
                <button type="submit" className="lp-btn lp-btn--blue lp-submit" disabled={state === 'sending'}>{state === 'sending' ? 'Saving your seat…' : 'Register'}</button>
              </form>
            </>
          )}
        </div>
      </section>

      <div className="lp-col"><Faq /></div>

      <footer className="lp-foot">
        <span>cohort<em>.paulelite.com</em></span>
        <a href="/admin">Admin</a>
      </footer>
    </div>
  );
}
