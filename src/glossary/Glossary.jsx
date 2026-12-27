import React, { useEffect, useMemo, useState } from 'react';
import '../guide/guide.css';
import '../article/article.css';
import '../newsletter/newsletter.css';
import '../help/help.css';
import './glossary.css';
import SiteTop from '../article/SiteTop.jsx';
import { SiteFooter } from '../newsletter/Signup.jsx';
import { TERMS } from './terms.js';

/* /glossary (2026-12-27): design words in plain language, A to Z, from src/glossary/terms.js. Each word has its own
   address (/glossary#slug) and its heading links to it, so a word can be shared or linked from an essay. The field
   narrows the list by a word, its other names or its definition. */
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const SORTED = [...TERMS].sort((a, b) => a.term.localeCompare(b.term));
const bySlug = Object.fromEntries(TERMS.map((t) => [t.slug, t]));

export default function Glossary() {
  const [q, setQ] = useState('');
  useEffect(() => { document.title = 'Glossary · Design Tales'; }, []);
  // a link to /glossary#word lands on that word (the page builds after load, so the browser's own jump has nothing to hit)
  useEffect(() => {
    const go = () => { const el = location.hash && document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView({ block: 'start' }); };
    go();
    addEventListener('hashchange', go);
    return () => removeEventListener('hashchange', go);
  }, []);
  const shown = useMemo(() => {
    const k = norm(q);
    return k ? SORTED.filter((t) => norm([t.term, ...(t.also || []), ...t.def].join(' ')).includes(k)) : SORTED;
  }, [q]);
  const letters = [...new Set(shown.map((t) => t.term[0].toUpperCase()))];
  return (
    <main className="ar hl gl">
      <SiteTop />
      <div className="ar-wrap">
        <article className="ar-article">
          <h1 className="ar-title">Glossary</h1>
          <span className="ar-date">Design words in plain language · {TERMS.length} {TERMS.length === 1 ? 'word' : 'words'} so far</span>
          <div className="gl-tools">
            <label htmlFor="gl-q" className="nl-label">Find a word</label>
            <input id="gl-q" className="hl-input" type="search" placeholder="Find a word" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
            {letters.length > 0 && (
              <nav className="gl-letters" aria-label="Jump to a letter">
                {letters.map((l) => <a key={l} href={'#gl-' + l}>{l}</a>)}
              </nav>
            )}
          </div>
          {!shown.length && <p className="hl-note" role="status">No word matches “{q.trim()}” yet. <a href="/help?topic=idea#feedback">Ask for it</a></p>}
          {letters.map((l) => (
            <section key={l} id={'gl-' + l} className="gl-letter" aria-label={l}>
              <span className="gl-mark" aria-hidden="true">{l}</span>
              <dl>
                {shown.filter((t) => t.term[0].toUpperCase() === l).map((t) => (
                  <div key={t.slug} id={t.slug} className="gl-term">
                    <dt><a href={'#' + t.slug}>{t.term}</a></dt>
                    <dd>
                      {t.also?.length > 0 && <p className="gl-also">Also called {t.also.join(', ').toLowerCase()}</p>}
                      {t.def.map((p, i) => <p key={i}>{p}</p>)}
                      {t.see?.length > 0 && <p className="gl-see">See also {t.see.filter((s) => bySlug[s]).map((s, i) => <React.Fragment key={s}>{i > 0 && ', '}<a href={'#' + s}>{bySlug[s].term}</a></React.Fragment>)}</p>}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
          <p className="gl-ask">Missing a word? <a href="/help?topic=idea#feedback">Tell us</a> and we’ll add it.</p>
          <SiteFooter source="glossary" />
        </article>
      </div>
    </main>
  );
}
