import React, { useLayoutEffect, useRef, useState } from 'react';
import './gate.css';

/* The door to the cohort space (2026-11-30: "let students sign in with google too"). A student signs in with
   Google, or with a one-time link by email, using the address they registered with. Only a paid place (or an
   admin) gets in; the Worker decides, and sends back why when it says no.
   Redesigned 2026-12-20 (the user: "redesign the login page using the mobbin mcp"): card-free and centred after
   ChatGPT's and Searchable's sign-in screens on Mobbin, in Design Tales' own look (logo, Hedvig title, the
   homepage's white field and yellow button). The logic is unchanged. */
const WHY = {
  expired: 'That sign-in link has expired or was already used. Send a new one.',
  not_registered: 'That email hasn’t registered for the cohort. Use the email you registered with, or register first.',
  unpaid: 'Your registration is in, but your place isn’t paid yet. Pay for your place, then sign in.',
  google_failed: 'Google sign-in didn’t go through. Try again, or use an email link.',
  google_off: 'Google sign-in isn’t set up yet. Use an email link.',
};
const first = new URLSearchParams(location.search).get('signin');

const Google = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>
);

export default function StudentGate() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState(WHY[first] ? 'error' : 'idle'); // idle | sending | sent | error
  const [msg, setMsg] = useState(WHY[first] || '');
  // Coming from the homepage's Log in, the logo starts where it was there and glides to the centre (2026-12-20)
  const logo = useRef(null);
  // decided before the first paint, so the form can wait for the logo to land
  const [glide] = useState(() => {
    try {
      const f = JSON.parse(sessionStorage.getItem('dt-logo-from') || 'null');
      return !!f && Date.now() - f.t < 10000 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch { return false; }
  });
  useLayoutEffect(() => {
    let from = null;
    try { from = JSON.parse(sessionStorage.getItem('dt-logo-from') || 'null'); sessionStorage.removeItem('dt-logo-from'); } catch {}
    const el = logo.current;
    if (!from || !el || Date.now() - from.t > 10000 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    if (!r.width) return;
    const s = from.w / r.width;
    el.animate([{ transform: `translate(${from.x - r.left}px, ${from.y - r.top}px) scale(${s})` }, { transform: 'none' }],
      { duration: 650, easing: 'cubic-bezier(.65, 0, .35, 1)', fill: 'backwards' });
  }, []);
  const send = async (e) => {
    e.preventDefault();
    const v = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { setState('error'); setMsg('Enter a valid email address.'); return; }
    setState('sending');
    try {
      const r = await fetch('/api/auth/link', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: v, as: 'student' }) });
      const j = await r.json();
      if (j.error) { setState('error'); setMsg(j.error.message); } else setState('sent');
    } catch { setState('error'); setMsg('Couldn’t reach the server. Check your connection and try again.'); }
  };

  const shell = (body) => (
    <main className={'sg' + (glide ? ' sg-glide' : '')}>
      <header className="sg-top">
        <a href="/" className="sg-brand" aria-label="Design Tales, home"><img ref={logo} src="/brand/designtales.svg" alt="" width="901" height="508" /></a>
      </header>
      <div className="sg-body">{body}</div>
      <footer className="sg-foot"><a href="/">Back to Design Tales</a> · <a href="/help">Help</a></footer>
    </main>
  );

  if (state === 'sent') {
    return shell(
      <section className="sg-panel" aria-labelledby="sg-h">
        <span className="sg-mail" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></svg>
        </span>
        <h1 id="sg-h">Check your email</h1>
        <p className="sg-lede">If <strong>{email.trim().toLowerCase()}</strong> has a place, a sign-in link is on its way. Open it on this device; it works once, within 15 minutes.</p>
        <button type="button" className="sg-quiet" onClick={() => setState('idle')}>Use a different email</button>
      </section>
    );
  }

  return shell(
    <section className="sg-panel" aria-labelledby="sg-h">
      <h1 id="sg-h">Welcome back</h1>
      <p className="sg-lede">Log in to your Design Tales dashboard with the email you joined with.</p>

      <a className="sg-google" href="/api/auth/google?as=student"><Google /><span>Continue with Google</span></a>

      <p className="sg-or"><span>or</span></p>

      <form onSubmit={send} noValidate className="sg-form">
        <label htmlFor="st-email" className="sg-sr">Email address</label>
        <div className="sg-field">
          <input id="st-email" type="email" autoComplete="email" placeholder="Your email address" value={email}
            aria-invalid={state === 'error' || undefined} aria-describedby={state === 'error' ? 'sg-err' : undefined}
            onChange={(e) => { setEmail(e.target.value); if (state === 'error') setState('idle'); }} />
        </div>
        {state === 'error' && (
          <p id="sg-err" className="sg-err" role="alert">{msg}{(first === 'not_registered' || first === 'unpaid') && <> <a href="/join">{first === 'unpaid' ? 'Pay for your place' : 'Join the cohort'}</a></>}</p>
        )}
        <button type="submit" className="sg-go" disabled={state === 'sending'} aria-busy={state === 'sending' || undefined}><span>{state === 'sending' ? 'Sending…' : 'Email me a sign-in link'}</span></button>
      </form>

      <p className="sg-note">No place yet? <a href="/join">Join the cohort</a></p>
    </section>
  );
}
