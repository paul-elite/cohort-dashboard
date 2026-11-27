import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import './register.css';

/* The cohort registration page (cohort.paulelite.com/register, 2026-11-27). One card, one form; it writes
   to public.cohort_registrations, which anyone may insert into and only admins may read. The cohort's
   name and number come from the site's settings, so the page follows whatever the admin sets. */

const LEVELS = ['Just starting out', 'Self-taught, still learning', 'Junior designer', 'Mid-level designer', 'Senior designer', 'Switching careers into design'];
const HEARD = ['X (Twitter)', 'LinkedIn', 'Instagram', 'A friend', 'A past cohort member', 'Somewhere else'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Field({ id, label, hint, error, children }) {
  return (
    <div className={'rg-field' + (error ? ' has-error' : '')}>
      <label htmlFor={id} className="rg-label">{label}{hint && <span className="rg-hint">{hint}</span>}</label>
      {children}
      {error && <p className="rg-error" id={id + '-err'}>{error}</p>}
    </div>
  );
}

export default function Register() {
  const [cohort, setCohort] = useState({ name: 'DesignTales', number: null });
  const [v, setV] = useState({ full_name: '', email: '', whatsapp: '', location: '', level: '', link: '', goals: '', heard_from: '', company: '' });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle · sending · done · failed
  const [failure, setFailure] = useState('');

  useEffect(() => {
    supabase.from('settings').select('cohort_name, cohort_number').eq('id', 1).maybeSingle()
      .then(({ data }) => { if (data) setCohort({ name: data.cohort_name || 'DesignTales', number: data.cohort_number || null }); })
      .catch(() => {});
  }, []);
  useEffect(() => {
    document.title = `Register · ${cohort.name}${cohort.number ? ' #' + cohort.number : ''}`;
  }, [cohort]);

  const set = (k) => (e) => { setV((o) => ({ ...o, [k]: e.target.value })); if (errors[k]) setErrors((o) => ({ ...o, [k]: '' })); };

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

  const title = `${cohort.name}${cohort.number ? ' Cohort #' + cohort.number : ' cohort'}`;

  if (state === 'done') {
    return (
      <main className="rg-page">
        <div className="rg-card rg-done" role="status">
          <span className="rg-tick" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          <h1 className="rg-title">You’re registered</h1>
          <p className="rg-lead">Thanks, {v.full_name.trim().split(/\s+/)[0] || 'friend'}. Your spot on {title} is in. We’ll reach you on {v.email.trim()} and WhatsApp with what happens next.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="rg-page">
      <form className="rg-card" onSubmit={submit} noValidate>
        <header className="rg-head">
          <p className="rg-eyebrow">{cohort.name}</p>
          <h1 className="rg-title">Register for {cohort.number ? 'Cohort #' + cohort.number : 'the cohort'}</h1>
          <p className="rg-lead">A few details so we can save your seat and send you everything you need before the first session.</p>
        </header>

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
        <button type="submit" className="rg-submit" disabled={state === 'sending'}>{state === 'sending' ? 'Saving your seat…' : 'Register'}</button>
      </form>
    </main>
  );
}
