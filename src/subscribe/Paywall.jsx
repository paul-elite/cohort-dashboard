import React, { useId, useState } from 'react';
import { problem } from '../validate.js';
import './subscribe.css';

/* The publication's plans (2026-12-14): free tier, or every chapter of every guide for $3.99 a month or $29.99 a year (2026-12-24; $2.99/$19.99 before)
   through Bachs (USD cards; no trial). Used at the end of a guide's free chapter and on /subscribe. The server picks the
   product from the plan name, so the price can't be changed from here. */
export const PLANS = [
  { id: 'yearly', name: 'Yearly', price: '$29.99', per: 'a year', note: 'About $2.50 a month. Save 37%.' },
  { id: 'monthly', name: 'Monthly', price: '$3.99', per: 'a month', note: 'Cancel any time.' },
];
export const FREE = ['The opening chapter of every field guide', 'Every essay', 'The newsletter'];
export const PAID = ['Every chapter of every field guide', 'New guides as they come out', 'Copyable prompts in every chapter'];

const post = (path, body) => fetch(path, { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
  .then(async (r) => { const j = await r.json().catch(() => ({})); if (!r.ok || j.error) throw new Error(j.error?.message || 'Something went wrong. Try again in a minute.'); return j.data; });

export function SignIn({ next = location.pathname, onCancel }) {
  const id = useId();
  const [email, setEmail] = useState('');
  const [st, setSt] = useState({ s: 'idle' });
  const go = async (e) => {
    e.preventDefault();
    const bad = problem(e.currentTarget); if (bad) return setSt({ s: 'error', msg: bad });
    setSt({ s: 'busy' });
    try { await post('/api/reader/link', { email, next }); setSt({ s: 'sent' }); } catch (err) { setSt({ s: 'error', msg: err.message }); }
  };
  if (st.s === 'sent') return <p className="pw-done" role="status">If <strong>{email.trim().toLowerCase()}</strong> has a subscription, a sign-in link is on its way. It works once, for 15 minutes.</p>;
  return (
    <form className="pw-form" onSubmit={go} noValidate>
      <label htmlFor={id} className="pw-label">Your subscription email</label>
      <div className="pw-row">
        <input id={id} className="pw-input" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => { setEmail(e.target.value); if (st.s === 'error') setSt({ s: 'idle' }); }} />
        <button className="pw-btn" disabled={st.s === 'busy'}>{st.s === 'busy' ? 'Sending…' : 'Email me a link'}</button>
      </div>
      {st.s === 'error' && <p className="pw-err" role="alert">{st.msg}</p>}
      {onCancel && <button type="button" className="pw-link" onClick={onCancel}>Back to the plans</button>}
    </form>
  );
}

export default function Paywall({ title = 'Keep reading with a subscription', lead, lapsed = false, next }) {
  const id = useId();
  const [plan, setPlan] = useState('yearly');
  const [email, setEmail] = useState('');
  const [st, setSt] = useState({ s: 'idle' });
  const [signin, setSignin] = useState(false);
  const go = async (e) => {
    e.preventDefault();
    const bad = problem(e.currentTarget); if (bad) return setSt({ s: 'error', msg: bad });
    setSt({ s: 'busy' });
    try {
      const d = await post('/api/subscribe', { plan, email });
      if (d.already) { setSt({ s: 'already' }); return; }
      location.assign(d.url);
    } catch (err) { setSt({ s: 'error', msg: err.message }); }
  };
  return (
    <div className="pw">
      <h2 className="pw-title">{lapsed ? 'Your subscription has ended' : title}</h2>
      <p className="pw-lead">{lead || 'Free readers get each guide’s opening chapter. A subscription opens every chapter of every Design Tales field guide.'}</p>
      {signin ? <SignIn next={next} onCancel={() => setSignin(false)} /> : <>
        <div className="pw-plans" role="radiogroup" aria-label="Plan">
          {PLANS.map((p) => (
            <button type="button" key={p.id} role="radio" aria-checked={plan === p.id} className="pw-plan" onClick={() => setPlan(p.id)}>
              <span className="pw-plan-name">{p.name}</span>
              <span className="pw-plan-price"><strong>{p.price}</strong> {p.per}</span>
              <span className="pw-plan-note">{p.note}</span>
            </button>
          ))}
        </div>
        {st.s === 'already' ? <p className="pw-done" role="status">That email already has a subscription. <button type="button" className="pw-link" onClick={() => setSignin(true)}>Sign in instead</button></p> : (
          <form className="pw-form" onSubmit={go} noValidate>
            <label htmlFor={id} className="pw-label">Email address</label>
            <div className="pw-row">
              <input id={id} className="pw-input" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => { setEmail(e.target.value); if (st.s === 'error') setSt({ s: 'idle' }); }} />
              <button className="pw-btn" disabled={st.s === 'busy'}>{st.s === 'busy' ? 'Opening checkout…' : 'Subscribe'}</button>
            </div>
            {st.s === 'error' && <p className="pw-err" role="alert">{st.msg}</p>}
          </form>
        )}
        <p className="pw-small">Card payment in US dollars through Bachs. Renews automatically; cancel any time from the billing link in your account. <button type="button" className="pw-link" onClick={() => setSignin(true)}>Already subscribed? Sign in</button></p>
      </>}
    </div>
  );
}
