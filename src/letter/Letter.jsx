import Logo from '../Logo.jsx';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SELAR } from '../register/copy.js';
import '../guide/guide.css';
import './letter.css';

/* A letter for your boss (first made 2026-11-30, after animations.dev and aiforui). At cohort.paulelite.com/letter,
   in the handbooks' article template. Since 2026-12-04 it asks only for the reader's name and the letter comes from
   Paul to their employer, with Design Tales 3.0's dates and six topics. Copy it, or open it in your email. */

// the six topics, one line each in the article's terms (src/timeline/timeline.js holds the same scope)
const SCOPE = [
  ['Prompt Engineering', 'detailed prompts and the right context, so AI follows a design direction'],
  ['Design Systems with AI', 'systems built for human and agent team members, for consistent results and less clean-up'],
  ['Product Life Cycle', 'taking a product from idea to shipped: user feedback, integrations, deployment, Git, pricing and data'],
  ['AI Literacy', 'how agents, tokens, skills, MCPs and SDKs work, where their limits lie, and building products with AI inside them'],
  ['UI Motion and Presenting Work', 'meaningful animation, and presenting design decisions so their value is clear'],
  ['Design Better with AI', 'AI across research, ideation, prototyping and delivery, and what good design is'],
];

export default function Letter() {
  const [you, setYou] = useState('');
  useEffect(() => { document.title = 'A letter for your boss · Design Tales 3.0'; }, []);

  // the letter comes from Paul, about the person who asks for it (the user, 2026-12-04: "the letter for boss should
  // require only name and should come from me"). Dates and topics are the current cohort's; the fee is not
  // written in, because it lives on the Selar page (with the early-access discount), which the letter links to.
  const letter = useMemo(() => {
    const who = you.trim() || '[your name]';
    const first = who.split(/\s+/)[0];
    return [
      'Hello,',
      `I’m Paul Elite, and I run Design Tales, a live cohort on building better software with AI for designers, developers and anyone else who works on the product interface. ${who} would like to join Design Tales 3.0 this December, and I’m writing to ask whether your company could cover the fee.`,
      ['Over the two weeks we cover six topics:', ...SCOPE.map(([a, b]) => `- ${a}: ${b}`)].join('\n'),
      `Whether ${first} designs, codes or does a bit of both, they will come back able to bring AI into their everyday work, from research and prototyping through to building and shipping, with workflows the rest of the team can pick up too.`,
      'The time: six live online sessions from Wednesday 9 to Sunday 20 December 2026. Wednesdays are theory classes; on Saturdays and Sundays we build products live in session.',
      `The fee is $80, or ₦100,000, and early access is 33% off until Sunday 6 December 2026. Registration is here: ${SELAR}.`,
      'The full programme is at https://cohort.paulelite.com. If you have any questions, I’m happy to answer them.',
      'Kind regards,\nPaul Elite\nDesign Tales · cohort.paulelite.com',
    ].join('\n\n');
  }, [you]);
  const subject = 'Request to join Design Tales 3.0: Building Better Software with AI';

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
        <a href="/" className="ar-back ar-logo" aria-label="Design Tales, home"><Logo height={36} /></a>
      </div>
      <div className="ar-wrap">
        <article className="ar-article lt">
          <h1 className="ar-title">A letter for your boss</h1>
          <span className="ar-date">Design Tales 3.0 · for when your company could pay</span>
          <p>Many companies have a budget for training and are glad to spend it on something their team will use. Add your name and you get a letter from me to your employer, with the cohort’s dates and what it covers already in it. Copy it, or open it in your email and send it on.</p>

          <form className="lt-fields" onSubmit={(e) => e.preventDefault()}>
            <label className="lt-wide"><span>Your name</span><input value={you} onChange={(e) => setYou(e.target.value)} autoComplete="name" placeholder="Ada Balogun" /></label>
          </form>

          <div className="lt-letter">
            <div className="lt-head">
              <span>Subject: {subject}</span>
            </div>
            <div className="lt-body" ref={text}>{letter}</div>
            <div className="lt-foot">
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
          </div>

          <p className="ar-end"><a href="/">Design Tales 3.0</a></p>
        </article>
      </div>
    </main>
  );
}
