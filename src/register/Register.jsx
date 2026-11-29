import React, { useEffect, useRef, useState } from 'react';
import Showcase from './Showcase.jsx';
import { supabase } from '../supabase.js';
import { NAME, TAGLINE, HERO, CONTENTS, TOP_FACTS, SECTIONS, JOIN, CLOSING, QUOTES, FAQ, FAQ_TITLE } from './copy.js';
import './register.css';
import './column.css';

/* The cohort's front page (cohort.paulelite.com, also /register). Its typography follows tiwd.courses (the user,
   2026-11-27, from a screenshot; measured on the live page): four sizes, all Medium. Headline 5.2667vw at line
   height 1 and -0.03em; large 2.1333vw at 1.08 and -0.02em; body 1.3333vw at 1.2; small 1.1333vw. Labels are plain
   text in parentheses, "(Cohort)", "(A)". Sections are rows under a hairline on a 12-column grid: a large title at
   the left, a letter at column 7, the text from column 9. Set in Hedvig Letters Sans, as the portfolio is (theirs is
   Suisse Int'l, which is paid). The page colour and blue are piqy.eu's. The words live in ./copy.js; the form writes to
   cohort_registrations through the site's Worker. (Earlier layouts are in git: d0767f3 aiforui, 59a83c4 Gil.) */

const LEVELS = ['Just starting out', 'Self-taught, still learning', 'Junior designer', 'Mid-level designer', 'Senior designer', 'Switching careers into design'];
const HEARD = ['X (Twitter)', 'LinkedIn', 'Instagram', 'A friend', 'A past cohort member', 'Somewhere else'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const plain = (s) => s.replace(/\*\*/g, '');
const dayOf = (k) => new Date(k + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const still = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* A link's words, set up for its hover: the words roll up out of their line while a copy of them comes up from
   below into the same place (the copy is the data-text attribute, drawn by the style sheet). */
const Roll = ({ children }) => <span className="ct-roll"><span data-text={children}>{children}</span></span>;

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
      <ul>{items.map((t) => (typeof t === 'string'
        ? <li key={t}>{t}</li>
        : <li key={t.label}><a href={t.href} className="ct-link"><Roll>{t.label}</Roll></a></li>))}</ul>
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
    const none = { name: NAME, number: null, open: true, start: null, close: null, price: '' };
    try { return { ...none, ...JSON.parse(localStorage.getItem('cohort-front')) }; } catch { return none; }
  });
  const [sessions, setSessions] = useState([]);
  const [v, setV] = useState({ full_name: '', email: '', whatsapp: '', location: '', level: '', link: '', goals: '', heard_from: '', company: '' });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle · sending · done · failed
  const [failure, setFailure] = useState('');
  const join = useRef(null);

  useEffect(() => {
    // what the admin's Settings page holds for the front page: its name, the cohort number, whether registration
    // is open, the dates and the price
    supabase.from('settings').select('programme_name, cohort_number, registration_open, start_date, close_date, price').eq('id', 1).maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        const next = { name: data.programme_name || NAME, number: data.cohort_number || null, open: data.registration_open !== false, start: data.start_date || null, close: data.close_date || null, price: data.price || '' };
        setCohort(next);
        try { localStorage.setItem('cohort-front', JSON.stringify(next)); } catch { /* storage unavailable */ }
      });
    supabase.from('sessions').select('date, title').eq('published', true).order('date')
      .then(({ data }) => { if (Array.isArray(data)) setSessions(data); });
  }, []);
  useEffect(() => { document.title = `${cohort.name}${cohort.number ? ' · Cohort #' + cohort.number : ''}`; }, [cohort]);
  // Light and dark (the user, 2026-11-28: "lets have a light and dark mode"). The page opens in the visitor's own
  // choice if they made one here before, else in their system's setting (main.jsx sets it before anything is
  // drawn), and follows the system if it changes while no choice is saved. The button in the bar switches it and
  // remembers. (Before this the page went dark as it scrolled past the opening; that is gone.)
  const [dark, setDark] = useState(() => document.documentElement.dataset.tone === 'neutral');
  useEffect(() => {
    document.documentElement.dataset.tone = dark ? 'neutral' : 'tint';
  }, [dark]);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const follow = (e) => { let saved = null; try { saved = localStorage.getItem('cohort-theme'); } catch { /* none */ } if (!saved) setDark(e.matches); };
    mq.addEventListener('change', follow);
    return () => mq.removeEventListener('change', follow);
  }, []);
  const [here, setHere] = useState('');
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      let now = '';
      for (const el of document.querySelectorAll('.col main > section[id]')) if (el.getBoundingClientRect().top <= window.innerHeight * 0.35) now = el.id;
      setHere(now);
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', ask, { passive: true });
    return () => { window.removeEventListener('scroll', ask); cancelAnimationFrame(frame); };
  }, [sessions.length]);
  const switchTheme = () => {
    setDark((d) => {
      try { localStorage.setItem('cohort-theme', d ? 'light' : 'dark'); } catch { /* storage unavailable */ }
      return !d;
    });
  };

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
    setFailure(error.code === 'P0001' ? 'Registration has just closed for this cohort.' : error.code === '23505' ? 'This email is already registered for this cohort. We’ll be in touch.' : 'We couldn’t save your registration just now. Check your connection and try again.');
  };

  const which = cohort.number ? `Cohort #${cohort.number}` : 'the next cohort';
  // the dates and price set in the admin; the ones not set yet are promised by message instead
  const longDay = (k) => new Date(k + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const details = [
    ...JOIN.details,
    cohort.start && ['Cohort starts', longDay(cohort.start)],
    cohort.close && ['Enrollment closes', longDay(cohort.close)],
    cohort.price && ['Investment', cohort.price],
  ].filter(Boolean);
  const pending = [!cohort.start && 'the start date', !cohort.price && 'the price'].filter(Boolean);
  const letter = (i) => `(${String.fromCharCode(65 + i)})`;
  // a section: a hairline, a large title at the left, its content from the middle of the page
  const Row = (title, children, extra = {}, kicker = null) => (
    <section key={title} className="ct-row-sec" data-in {...extra}>
      <div className="ct-row-head">
        {kicker && <p className="ct-kicker">{kicker}</p>}
        <h2 className="ct-l">{title}</h2>
      </div>
      <div className="ct-row-body">{children}</div>
    </section>
  );
  // lettered points: "(A)" then the point, both large
  const points = (items) => (
    <ol className="ct-points">
      {items.map((t, i) => (
        <li key={t}>
          <span className="ct-l" aria-hidden="true">{letter(i)}</span>
          <p className="ct-l">{t}</p>
        </li>
      ))}
    </ol>
  );

  /* The layout (the user, 2026-11-28: "lets settle for a layout like this", animations.dev): one reading column
     about 700px wide in the middle of the page. A centred opening, the showcase over the headline; two small
     controls fixed at the top right; then each section as a heading, its paragraphs and, between them, bordered
     cards and lists. The earlier two-column layout with large lettered points is in git before this change. */
  const paras = (ps, cls = 'col-prose') => <div className={cls}>{ps.map((t) => <p key={t}>{t}</p>)}</div>;
  const isModule = (x) => /^(Phase|The implementation)/.test(x.kicker || '');
  // short sets of four or six read best as cards, two across; longer or odd ones as a list
  const asCards = (x) => x.facts && !isModule(x) && (x.facts.length === 4 || x.facts.length === 6);
  // The page is banded (the user, 2026-11-28): sections alternate between two grounds, white and grey in light
  // mode, two darks in dark mode. The opening and "Registration is open" share the first; every section after
  // takes the other one from the section before it, except a curriculum phase, which stays on its parent's.
  let band = 'a';
  const nextBand = (stay = false) => { if (!stay) band = band === 'a' ? 'b' : 'a'; return band; };
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const idOf = (x) => x.id || (x.nav ? slug(x.nav) : undefined);
  // the index at the left of the page: the sections with a short name, then the form and the questions
  const index = [...SECTIONS.filter((x) => x.nav).map((x) => ({ id: idOf(x), label: x.nav })), { id: 'join', label: 'Join' }, { id: 'faq', label: 'Questions' }];
  // two columns under a rule, as a table: a name and what it is (the curriculum's days, the tools, the details)
  const table = (rows, head) => (
    <div className="col-table" role="table">
      {head && <div className="col-tr col-th" role="row"><span role="columnheader">{head[0]}</span><span role="columnheader">{head[1]}</span></div>}
      {rows.map(([a, b]) => <div key={a} className="col-tr" role="row"><span role="cell">{a}</span><span role="cell">{b}</span></div>)}
    </div>
  );
  const Section = (x, extra = {}) => (
    <section key={x.title} className={'col-sec' + (isModule(x) ? ' col-module' : '')} data-band={nextBand(isModule(x))} {...(idOf(x) ? { id: idOf(x) } : {})} {...extra}>
      {isModule(x)
        ? <h3 className="col-h3"><span>{x.title}</span><em>{x.kicker}</em></h3>
        : <h2 className="col-h2"><span>{x.title}</span></h2>}
      {x.points && paras(x.points)}
      {x.lede && <p className="col-lede">{x.lede}</p>}
      {x.prose && paras(x.prose)}
      {x.facts && (asCards(x)
        ? <ul className="col-cards">{x.facts.map(([a, b]) => <li key={a}><strong>{a}</strong><span>{b}</span></li>)}</ul>
        : table(x.facts, isModule(x) ? ['Day', 'What we cover'] : null))}
      {x.list && <ul className="col-list">{x.list.map((l) => <li key={l}>{l}</li>)}</ul>}
      {x.outro && paras(x.outro)}
      {x.pull && <p className="col-pull">{x.pull}</p>}
      {x.link && <p><a href={x.link.href} target="_blank" rel="noreferrer" className="ct-link col-link"><Roll>{`${x.link.label} ↗`}</Roll></a></p>}
      {x.cta && <p className="col-cta"><button type="button" className="ct-pill ct-cta" onClick={toForm}><Roll>{x.cta}</Roll></button></p>}
    </section>
  );

  return (
    <div className="ct col">
      <header className="col-bar">
        <a href="/" className="ct-link ct-name"><Roll>{cohort.name}</Roll></a>
        <nav className="col-nav" aria-label="Site">
          <button type="button" className="col-theme" onClick={switchTheme} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={dark}>
            <svg viewBox="0 0 24 24" aria-hidden="true" data-dark={dark || undefined}>
              <circle className="col-sun" cx="12" cy="12" r="4.2" />
              <g className="col-rays"><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" /></g>
              <path className="col-moon" d="M20 14.2A8 8 0 0 1 9.8 4a8 8 0 1 0 10.2 10.2z" />
            </svg>
          </button>
          <a href="/dashboard" className="col-ghost"><Roll>Cohort space</Roll></a>
          <button type="button" className="ct-pill" onClick={toForm}><Roll>{JOIN.button}</Roll></button>
        </nav>
      </header>

      {/* the index, fixed at the left on wide screens, as benji.org/stageshow has it: where you are is dark */}
      <aside className="col-index" aria-label="On this page">
        <a href="/" className="col-index-name">{cohort.name}</a>
        <nav>
          {index.map((it) => <a key={it.id} href={`#${it.id}`} aria-current={here === it.id ? 'true' : undefined}>{it.label}</a>)}
        </nav>
      </aside>

      <main>
        <section className="col-hero" data-band="a">
          <div className="col-hero-text" data-in>
            <p className="col-kicker">{cohort.name} · {SECTIONS[0].kicker}</p>
            <h1 className="col-h1">{HERO.title}</h1>
            <p className="col-lead">{HERO.lead}</p>
            <p className="col-by">
              <a href="https://paulelite.com" target="_blank" rel="noreferrer" className="col-byline">
                <span className="col-dot" aria-hidden="true" />
                <span>by {TOP_FACTS[0]}</span>
              </a>
            </p>
            {cohort.open && <p className="col-hero-cta"><button type="button" className="ct-pill ct-cta" onClick={toForm}><Roll>{JOIN.button}</Roll></button></p>}
          </div>
          <figure className="col-figure">
            <Showcase />
            <figcaption>The kind of interface you’ll learn to design and build. Drawn in code, and played by itself.</figcaption>
          </figure>
        </section>

        <section className="col-sec col-status" data-band="a">
          <h2 className="col-h2"><span>Registration is {cohort.open ? 'open' : 'closed'}</span></h2>
          <p className="col-lede">{cohort.open ? `${which} of ${cohort.name}: ${TOP_FACTS[1].toLowerCase()}. ${JOIN.note}` : `Registration for ${which} is closed. The next cohort will be announced here.`}</p>
          {details.length > 0 && table(details)}
        </section>

        {SECTIONS.map((x, i) => Section(i === 0 ? { ...x, kicker: undefined } : x))}
        {sessions.length > 0 && Section({ title: `${sessions.length} ${sessions.length === 1 ? 'session' : 'sessions'}`, facts: sessions.map((x) => [dayOf(x.date), x.title]) })}
        {QUOTES.length > 0 && Section({ title: 'What people said', prose: QUOTES.map((q) => `“${plain(q.text)}” ${q.name}, ${q.role}`) })}

        <section ref={join} id="join" className="col-sec col-join" data-band={nextBand()}>
          <div className="col-join-card">
            <h2 className="col-h2"><span>{JOIN.title}</span></h2>
          {state === 'done' ? (
            <div role="status">
              <p className="col-big">You’re registered. Thanks, {v.full_name.trim().split(/\s+/)[0] || 'friend'}. Your place on {cohort.name}, {which}, is noted. We’ll reach you on {v.email.trim()} and WhatsApp with what happens next.</p>
            </div>
          ) : !cohort.open ? (
            <div className="ct-stack">
              <p className="col-big">Registration for {which} is closed.</p>
              <div className="ct-form-lead">{JOIN.lead.map((t) => <p key={t}>{t}</p>)}<p>The next cohort will be announced here.</p></div>
            </div>
          ) : (
            <form className="ct-form" onSubmit={submit} noValidate>
              <div className="ct-form-lead">
                {JOIN.lead.map((t) => <p key={t}>{t}</p>)}
                <ul>{JOIN.included.map((t) => <li key={t}>{t}</li>)}</ul>
                {details.length > 0 && <ul className="ct-facts">{details.map(([a, b]) => <li key={a}><strong>{a}</strong><span>{b}</span></li>)}</ul>}
                <p>Leave your details to join {which}. We’ll reach you by email and WhatsApp with {[...pending, 'what happens next'].join(pending.length > 1 ? ', ' : ' and ').replace(/, ([^,]*)$/, ' and $1')}.</p>
                <p>{JOIN.note}</p>
              </div>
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
                <Roll>{state === 'sending' ? 'Sending…' : JOIN.button}</Roll>
                <span aria-hidden="true">↗</span>
              </button>
            </form>
          )}
          </div>
        </section>

        <section id="faq" className="col-sec" data-band={nextBand()}>
          <h2 className="col-h2"><span>{FAQ_TITLE}</span></h2>
          <div className="ct-faq"><Faq /></div>
        </section>
        {Section(CLOSING)}
      </main>

      <footer className="col-foot">
        <span>©{new Date().getFullYear()} {cohort.name}. {TAGLINE}</span>
        <span className="col-foot-links">
          <a href="/typography" className="ct-link"><Roll>Typography handbook</Roll></a>
          <a href="https://paulelite.com" target="_blank" rel="noreferrer" className="ct-link"><Roll>paulelite.com</Roll></a>
          <a href="/dashboard" className="ct-link"><Roll>Cohort space</Roll></a>
          <a href="/admin" className="ct-link"><Roll>Sign in</Roll></a>
        </span>
      </footer>
    </div>
  );
}
