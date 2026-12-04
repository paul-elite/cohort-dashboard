import React, { useEffect } from 'react';
import { TIMELINE } from './timeline.js';
import { BOOKS } from '../guide/books.js';
import { TOC } from '../guide/toc.js';
import '../guide/guide.css';
import './timeline.css';

/* cohort.paulelite.com/timeline: the six sessions in order, then every handbook chapter, linked. In the handbooks'
   article template. Its words live in timeline.js; chapter lists come from the handbooks themselves (toc.js). */

const bookOf = (slug) => BOOKS.find((b) => b.slug === slug);
const day = (k) => new Date(k + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

export default function Timeline() {
  useEffect(() => { document.title = `${TIMELINE.title} · AI for Designers`; }, []);
  const total = TOC.reduce((n, b) => n + b.chapters.length, 0);
  return (
    <main className="ar">
      <div className="ar-topbar">
        <a href="/" className="ar-back">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 5 3.5 9.5 8 14" /><path d="M3.5 9.5H15a5.5 5.5 0 0 1 0 11h-4" /></svg>
          Back
        </a>
      </div>
      <div className="ar-wrap">
        <article className="ar-article tl">
          <h1 className="ar-title">{TIMELINE.title}</h1>
          <span className="ar-date">AI for Designers · {TIMELINE.sessions.length} sessions</span>
          <p>{TIMELINE.intro}</p>

          <ol className="tl-list">
            {TIMELINE.sessions.map((s, i) => (
              <li key={i} className="tl-item" data-type={s.type.toLowerCase()}>
                <span className="tl-dot" aria-hidden="true" />
                <div className="tl-meta">
                  <span className="tl-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="tl-type">{s.type}</span>
                  <span className="tl-when">{s.date ? `${day(s.date)}${s.time ? ` · ${s.time}` : ''}` : 'Date to come'}</span>
                </div>
                <h2 className="tl-title">{s.title}</h2>
                <ul className="tl-topics">{s.topics.map((t) => <li key={t}>{t}</li>)}</ul>
                {(s.books.length > 0 || s.recording) && (
                  <div className="tl-links">
                    {s.books.map(bookOf).filter(Boolean).map((b) => (
                      <a key={b.slug} href={b.paths[0]} className="tl-chip"><span aria-hidden="true">{b.glyph}</span>{b.name}</a>
                    ))}
                    {s.recording && <a href={s.recording} className="tl-chip tl-rec">▶ Recording</a>}
                  </div>
                )}
              </li>
            ))}
          </ol>

          <h2 className="tl-h">Handbooks</h2>
          <p>Six handbooks, {total} chapters. Every chapter ends with a prompt to copy into your AI tools.</p>
          <div className="tl-books">
            {TOC.map((b) => {
              const book = bookOf(b.slug);
              const href = book ? book.paths[0] : `/${b.slug}`;
              return (
                <section key={b.slug} className="tl-book">
                  <h3><a href={href}>{b.name}</a></h3>
                  <ol>{b.chapters.map((c) => <li key={c.id}><a href={`${href}#${c.id}`}>{c.title}</a></li>)}</ol>
                </section>
              );
            })}
          </div>

          <p className="ar-end">Part of the <a href="/">AI for Designers</a> cohort. <a href="https://selar.com/7x516z4bo7">Join it</a>.</p>
        </article>
      </div>
    </main>
  );
}
