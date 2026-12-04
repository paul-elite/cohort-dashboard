import React, { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../supabase.js';
import { NAME, SECTIONS, DISCOUNT, SELAR } from '../register/copy.js';
import '../guide/guide.css';
import './letter.css';

/* A letter for your boss (the user, 2026-11-30: "lets have something like 'letter for your boss' from
   animations.dev and aiforui"; neither site shows one while its course is closed, so this is our own). At
   cohort.paulelite.com/letter, in the handbooks' article template: a few fields, and a letter asking an employer
   to pay for the cohort that fills itself in as you type, with the cohort's real dates and price. Copy it, or
   open it in your email. Everything it says about the cohort is read from the front page's own words (copy.js),
   the admin's Settings and the price on Bachs, so it can't drift from what the page promises. */

// what an employer cares about: the work skills and the work you'd bring back. Left out on purpose: earning on
// your own, finding employers, your own portfolio, and the class files (said in a sentence of their own)
const outcomes = (SECTIONS.find((s) => s.id === 'programme')?.facts || []).filter(([a]) => !/^Earn/.test(a));
const leaveWith = (SECTIONS.find((s) => s.title === 'Work, not notes.')?.list || []).filter((l) => !/employers|portfolio|prompts/i.test(l));
const longDay = (k) => new Date(k + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const money = (a, c) => { try { return new Intl.NumberFormat(c === 'NGN' ? 'en-NG' : 'en-US', { style: 'currency', currency: c, maximumFractionDigits: 0 }).format(Number(a)); } catch { return `${c} ${a}`; } };

export default function Letter() {
  const [cohort, setCohort] = useState(() => {
    const none = { name: NAME, start: null, close: null, price: '' };
    try { return { ...none, ...JSON.parse(localStorage.getItem('cohort-front')) }; } catch { return none; }
  });
  const [price, setPrice] = useState('');
  const [v, setV] = useState({ you: '', boss: '', team: '', why: '' });
  const set = (k) => (e) => setV((o) => ({ ...o, [k]: e.target.value }));

  useEffect(() => {
    document.title = `A letter for your boss · ${cohort.name}`;
    supabase.from('settings').select('programme_name, start_date, close_date, price').eq('id', 1).maybeSingle()
      .then(({ data }) => { if (data) setCohort((o) => ({ ...o, name: data.programme_name || NAME, start: data.start_date || null, close: data.close_date || null, price: data.price || '' })); });
    fetch('/api/pay/info').then((r) => r.json()).then((j) => {
      const p = j.data;
      if (!p?.ready) return;
      const reg = DISCOUNT.regular[p.currency];
      const now = money(p.amount, p.currency) + (reg && Number(p.amount) < reg ? ` (discounted from ${money(reg, p.currency)})` : '');
      setPrice([now, ...(p.other || []).map((o) => money(o.amount, o.currency))].join(', or '));
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cost = price || cohort.price || '[the price]';
  const when = cohort.start ? `It starts on ${longDay(cohort.start)}` : 'The next cohort’s dates are on the course page';
  const deadline = cohort.close ? `, and registration closes on ${longDay(cohort.close)}` : '';

  const letter = useMemo(() => {
    const boss = v.boss.trim() || '[their name]';
    const you = v.you.trim() || '[your name]';
    const team = v.team.trim();
    const why = v.why.trim() || `We’re using more AI in our design work, and I’d like to learn to do it properly rather than by trial and error, so that ${team ? `the ${team} team` : 'our team'} gets the benefit too.`;
    return [
      `Hi ${boss},`,
      `I’d like to take ${cohort.name}, a two-week live cohort that teaches designers to design, build and automate with AI. I’m asking whether the company could cover the cost.`,
      `Why it matters for us: ${why}`,
      ['By the end of it I’ll be able to:', ...outcomes.map(([a, b]) => `- ${a}: ${b.charAt(0).toLowerCase()}${b.slice(1)}`)].join('\n'),
      ['And I’ll come back with:', ...leaveWith.map((l) => `- ${l.charAt(0).toLowerCase()}${l.slice(1)}`)].join('\n'),
      `I’ll share the prompts, workflows and templates from the course with ${team ? `the ${team} team` : 'the team'}, so it isn’t only me who benefits.`,
      `The time: six live online sessions over two weeks (four classes and two practicals), plus assignments. ${when}${deadline}.`,
      `The cost: ${cost} for the whole cohort, including the live sessions, assignment reviews, the community, six handbooks and a certificate of completion.`,
      'The full programme is at https://cohort.paulelite.com. I’m happy to talk it through.',
      `Thank you,\n${you}`,
    ].join('\n\n');
  }, [v, cohort, cost, when, deadline]);
  const subject = `Request: ${cohort.name}${cohort.start ? `, starting ${longDay(cohort.start)}` : ''}`;

  // copying, with a moment of "Copied"; where the clipboard isn't available the letter is selected instead
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const text = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(letter); } catch {
      const el = text.current; if (el) { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
      return;
    }
    setCopied(true); clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(false), 1600);
  };
  const mail = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(letter)}`;

  return (
    <main className="ar">
      <div className="ar-topbar">
        <a href="/" className="ar-back">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 5 3.5 9.5 8 14" /><path d="M3.5 9.5H15a5.5 5.5 0 0 1 0 11h-4" /></svg>
          Back
        </a>
      </div>
      <div className="ar-wrap">
        <article className="ar-article lt">
          <h1 className="ar-title">A letter for your boss</h1>
          <span className="ar-date">{cohort.name} · for when your company could pay</span>
          <p>Many companies have a budget for training and are glad to spend it on something their team will use. Fill in the few details below and the letter writes itself, with the cohort’s dates and price already in it. Then copy it, or open it in your email, and change anything you like.</p>

          <form className="lt-fields" onSubmit={(e) => e.preventDefault()}>
            <label><span>Your name</span><input value={v.you} onChange={set('you')} autoComplete="name" placeholder="Ada Obi" /></label>
            <label><span>Your manager’s first name</span><input value={v.boss} onChange={set('boss')} placeholder="Tolu" /></label>
            <label><span>Your team <em>(optional)</em></span><input value={v.team} onChange={set('team')} placeholder="product design" /></label>
            <label className="lt-wide"><span>How it would help your work <em>(optional)</em></span><textarea value={v.why} onChange={set('why')} rows={3} placeholder="We’re about to redesign the onboarding, and I want to prototype it in code instead of handing over static screens." /></label>
          </form>

          <div className="lt-letter">
            <div className="lt-head">
              <span>Subject: {subject}</span>
              <div className="lt-actions">
                <button type="button" className="gd-copy" onClick={copy} data-done={copied || undefined}>
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {copied ? <path d="m3.5 8.5 3 3 6-7" /> : <><rect x="5.5" y="5.5" width="8" height="8" rx="2" /><path d="M10.5 3.5v-.5a1 1 0 0 0-1-1H3.5a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h.5" /></>}
                  </svg>
                  <span aria-live="polite">{copied ? 'Copied' : 'Copy letter'}</span>
                </button>
                <a className="gd-copy" href={mail}>
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="3.5" width="12" height="9" rx="1.5" /><path d="m2.5 4.5 5.5 4 5.5-4" /></svg>
                  <span>Open in email</span>
                </a>
              </div>
            </div>
            <div className="lt-body" ref={text}>{letter}</div>
          </div>

          <p className="ar-end">Written for the <a href="/">{cohort.name}</a> cohort. <a href={SELAR}>Join it</a>.</p>
        </article>
      </div>
    </main>
  );
}
