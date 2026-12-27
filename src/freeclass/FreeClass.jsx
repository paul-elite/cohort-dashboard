import React, { useEffect, useState } from 'react';
import '../guide/guide.css';
import '../article/article.css';
import '../newsletter/newsletter.css';
import './freeclass.css';
import { problem } from '../validate.js';
import ThemeSwitch from '../article/ThemeSwitch.jsx';

const Roll = ({ children }) => <span className="dt-roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>;
const day = (d) => new Date(`${d}T12:00:00+01:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Africa/Lagos' });

/* /free-class (2026-12-12): students of earlier cohorts choose ONE Design Tales 3.0 class to attend free.
   The page is the class list itself (the user: "the link to choose the class should just be the class list with the
   classes that have been taken in grey"): every session, the ones that have taken place greyed out; choose one, enter
   the email from your old cohort, book. A personal link (?t=…, from a confirmation email) knows the email already. */
export default function FreeClass() {
  const t = new URLSearchParams(location.search).get('t') || '';
  const [data, setData] = useState(null); // { sessions, email?, picked? }
  const [loadErr, setLoadErr] = useState(null);
  const [choice, setChoice] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [done, setDone] = useState(null); // { date, meet }
  useEffect(() => { document.title = 'Choose your free class · Design Tales 3.0'; }, []);
  useEffect(() => {
    const url = t ? `/api/free-class?t=${encodeURIComponent(t)}` : '/api/free-class/sessions';
    fetch(url).then((r) => r.json()).then((j) => {
      if (j.error && t) return fetch('/api/free-class/sessions').then((r) => r.json()).then((k) => { setData(k.data); setLoadErr(j.error.message); });
      if (j.error) throw new Error(j.error.message);
      setData(j.data); setChoice(j.data.picked || '');
    }).catch(() => setLoadErr('Couldn’t load the classes just now. Try again in a minute.'));
  }, [t]);
  const known = data && data.email;
  const chosen = data?.sessions.find((s) => s.date === choice);

  const book = async (e) => {
    e.preventDefault();
    if (!choice) return;
    const bad = problem(e.currentTarget); if (bad) return setErr(bad);
    setBusy(true); setErr(null);
    const body = known ? { t, date: choice } : { email, date: choice, website };
    const r = await fetch('/api/free-class', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setBusy(false);
    if (!r || !r.ok || j.error) setErr(j.error?.message || 'Couldn’t book just now. Try again in a minute.');
    else setDone({ date: j.data.picked, meet: j.data.meet });
  };

  return (
    <main className="ar dt">
      <div className="ar-topbar dt-top">
        <a href="/" className="dt-brand" aria-label="Design Tales"><img src="/brand/designtales.svg" alt="" width="901" height="508" /></a>
        <nav className="dt-nav">
          <ThemeSwitch />
          <a href="/join/66" className="dt-join"><Roll>Join at ₦66,000</Roll></a>
        </nav>
      </div>
      <div className="ar-wrap">
        <article className="ar-article dt-article">
          <h1 className="ar-title">Choose your free class.</h1>
          <p>Wednesday’s AI Literacy was the introduction. From Saturday we get into the work itself: design systems built for agents, shipping a real product, prompting, motion and presenting. Choose one of the classes still to come and attend it free, live on Google Meet at 6 PM WAT.</p>

          {!data && !loadErr && <p className="nl-small" role="status">Loading the classes…</p>}
          {loadErr && !data && <p className="nl-err" role="alert">{loadErr}</p>}

          {data && !done && (
            <form className="fc-form" onSubmit={book} noValidate>
              {loadErr && <p className="nl-err" role="alert">{loadErr}</p>}
              <fieldset className="fc-list" disabled={busy}>
                <legend className="fc-legend">The classes</legend>
                {data.sessions.map((s) => (
                  <label key={s.date} className={'fc-row' + (choice === s.date ? ' on' : '') + (s.started ? ' past' : '')} aria-disabled={s.started || undefined}>
                    <input type="radio" name="session" value={s.date} checked={choice === s.date} disabled={s.started} onChange={() => setChoice(s.date)} />
                    <span className="fc-date">{day(s.date)}</span>
                    <span className="fc-title">{s.title}<span className="fc-type">{s.started ? 'Taken place' : s.type}</span></span>
                  </label>
                ))}
              </fieldset>

              {known ? (
                <p className="nl-small">Booking for <strong>{data.email}</strong>{data.picked ? '. You can change your class until it starts.' : '.'}</p>
              ) : (
                <div className="fc-email">
                  <div className="nl-hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label></div>
                  <label className="nl-label" htmlFor="fc-email">The email you used in your cohort</label>
                  <input id="fc-email" className="nl-input" type="email" data-missing="Enter the email you used in your cohort." required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              )}
              {err && <p className="nl-err" role="alert">{err}</p>}
              <button type="submit" className="fc-book" disabled={!choice || busy || (known && choice === data.picked)}>
                {busy ? 'Booking…' : chosen ? `Book ${chosen.title}` : 'Choose a class above'}
              </button>
            </form>
          )}

          {done && (
            <div className="fc-done" role="status">
              <p><strong>You’re booked: {data.sessions.find((s) => s.date === done.date)?.title}</strong>, {day(done.date)} at 6 PM WAT.</p>
              <p>A confirmation is in your inbox, with a link to change your class until it starts.</p>
              {done.meet ? <p><a className="fc-book" href={done.meet}>Join on Google Meet</a></p> : <p>The Meet link comes by email on the morning of the class.</p>}
            </div>
          )}

          <div className="fc-offer">
            <h2>Want all of it?</h2>
            <p>You can still join the rest of the cohort at <strong>₦66,000</strong> instead of ₦100,000: every remaining class, every recording (Wednesday’s included) and the student dashboard.</p>
            <p><a className="fc-book ghost" href="/join/66">Join the rest at ₦66,000</a></p>
          </div>
          <p className="ar-end"><a href="/timeline">The full timeline</a></p>
        </article>
      </div>
    </main>
  );
}
