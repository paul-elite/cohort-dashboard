import React, { useId, useState } from 'react';
import { problem } from '../validate.js';
import './newsletter.css';

/* The Design Tales newsletter sign-up (the user, 2026-12-09: "set up a newsletter on design tales"; at the end of the
   article, on its own page and in the footer). One form, two looks: a card ("block") and a single line ("inline").
   The Worker keeps the list (worker/newsletter.js); `website` is a hidden field only bots fill in. */
export const BLURB = 'Essays on designing and building software with AI, news of the next cohort, and new handbooks as they come out. Unsubscribe in one click.';

export function SignupForm({ source, inline = false }) {
  const id = useId();
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [state, setState] = useState({ s: 'idle' });
  const submit = async (e) => {
    e.preventDefault();
    const bad = problem(e.currentTarget); if (bad) return setState({ s: 'error', msg: bad });
    setState({ s: 'busy' });
    try {
      const r = await fetch('/api/newsletter/subscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, source, website }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.error) throw new Error(j.error?.message || 'Couldn’t subscribe just now. Try again in a minute.');
      setState({ s: 'done' });
    } catch (err) { setState({ s: 'error', msg: err.message }); }
  };
  if (state.s === 'done') return <p className={'nl-done' + (inline ? ' inline' : '')} role="status">You’re subscribed. The next issue goes to <strong>{email.trim().toLowerCase()}</strong>.</p>;
  return (
    <form className={'nl-form' + (inline ? ' inline' : '')} onSubmit={submit} noValidate>
      <div className="nl-hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label></div>
      <label htmlFor={id} className="nl-label">Email address</label>
      <div className="nl-row">
        <input id={id} className="nl-input" type="email" required autoComplete="email" placeholder="you@example.com" value={email}
          onChange={(e) => { setEmail(e.target.value); if (state.s === 'error') setState({ s: 'idle' }); }}
          aria-invalid={state.s === 'error' || undefined} aria-describedby={state.s === 'error' ? id + '-err' : undefined} />
        <button type="submit" className="nl-btn" disabled={state.s === 'busy'} aria-busy={state.s === 'busy' || undefined}>{state.s === 'busy' ? 'Subscribing…' : 'Subscribe'}</button>
      </div>
      {state.s === 'error' && <p id={id + '-err'} className="nl-err" role="alert">{state.msg}</p>}
    </form>
  );
}

// the card at the end of the article and on /newsletter
export function NewsletterBlock({ source = 'article', title = 'The Design Tales newsletter', headingLevel = 2 }) {
  const H = `h${headingLevel}`;
  return (
    <section className="nl-block" aria-labelledby="nl-h">
      <H id="nl-h">{title}</H>
      <p>{BLURB}</p>
      <SignupForm source={source} />
    </section>
  );
}

// the footer on the article and the handbooks
// with form, the same newsletter card as everywhere else sits above the footer line (2026-12-27; before, a small inline
// form inside the footer). The article passes form={false}: it places the card itself.
export function SiteFooter({ source = 'footer', form = true }) {
  return (
    <>
      {form && <NewsletterBlock source={source} />}
      <footer className="nl-foot">
        <div className="nl-foot-text">
          <a href="/" className="nl-foot-home">Design Tales</a>
          <span>By Paul Elite · {form && <><a href="/newsletter">What’s in the newsletter</a> · </>}<a href="/glossary">Glossary</a> · <a href="/help">Help</a></span>
        </div>
      </footer>
    </>
  );
}
