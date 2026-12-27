import React, { useEffect, useId, useState } from 'react';
import { problem } from '../validate.js';
import '../guide/guide.css';
import '../article/article.css';
import '../newsletter/newsletter.css';
import './help.css';
import SiteTop from '../article/SiteTop.jsx';
import { call } from './api.js';

/* /help (2026-12-26, the user: "implement a help and faqs section including this. there should also be where people
   can leave feedback"). Questions in groups, each one a <details> so the page works without script and a link to
   #its-id opens it; then the feedback form (worker/account.js keeps the messages and emails the organiser).
   Every answer here states what the site actually does: check it against the Worker before changing one. */

const A = ({ href, children }) => <a href={href}>{children}</a>;
const FAQS = [
  { group: 'Your account', items: [
    { id: 'sign-in', q: 'How do I sign in?', a: <>Go to <A href="/dashboard">your dashboard</A> and continue with Google, or type your email and we’ll send a sign-in link. Use the address you joined with. The link works once, within 15 minutes, and you stay signed in on that device for 30 days.</> },
    { id: 'no-link', q: 'The sign-in link didn’t arrive', a: <>Check spam first: it comes from signin@mail.paulelite.com. A link is only sent to an address that has a place in a cohort, so if nothing comes you may have joined with a different address. Try that one, or sign in with Google. If you no longer use the address you joined with, <A href="/change-email">change your email</A>.</> },
    { id: 'change-email', q: 'How do I change my email?', a: <>On the <A href="/change-email">Change your email</A> page. Type the new address, open the link we send and confirm it. Your sign-in, class emails, profile, recordings, free class, reading subscription and newsletter all move to the new address, and the old one stops signing in. Receipts from our payment provider may still go to the address you paid with.</> },
    { id: 'old-inbox', q: 'I can’t open my old inbox any more', a: <>If you’re still signed in on a device, open <A href="/change-email">Change your email</A> there: only the new address needs confirming. If you’re signed out everywhere, <A href="#feedback">leave us a message</A> with both addresses and we’ll check with you and change it by hand.</> },
    { id: 'name-photo', q: 'How do I change my name or photo?', a: <>Open <A href="/dashboard/profile">your profile</A> on the dashboard. The name and photo you set there are what the dashboard shows for you.</> },
  ] },
  { group: 'The cohort', items: [
    { id: 'join', q: 'How do I join the cohort?', a: <>Read <A href="/cohort">about the cohort</A>, then <A href="/join">join and pay</A>. Once your payment lands you get a welcome email, and your dashboard opens with the address you paid with.</> },
    { id: 'classes', q: 'Where do classes happen?', a: <>Live on Google Meet. The link is on your dashboard, and on class day we email it to you with a calendar invitation.</> },
    { id: 'calendar', q: 'Can I add a class to my calendar?', a: <>Yes. On the dashboard, choose Save date on a session and we email you a calendar invitation you can accept in Gmail or your calendar app.</> },
    { id: 'missed', q: 'I missed a class. Is it recorded?', a: <>Yes. After each class its recording and notes go up on your dashboard, under Recordings and Resources.</> },
    { id: 'free-class', q: 'I was in an earlier cohort. What do I get?', a: <>Past students can pick one class of the current cohort and attend it free. <A href="/free-class">Pick your free class</A></> },
  ] },
  { group: 'Reading and the newsletter', items: [
    { id: 'free', q: 'What can I read for free?', a: <>Every essay and the opening chapter of every field guide, with no account. A subscription ($3.99 a month or $29.99 a year) opens every chapter of every guide. Cohort students get every guide with their place.</> },
    { id: 'billing', q: 'How do I cancel, change my card or see invoices?', a: <>Sign in, open <A href="/subscribe">Subscribe</A> and choose Manage billing. There is no free trial: you’re charged when you subscribe and on each renewal, and if you cancel you keep reading until the period ends. Cohort payments are listed under Billing in <A href="/dashboard/profile">your profile</A>.</> },
    { id: 'unsubscribe', q: 'How do I stop the newsletter?', a: <>Every issue has an unsubscribe link at the bottom. One click and you’re off the list.</> },
    { id: 'newsletter-email', q: 'Can I get the newsletter at a different address?', a: <>Yes. <A href="/change-email">Change your email</A> moves your newsletter subscription too, or you can simply <A href="/newsletter">sign up</A> with the new address.</> },
  ] },
];

const TOPICS = [['question', 'A question'], ['problem', 'Something’s broken'], ['idea', 'An idea'], ['email', 'My email'], ['other', 'Something else']];

function Feedback() {
  const id = useId();
  const first = new URLSearchParams(location.search).get('topic');
  const [topic, setTopic] = useState(TOPICS.some(([k]) => k === first) ? first : 'question');
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [state, setState] = useState({ s: 'idle' });
  // a signed-in person's address is filled in for them, so a reply has somewhere to go
  useEffect(() => { call('/api/account').then((d) => { if (d?.email) setEmail((v) => v || d.email); }).catch(() => {}); }, []);
  const submit = async (e) => {
    e.preventDefault();
    const bad = problem(e.currentTarget); if (bad) return setState({ s: 'error', msg: bad });
    setState({ s: 'busy' });
    try { await call('/api/feedback', { topic, message, name, email, website, page: document.referrer ? new URL(document.referrer).pathname : location.pathname }); setState({ s: 'done' }); }
    catch (err) { setState({ s: 'error', msg: err.message }); }
  };
  if (state.s === 'done') return (
    <div className="hl-card" role="status">
      <p><mark>Thank you. Your message is with us.</mark></p>
      <p>{email.trim() ? `If it needs an answer, we’ll reply to ${email.trim().toLowerCase()}.` : 'You didn’t leave an email, so we can’t reply, but we read every message.'}</p>
      <p><button type="button" className="dt-btn ghost" onClick={() => { setMessage(''); setState({ s: 'idle' }); }}>Send another</button></p>
    </div>
  );
  return (
    <form className="hl-card hl-form" onSubmit={submit} noValidate>
      <div className="nl-hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label></div>
      <fieldset className="hl-topics">
        <legend>What is it about?</legend>
        <div>{TOPICS.map(([k, label]) => (
          <label key={k} className="hl-chip"><input type="radio" name={id + '-topic'} value={k} checked={topic === k} onChange={() => setTopic(k)} /><span>{label}</span></label>
        ))}</div>
      </fieldset>
      <div className="hl-field">
        <label htmlFor={id + '-m'}>Your message</label>
        <textarea id={id + '-m'} className="hl-input hl-area" data-missing="Write your message first." required minLength={5} maxLength={4000} rows={5}
          placeholder={topic === 'email' ? 'The email you use now, and the one you want to change to.' : 'Tell us what happened, or what you’d like to see.'}
          value={message} onChange={(e) => { setMessage(e.target.value); if (state.s === 'error') setState({ s: 'idle' }); }} />
      </div>
      <div className="hl-two">
        <div className="hl-field"><label htmlFor={id + '-n'}>Name <span>optional</span></label><input id={id + '-n'} className="hl-input" autoComplete="name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="hl-field"><label htmlFor={id + '-e'}>Email <span>optional, for a reply</span></label><input id={id + '-e'} className="hl-input" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      </div>
      {state.s === 'error' && <p className="nl-err" role="alert">{state.msg}</p>}
      <div className="hl-actions"><button type="submit" className="dt-btn" disabled={state.s === 'busy'} aria-busy={state.s === 'busy' || undefined}>{state.s === 'busy' ? 'Sending…' : 'Send message'}</button></div>
    </form>
  );
}

export default function Help() {
  useEffect(() => { document.title = 'Help and FAQs · Design Tales'; }, []);
  // a link to /help#change-email opens that question; #feedback scrolls to the form (the page builds after load)
  useEffect(() => {
    const go = () => {
      const el = location.hash && document.getElementById(location.hash.slice(1));
      if (!el) return;
      if (el.tagName === 'DETAILS') el.open = true;
      el.scrollIntoView({ block: 'start' });
    };
    go();
    addEventListener('hashchange', go); // a link on this page to another question
    return () => removeEventListener('hashchange', go);
  }, []);
  return (
    <main className="ar hl">
      <SiteTop />
      <div className="ar-wrap">
        <article className="ar-article">
          <h1 className="ar-title">Help and FAQs</h1>
          <span className="ar-date">Answers to the common questions, and a way to reach us</span>
          <div className="hl-quick">
            <a href="/change-email"><b>Change your email</b><span>Move your account to another address</span></a>
            <a href="#feedback"><b>Leave feedback</b><span>A question, a problem or an idea</span></a>
            <a href="/glossary"><b>Glossary</b><span>Design words in plain language</span></a>
          </div>
          {FAQS.map((g) => (
            <section key={g.group} className="hl-group">
              <h2>{g.group}</h2>
              {g.items.map((f) => (
                <details key={f.id} id={f.id} className="hl-q">
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </section>
          ))}
          <section id="feedback" className="hl-group">
            <h2>Leave feedback</h2>
            <p>Didn’t find your answer, hit a problem, or have an idea for Design Tales? Write to us here. Paul reads every message.</p>
            <Feedback />
          </section>
          <p className="ar-end"><a href="/">Design Tales</a></p>
        </article>
      </div>
    </main>
  );
}
