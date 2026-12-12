import React, { useEffect, useState } from 'react';
import '../guide/guide.css';
import '../article/article.css';
import '../newsletter/newsletter.css';
import './freeclass.css';
import ThemeSwitch from '../article/ThemeSwitch.jsx';

const Roll = ({ children }) => <span className="dt-roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>;
const day = (d) => new Date(`${d}T12:00:00+01:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Africa/Lagos' });

/* /free-class (2026-12-12): students of earlier cohorts pick ONE Design Tales 3.0 class to attend free.
   With their personal link (?t=…, from the email) they see the sessions still to come and book one. Without it,
   they enter their email and, if they were in an earlier cohort, the link is emailed to them. */
export default function FreeClass() {
  const t = new URLSearchParams(location.search).get('t') || '';
  const [state, setState] = useState(t ? { s: 'loading' } : { s: 'ask' });
  const [choice, setChoice] = useState('');
  useEffect(() => { document.title = 'One free class · Design Tales 3.0'; }, []);
  useEffect(() => {
    if (!t) return;
    fetch(`/api/free-class?t=${encodeURIComponent(t)}`).then((r) => r.json()).then((j) => {
      if (j.error) setState({ s: 'ask', note: j.error.message });
      else { setState({ s: 'pick', ...j.data }); setChoice(j.data.picked || ''); }
    }).catch(() => setState({ s: 'ask', note: 'Couldn’t load your link just now. Try again in a minute.' }));
  }, [t]);

  const book = async (e) => {
    e.preventDefault();
    if (!choice) return;
    setState((p) => ({ ...p, busy: true, err: null }));
    const r = await fetch('/api/free-class', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ t, date: choice }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (!r || !r.ok || j.error) setState((p) => ({ ...p, busy: false, err: j.error?.message || 'Couldn’t book just now. Try again in a minute.' }));
    else setState((p) => ({ ...p, busy: false, picked: j.data.picked, meet: j.data.meet, done: true }));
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
          <p className="fc-kicker">For students of earlier cohorts</p>
          <h1 className="ar-title">Pick one class. It’s on us.</h1>
          <p>Wednesday’s AI Literacy was the introduction. From Saturday we get into the work itself: design systems built for agents, shipping a real product, prompting, motion and presenting. Choose one of the sessions still to come and attend it free, live on Google Meet at 6 PM WAT.</p>

          {state.s === 'loading' && <p className="nl-small" role="status">Loading your classes…</p>}

          {state.s === 'pick' && !state.done && (
            <form className="fc-form" onSubmit={book}>
              <p className="nl-small">Booking for <strong>{state.email}</strong>{state.picked ? '. You can change your class until it starts.' : '.'}</p>
              <fieldset className="fc-list" disabled={state.busy}>
                <legend className="fc-legend">Sessions still to come</legend>
                {state.sessions.map((s) => (
                  <label key={s.date} className={'fc-row' + (choice === s.date ? ' on' : '')}>
                    <input type="radio" name="session" value={s.date} checked={choice === s.date} onChange={() => setChoice(s.date)} />
                    <span className="fc-date">{day(s.date)}</span>
                    <span className="fc-title">{s.title}<span className="fc-type">{s.type}</span></span>
                  </label>
                ))}
                {state.sessions.length === 0 && <p className="nl-small">Every session has started, so there’s nothing left to book.</p>}
              </fieldset>
              {state.err && <p className="nl-err" role="alert">{state.err}</p>}
              <button type="submit" className="fc-book" disabled={!choice || state.busy || choice === state.picked}>{state.busy ? 'Booking…' : state.picked && choice !== state.picked ? 'Change to this class' : 'Book my free class'}</button>
            </form>
          )}

          {state.done && (
            <div className="fc-done" role="status">
              <p><strong>You’re booked: {state.sessions.find((s) => s.date === state.picked)?.title}</strong>, {day(state.picked)} at 6 PM WAT.</p>
              {state.meet ? <p><a className="fc-book" href={state.meet}>Join on Google Meet</a></p> : <p>A confirmation is in your inbox. The Meet link comes by email on the morning of the class.</p>}
            </div>
          )}

          {state.s === 'ask' && <AskLink note={state.note} />}

          <div className="fc-offer">
            <h2>Want all of it?</h2>
            <p>The remaining five sessions, every recording (Wednesday’s included) and the student dashboard are <strong>₦66,000</strong> for past students, instead of ₦100,000.</p>
            <p><a className="fc-book ghost" href="/join/66">Join the rest at ₦66,000</a></p>
          </div>
          <p className="ar-end"><a href="/timeline">The full timeline</a></p>
        </article>
      </div>
    </main>
  );
}

function AskLink({ note }) {
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [s, setS] = useState('idle');
  const [err, setErr] = useState(null);
  const submit = async (e) => {
    e.preventDefault();
    setS('busy'); setErr(null);
    const r = await fetch('/api/free-class/link', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, website }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (!r || !r.ok || j.error) { setS('idle'); setErr(j.error?.message || 'Couldn’t send just now. Try again in a minute.'); }
    else setS('sent');
  };
  if (s === 'sent') return <p className="nl-done" role="status">If <strong>{email.trim().toLowerCase()}</strong> was in an earlier Design Tales cohort, your link is on its way. Check your inbox.</p>;
  return (
    <div className="nl-block nl-page">
      {note && <p className="nl-err" role="alert">{note}</p>}
      <p className="nl-small" style={{ marginTop: 0 }}>Were you in an earlier cohort? Enter the email you used then and we’ll send your personal link.</p>
      <form className="nl-form" onSubmit={submit}>
        <div className="nl-hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label></div>
        <label className="nl-label" htmlFor="fc-email">Email address</label>
        <div className="nl-row">
          <input id="fc-email" className="nl-input" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="nl-btn" type="submit" disabled={s === 'busy'}>{s === 'busy' ? 'Sending…' : 'Send my link'}</button>
        </div>
      </form>
      {err && <p className="nl-err" role="alert">{err}</p>}
    </div>
  );
}
