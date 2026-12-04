import React, { useState } from 'react';
import './admin/admin.css';
import { WsIcon } from './Workspace.jsx';

/* The door to the cohort space (2026-11-30: "let students sign in with google too"). A student signs in with
   Google, or with a one-time link by email, using the address they registered with. Only a paid place (or an
   admin) gets in; the Worker decides, and sends back why when it says no. */
const WHY = {
  expired: 'That sign-in link has expired or was already used. Send a new one.',
  not_registered: 'That email hasn’t registered for the cohort. Use the email you registered with, or register first.',
  unpaid: 'Your registration is in, but your place isn’t paid yet. Pay for your place, then sign in.',
  google_failed: 'Google sign-in didn’t go through. Try again, or use an email link.',
  google_off: 'Google sign-in isn’t set up yet. Use an email link.',
};
const first = new URLSearchParams(location.search).get('signin');

export default function StudentGate() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState(WHY[first] ? 'error' : 'idle'); // idle | sending | sent | error
  const [msg, setMsg] = useState(WHY[first] || '');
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
  const card = (body) => (
    <div className="adm-gate">
      <div className="adm-gate-card">
        <div className="ws-brand"><WsIcon name="square-equal" /><span>Cohort</span></div>
        {body}
      </div>
    </div>
  );
  if (state === 'sent') {
    return card(<>
      <h1>Check your email</h1>
      <p>If <strong>{email.trim().toLowerCase()}</strong> has a paid place, a sign-in link is on its way. Open it on this device.</p>
      <button type="button" className="adm-link" onClick={() => setState('idle')}>Use a different email</button>
    </>);
  }
  return card(<>
    <h1>Sign in to the dashboard</h1>
    <p>The dashboard is for students of Design Tales 3.0. Use the email you joined with. No place yet? <a href="https://selar.com/7x516z4bo7">Join the cohort</a>.</p>
    <a className="ws-btn adm-google" href="/api/auth/google?as=student">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>
      Continue with Google
    </a>
    <p className="adm-or"><span>or</span></p>
    <form onSubmit={send} noValidate className="adm-gate-form">
      <label htmlFor="st-email">Email</label>
      <input id="st-email" className="adm-input" type="email" autoComplete="email" value={email}
        aria-invalid={state === 'error' || undefined} onChange={(e) => { setEmail(e.target.value); if (state === 'error') setState('idle'); }} />
      {state === 'error' && <p className="adm-hint err" role="alert">{msg}{(first === 'not_registered' || first === 'unpaid') && <> <a href="https://selar.com/7x516z4bo7">{first === 'unpaid' ? 'Pay for your place' : 'Register'}</a></>}</p>}
      <button type="submit" className="ws-btn primary" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send sign-in link'}</button>
    </form>
    <a className="adm-link" href="/">Back to the site</a>
  </>);
}
