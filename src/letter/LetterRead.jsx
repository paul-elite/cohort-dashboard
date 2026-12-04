import React, { useEffect } from 'react';
import Logo from '../Logo.jsx';
import { Roll } from '../article/Article.jsx';
import { SELAR } from '../register/copy.js';
import { SUBJECT, letterParts, namesFromPath } from './letterText.js';
import '../guide/guide.css';
import '../article/article.css';
import './letter.css';

/* The employer's copy of "A letter for your boss" (the user, 2026-12-04): the link someone copies on /letter is made
   for their name and their boss's, /letter/for/Ada+Balogun/Tolu+Adeyemi. Their employer opens it, reads the letter from Paul about them, and at the
   end is asked to pay for the place, on Selar. Not indexed: each page is one person's. */
export default function LetterRead() {
  const { name, boss } = namesFromPath(location.pathname);
  const first = name.split(/\s+/)[0] || 'them';
  useEffect(() => {
    document.title = name ? `${name} would like to join Design Tales 3.0` : SUBJECT;
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m);
    return () => m.remove();
  }, [name]);
  const parts = letterParts(name, { boss, forReader: true });
  const body = parts.slice(0, -1), signOff = parts[parts.length - 1];
  return (
    <main className="ar dt">
      <div className="ar-topbar">
        <a href="/" className="ar-back ar-logo" aria-label="Design Tales, home"><Logo height={36} /></a>
      </div>
      <div className="ar-wrap">
        <article className="ar-article dt-article lt lr">
          <span className="ar-date">A letter from Paul Elite</span>
          <h1 className="ar-title lr-title">{SUBJECT}</h1>
          <div className="lt-letter lr-letter">
            <div className="lt-body">{body.join('\n\n')}{'\n\n'}{signOff}</div>
            <div className="lr-cta">
              <p>Cover {name ? `${first}’s` : 'their'} place for $80, or ₦100,000. Early access is 33% off until Sunday 6 December 2026.</p>
              <div className="lr-actions">
                <a href={SELAR} className="dt-btn"><Roll>{name ? `Pay for ${first}’s place` : 'Pay for the place'}</Roll></a>
                <a href="/" className="lr-more">See the full programme</a>
              </div>
            </div>
          </div>
          <p className="ar-end"><a href="/">Design Tales 3.0</a></p>
        </article>
      </div>
    </main>
  );
}
