import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '../supabase.js';
import { HERO, ESSAY, WHY, LEARN, BIO, INCLUDED, QUOTES, FAQ } from './copy.js';
import './register.css';

/* The cohort's front page (cohort.paulelite.com, also /register), in the style of gilhuybrecht.com/profile (the
   user, 2026-11-27): a black page, a top row of small columns, numbered section labels, statements set very large
   and tight (67px at 1440, line height 0.9, starting part-way across), and everything else as small indented
   lists. Set in Regesto Grotesk Medium (personal-use licence; before that Hedvig Letters Sans) (the reference uses Lay Grotesk, which needs a licence). No colour: black, white and grey
   only (the accent was Vercel's blue at first).
   The words live in ./copy.js; the form writes to cohort_registrations through the site's Worker.
   (The aiforui.dev-style page before this one is in git: d0767f3.) */

const LEVELS = ['Just starting out', 'Self-taught, still learning', 'Junior designer', 'Mid-level designer', 'Senior designer', 'Switching careers into design'];
const HEARD = ['X (Twitter)', 'LinkedIn', 'Instagram', 'A friend', 'A past cohort member', 'Somewhere else'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const plain = (s) => s.replace(/\*\*/g, '');
const dayOf = (k) => new Date(k + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const still = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function Field({ id, label, hint, error, children }) {
  return (
    <div className={'ct-field' + (error ? ' has-error' : '')}>
      <label htmlFor={id}>{label}{hint && <span>{hint}</span>}</label>
      {children}
      {error && <p className="ct-error" id={id + '-err'}>{error}</p>}
    </div>
  );
}

/* A group in a list column: its name, then its items indented under it */
function Group({ name, items }) {
  return (
    <div className="ct-group">
      <p>{name}</p>
      <ul>{items.map((t) => <li key={t}>{t}</li>)}</ul>
    </div>
  );
}

function Faq() {
  const [open, setOpen] = useState(null);
  return FAQ.flatMap((g) => g.items).map((it) => {
    const isOpen = open === it.q;
    return (
      <div key={it.q} className={'ct-q' + (isOpen ? ' open' : '')}>
        <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : it.q)}>
          <span>{it.q}</span>
          <span className="ct-plus" aria-hidden="true">+</span>
        </button>
        <div className="ct-a"><div><p>{it.a}</p></div></div>
      </div>
    );
  });
}

export default function Register() {
  // starts from what this browser last saw, so "Cohort #1" doesn't pop in a moment after the page draws
  const [cohort, setCohort] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cohort-id')) || { name: 'DesignTales', number: null }; } catch { return { name: 'DesignTales', number: null }; }
  });
  const [sessions, setSessions] = useState([]);
  const [v, setV] = useState({ full_name: '', email: '', whatsapp: '', location: '', level: '', link: '', goals: '', heard_from: '', company: '' });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle · sending · done · failed
  const [failure, setFailure] = useState('');
  const join = useRef(null);

  useEffect(() => {
    supabase.from('settings').select('cohort_name, cohort_number').eq('id', 1).maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        const next = { name: data.cohort_name || 'DesignTales', number: data.cohort_number || null };
        setCohort(next);
        try { localStorage.setItem('cohort-id', JSON.stringify(next)); } catch { /* storage unavailable */ }
      });
    supabase.from('sessions').select('date, title').eq('published', true).order('date')
      .then(({ data }) => { if (Array.isArray(data)) setSessions(data); });
  }, []);
  useEffect(() => { document.title = `${cohort.name}${cohort.number ? ' · Cohort #' + cohort.number : ''}`; }, [cohort]);
  // each block rises in as it arrives
  useEffect(() => {
    const els = document.querySelectorAll('.ct [data-in]');
    if (!('IntersectionObserver' in window) || still()) { els.forEach((e) => e.classList.add('in')); return undefined; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [sessions.length, state]);

  const set = (k) => (e) => { setV((o) => ({ ...o, [k]: e.target.value })); if (errors[k]) setErrors((o) => ({ ...o, [k]: '' })); };
  const toForm = () => {
    join.current?.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => document.getElementById('rg-full_name')?.focus({ preventScroll: true }), 550);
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
      cohort_number: cohort.number, full_name: v.full_name.trim(), email: v.email.trim().toLowerCase(), whatsapp: v.whatsapp.trim(),
      location: v.location.trim() || null, level: v.level, link: v.link.trim() || null, goals: v.goals.trim() || null, heard_from: v.heard_from || null,
    };
    const { error } = await supabase.from('cohort_registrations').insert(row);
    if (!error) { setState('done'); return; }
    setState('failed');
    setFailure(error.code === '23505' ? 'This email is already registered for this cohort. We’ll be in touch.' : 'We couldn’t save your registration just now. Check your connection and try again.');
  };

  const which = cohort.number ? `Cohort #${cohort.number}` : 'the next cohort';
  const included = INCLUDED.map((c) => c.title);
  let n = 0;
  // called while this component renders (not a component of its own), so the numbers count once, in order
  const label = (t) => <p className="ct-label"><span>{++n}. {t}</span></p>;

  return (
    <div className="ct">
      <header className="ct-top">
        <a href="/" className="ct-name">{cohort.name}</a>
        <p className="ct-open"><i aria-hidden="true" />Registration open · {which}</p>
        <Group name="Included" items={included} />
        <Group name="Taught by" items={['Paul Elite', 'Live on Google Meet']} />
        <nav className="ct-nav" aria-label="Site">
          <a href="/dashboard">Cohort space</a>
          <button type="button" className="ct-pill" onClick={toForm}>Register</button>
        </nav>
      </header>

      <main>
        <section className="ct-sec">
          {label('Cohort')}
          <h1 className="ct-big ct-big--lead" data-in>{HERO.title.join(' ')}. {HERO.lead} {ESSAY.map(plain).slice(0, 1).join(' ')}</h1>
        </section>

        <section className="ct-sec ct-sec--in">
          {label('Approach')}
          <p className="ct-big" data-in>{WHY.title}. {WHY.body.map(plain).join(' ')}</p>
        </section>

        <section className="ct-sec ct-cols" data-in>
          {label('Info')}
          <div className="ct-list">
            <Group name="What you’ll learn" items={LEARN.items.map(plain)} />
            <Group name="What’s included" items={INCLUDED.map((c) => `${c.title}: ${c.body.charAt(0).toLowerCase()}${c.body.slice(1)}`)} />
            {sessions.length > 0 && <Group name={`${sessions.length} ${sessions.length === 1 ? 'Session' : 'Sessions'}`} items={sessions.map((s) => `${dayOf(s.date)} · ${s.title}`)} />}
            <Group name="Who it’s for" items={LEVELS} />
            <div className="ct-group">
              <p>{BIO.title}</p>
              <ul>
                {BIO.body.map((t) => <li key={t}>{plain(t)}</li>)}
                <li><a href={BIO.link.href} target="_blank" rel="noreferrer">{BIO.link.label} ↗</a></li>
              </ul>
            </div>
          </div>
        </section>

        {QUOTES.length > 0 && (
          <section className="ct-sec ct-sec--in">
            {label('Said')}
            {QUOTES.map((q) => <p key={q.name} className="ct-big" data-in>“{plain(q.text)}” <span className="ct-by">{q.name}, {q.role}</span></p>)}
          </section>
        )}

        <section ref={join} id="join" className="ct-sec ct-cols" data-in>
          {label('Register')}
          {state === 'done' ? (
            <div className="ct-list" role="status">
              <p className="ct-big ct-done">You’re registered. Thanks, {v.full_name.trim().split(/\s+/)[0] || 'friend'}. Your spot on {cohort.name} {which} is in. We’ll reach you on {v.email.trim()} and WhatsApp with what happens next.</p>
            </div>
          ) : (
            <form className="ct-form" onSubmit={submit} noValidate>
              <p className="ct-form-lead">A few details so we can save your seat on {cohort.name} {which} and send you everything you need before the first session.</p>
              <Field id="rg-full_name" label="Full name" error={errors.full_name}>
                <input id="rg-full_name" autoComplete="name" value={v.full_name} onChange={set('full_name')} aria-invalid={!!errors.full_name} aria-describedby={errors.full_name ? 'rg-full_name-err' : undefined} />
              </Field>
              <div className="ct-row">
                <Field id="rg-email" label="Email" error={errors.email}>
                  <input id="rg-email" type="email" autoComplete="email" inputMode="email" value={v.email} onChange={set('email')} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'rg-email-err' : undefined} />
                </Field>
                <Field id="rg-whatsapp" label="WhatsApp number" error={errors.whatsapp}>
                  <input id="rg-whatsapp" type="tel" autoComplete="tel" inputMode="tel" placeholder="+234 …" value={v.whatsapp} onChange={set('whatsapp')} aria-invalid={!!errors.whatsapp} aria-describedby={errors.whatsapp ? 'rg-whatsapp-err' : undefined} />
                </Field>
              </div>
              <div className="ct-row">
                <Field id="rg-location" label="Where are you based?" hint="Optional">
                  <input id="rg-location" autoComplete="address-level2" placeholder="City, country" value={v.location} onChange={set('location')} />
                </Field>
                <Field id="rg-level" label="Where are you in design?" error={errors.level}>
                  <select id="rg-level" value={v.level} onChange={set('level')} aria-invalid={!!errors.level} aria-describedby={errors.level ? 'rg-level-err' : undefined}>
                    <option value="" disabled>Choose one</option>
                    {LEVELS.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </Field>
              </div>
              <div className="ct-row">
                <Field id="rg-link" label="Portfolio, Behance or X link" hint="Optional" error={errors.link}>
                  <input id="rg-link" type="url" inputMode="url" placeholder="https://" value={v.link} onChange={set('link')} aria-invalid={!!errors.link} aria-describedby={errors.link ? 'rg-link-err' : undefined} />
                </Field>
                <Field id="rg-heard_from" label="How did you hear about it?" hint="Optional">
                  <select id="rg-heard_from" value={v.heard_from} onChange={set('heard_from')}>
                    <option value="">Choose one</option>
                    {HEARD.map((h) => <option key={h}>{h}</option>)}
                  </select>
                </Field>
              </div>
              <Field id="rg-goals" label="What do you want to get out of the cohort?" hint="Optional">
                <textarea id="rg-goals" rows={3} maxLength={2000} value={v.goals} onChange={set('goals')} />
              </Field>
              <div className="ct-trap" aria-hidden="true"><label>Company<input tabIndex={-1} autoComplete="off" value={v.company} onChange={set('company')} /></label></div>
              {state === 'failed' && <p className="ct-failure" role="alert">{failure}</p>}
              <button type="submit" className="ct-submit" disabled={state === 'sending'}>
                <span>{state === 'sending' ? 'Saving your seat…' : 'Save my seat'}</span>
                <span aria-hidden="true">↗</span>
              </button>
            </form>
          )}
        </section>

        <section className="ct-sec ct-cols" data-in>
          {label('Questions')}
          <div className="ct-list ct-faq"><Faq /></div>
        </section>
      </main>

      <footer className="ct-foot">
        <span>©{new Date().getFullYear()}</span>
        <a href={BIO.link.href} target="_blank" rel="noreferrer">paulelite.com</a>
        <a href="/dashboard">Cohort space</a>
        <a href="/admin">Sign in</a>
        <button type="button" onClick={toForm}>Register ↗</button>
      </footer>
    </div>
  );
}
