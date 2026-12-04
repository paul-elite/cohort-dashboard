import Logo from '../Logo.jsx';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SUBJECT, letterParts, linkFor } from './letterText.js';
import '../guide/guide.css';
import './letter.css';

/* A letter for your boss (first made 2026-11-30, after animations.dev and aiforui). At cohort.paulelite.com/letter,
   in the handbooks' article template. Since 2026-12-04 it asks only for the reader's name and the letter comes from
   Paul to their employer, with Design Tales 3.0's dates and six topics. Copy it, or copy a link made for that name
   (/letter/for/<name>, LetterRead.jsx) for the employer to read it and pay. */

export default function Letter() {
  const [you, setYou] = useState('');
  const [boss, setBoss] = useState('');
  useEffect(() => { document.title = 'A letter for your boss · Design Tales 3.0'; }, []);

  // the words live in letterText.js, shared with the page the employer reads (/letter/for/<name>)
  const letter = useMemo(() => letterParts(you, { boss }).join('\n\n'), [you, boss]);
  const subject = SUBJECT;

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
  // a link made for this name: the employer opens it and reads the letter, with a button to pay at the end
  // (the user, 2026-12-04: "the letter for your boss should show copy link instead of open in email")
  const [linked, setLinked] = useState(false);
  const field = useRef(null);
  const copyLink = async () => {
    if (!you.trim()) { field.current?.focus(); return; }
    try { await navigator.clipboard.writeText(linkFor(you, boss)); } catch { window.prompt('Copy this link', linkFor(you, boss)); return; }
    setLinked(true); clearTimeout(timer.current); timer.current = setTimeout(() => setLinked(false), 1600);
  };

  return (
    <main className="ar">
      <div className="ar-topbar">
        <a href="/" className="ar-back ar-logo" aria-label="Design Tales, home"><Logo height={36} /></a>
      </div>
      <div className="ar-wrap">
        <article className="ar-article lt">
          <h1 className="ar-title">A letter for your boss</h1>
          <span className="ar-date">Design Tales 3.0 · for when your company could pay</span>
          <p>Many companies have a budget for training and are glad to spend it on something their team will use. Add your name and your boss’s, and you get a letter from me to them, with the cohort’s dates and what it covers already in it. Copy the letter, or copy a link made for you: your employer opens it, reads the letter and can pay for your place right there.</p>

          <form className="lt-fields" onSubmit={(e) => e.preventDefault()}>
            <label><span>Your name</span><input ref={field} value={you} onChange={(e) => setYou(e.target.value)} autoComplete="name" placeholder="Ada Balogun" /></label>
            <label><span>Your boss’s name</span><input value={boss} onChange={(e) => setBoss(e.target.value)} autoComplete="off" placeholder="Tolu Adeyemi" /></label>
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
                <button type="button" className="gd-copy" onClick={copyLink} data-done={linked || undefined} title={you.trim() ? linkFor(you, boss) : 'Add your name first'}>
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {linked ? <path d="m3.5 8.5 3 3 6-7" /> : <><path d="M6.8 9.2a2.6 2.6 0 0 0 3.7 0l2-2a2.6 2.6 0 0 0-3.7-3.7l-.6.6" /><path d="M9.2 6.8a2.6 2.6 0 0 0-3.7 0l-2 2a2.6 2.6 0 0 0 3.7 3.7l.6-.6" /></>}
                  </svg>
                  <span aria-live="polite">{linked ? 'Link copied' : 'Copy link'}</span>
                </button>
              </div>
            </div>
          </div>

          <p className="ar-end"><a href="/">Design Tales 3.0</a></p>
        </article>
      </div>
    </main>
  );
}
