import React, { useEffect, useId, useState } from 'react';
import { problem } from '../validate.js';
import '../guide/guide.css';
import '../article/article.css';
import '../newsletter/newsletter.css';
import './help.css';
import SiteTop from '../article/SiteTop.jsx';
import { call } from './api.js';

/* /change-email (2026-12-26, the user: "create a page on design tales that helps people change/update their email").
   Two jobs on one address:
     · no ?t=   the form. Signed in: only the new address is asked, and its link goes there. Not signed in: the
                current address is asked too and gets the first link, since owning that inbox is the only proof.
     · ?t=…     a link from one of those emails. The page shows what it would do and waits for Confirm; opening the
                link alone changes nothing (worker/account.js says why).
   While the Worker's switch is off (data.open false), the form gives way to a pointer at Help. */

const MOVES = ['Signing in to the dashboard, by email link or with Google', 'Class reminders, calendar invitations and announcements', 'Your profile, your recordings and your free class', 'Your reading subscription', 'The newsletter'];

function Field({ label, hint, ...input }) {
  const id = useId();
  return (
    <div className="hl-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} className="hl-input" {...input} aria-describedby={hint ? id + '-h' : undefined} />
      {hint && <p id={id + '-h'} className="hl-hint">{hint}</p>}
    </div>
  );
}

// a link from an email: show it, then do it on Confirm
function Review({ t }) {
  const [state, setState] = useState({ s: 'loading' });
  useEffect(() => { call('/api/account/email/pending?t=' + encodeURIComponent(t)).then((d) => setState({ s: 'ready', d })).catch((e) => setState({ s: 'gone', msg: e.message })); }, [t]);
  const confirm = async () => {
    setState((x) => ({ ...x, busy: true, err: null }));
    try { const d = await call('/api/account/email/confirm', { t }); setState({ s: 'after', d }); }
    catch (e) { setState((x) => (e.code === 'expired' ? { s: 'gone', msg: e.message } : { ...x, busy: false, err: e.message })); }
  };
  if (state.s === 'loading') return <p className="hl-note" role="status">Checking your link…</p>;
  if (state.s === 'gone') return (
    <>
      <p className="hl-note" role="alert">{state.msg}</p>
      <p><a className="dt-btn" href="/change-email">Start again</a></p>
    </>
  );
  if (state.s === 'after') return state.d.done ? (
    <>
      <p role="status"><mark>Done. Your account now uses {state.d.email}.</mark></p>
      <p>Sign in with it from now on. Anywhere you were already signed in stays signed in.</p>
      <p><a className="dt-btn" href="/dashboard">Open the dashboard</a></p>
    </>
  ) : (
    <>
      <p role="status"><mark>One more step.</mark></p>
      <p>We’ve sent a link to <strong>{state.d.to}</strong>. Open it there and confirm, and the change is made. It expires in 30 minutes; check spam if it doesn’t arrive.</p>
    </>
  );
  const { stage, from, to } = state.d;
  return (
    <>
      <p>{stage === 'old' ? 'Someone asked to change the email on this account. If that was you, confirm it.' : 'Confirm this address to use it for your Design Tales account.'}</p>
      <dl className="hl-change">
        <div><dt>Now</dt><dd>{from}</dd></div>
        <div><dt>New</dt><dd>{to}</dd></div>
      </dl>
      {state.err && <p className="nl-err" role="alert">{state.err}</p>}
      <div className="hl-actions">
        <button type="button" className="dt-btn" onClick={confirm} disabled={state.busy} aria-busy={state.busy || undefined}>{state.busy ? 'Working…' : stage === 'old' ? 'Yes, change it' : 'Confirm this email'}</button>
        <a className="dt-btn ghost" href="/">Not me</a>
      </div>
      <p className="hl-hint">{stage === 'old' ? `Next, we’ll send a link to ${to} to check it reaches you. If this wasn’t you, close this page: nothing changes.` : 'If you didn’t ask for this, close this page: nothing changes.'}</p>
    </>
  );
}

function Form() {
  const [who, setWho] = useState(undefined); // undefined: loading; then { email, open }
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [website, setWebsite] = useState('');
  const [state, setState] = useState({ s: 'idle' });
  useEffect(() => { call('/api/account').then(setWho).catch(() => setWho({ email: null, open: true })); }, []);
  const submit = async (e) => {
    e.preventDefault();
    const bad = problem(e.currentTarget); if (bad) return setState({ s: 'error', msg: bad });
    setState({ s: 'busy' });
    try { const d = await call('/api/account/email', { current, next, website }); setState({ s: 'sent', d }); }
    catch (err) { setState({ s: 'error', msg: err.message }); }
  };
  if (who === undefined) return <p className="hl-note" role="status">Loading…</p>;
  if (!who.open) return (
    <>
      <p className="hl-note">You’ll be able to change your email here yourself very soon. Until then, leave us a message with the address you use now and the one you want, and we’ll change it for you.</p>
      <p><a className="dt-btn" href="/help?topic=email#feedback">Leave a message</a></p>
    </>
  );
  if (state.s === 'sent') return state.d.sent === 'new' ? (
    <>
      <p role="status"><mark>Check {state.d.to}.</mark></p>
      <p>We’ve sent it a link. Open it and confirm, and your account moves to that address. The link expires in 30 minutes; check spam if it doesn’t arrive.</p>
    </>
  ) : (
    <>
      <p role="status"><mark>Check {current.trim().toLowerCase()}.</mark></p>
      <p>If that address has a Design Tales account, we’ve sent it a link. Open it and confirm, then we’ll send one more to <strong>{next.trim().toLowerCase()}</strong> to check it reaches you. Each link expires in 30 minutes.</p>
      <p className="hl-hint">Nothing arrived? Check spam, and that it’s the address you joined with. <a href="/help?topic=email#feedback">Still stuck</a></p>
    </>
  );
  return (
    <form className="hl-form" onSubmit={submit} noValidate>
      <div className="nl-hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label></div>
      {who.email
        ? <p className="hl-signed">Signed in as <strong>{who.email}</strong></p>
        : <Field label="Your email now" data-missing="Enter the email you use now." hint="The one you joined or subscribed with. We send the first link here." type="email" required autoComplete="email" placeholder="you@example.com" value={current} onChange={(e) => setCurrent(e.target.value)} />}
      <Field label="Your new email" data-missing="Enter your new email address." hint={who.email ? 'We send a link here to check it reaches you.' : undefined} type="email" required autoComplete="off" placeholder="new@example.com" value={next}
        onChange={(e) => { setNext(e.target.value); if (state.s === 'error') setState({ s: 'idle' }); }} aria-invalid={state.s === 'error' || undefined} />
      {state.s === 'error' && <p className="nl-err" role="alert">{state.msg}</p>}
      <div className="hl-actions"><button type="submit" className="dt-btn" disabled={state.s === 'busy'} aria-busy={state.s === 'busy' || undefined}>{state.s === 'busy' ? 'Sending…' : 'Send the link'}</button></div>
    </form>
  );
}

export default function ChangeEmail() {
  const t = new URLSearchParams(location.search).get('t');
  useEffect(() => { document.title = 'Change your email · Design Tales'; }, []);
  return (
    <main className="ar hl">
      <SiteTop />
      <div className="ar-wrap">
        <article className="ar-article">
          <h1 className="ar-title">Change your email</h1>
          <span className="ar-date">Move your Design Tales account to another address</span>
          {t ? <Review t={t} /> : <Form />}
          {!t && (
            <>
              <h2>What moves with you</h2>
              <ul>{MOVES.map((m) => <li key={m}>{m}</li>)}</ul>
              <p>Your old address stops signing in once the change is made, and we email it to say so.</p>
              <h2>Can’t open your old inbox?</h2>
              <p>If you’re still signed in on this device, you can change it here without it. If not, <a href="/help?topic=email#feedback">leave us a message</a> with both addresses and we’ll check with you and change it by hand.</p>
            </>
          )}
          <p className="ar-end"><a href="/help">Help and FAQs</a></p>
        </article>
      </div>
    </main>
  );
}
