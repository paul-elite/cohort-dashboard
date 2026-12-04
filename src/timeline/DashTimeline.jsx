import React from 'react';
import { Block } from '../Workspace.jsx';
import { TIMELINE } from './timeline.js';
import { BOOKS } from '../guide/books.js';
import { TOC } from '../guide/toc.js';

/* The cohort timeline inside the dashboard (the user, 2026-12-03: "lets have the 404 and timeline pages").
   Same words as the public /timeline page (src/timeline/timeline.js), in the dashboard's own style. */
const bookOf = (slug) => BOOKS.find((b) => b.slug === slug);
const day = (k) => new Date(k + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

export default function DashTimeline() {
  const total = TOC.reduce((n, b) => n + b.chapters.length, 0);
  return (
    <>
      <Block id="blk-timeline" title={TIMELINE.title} desc={TIMELINE.intro} wide>
        <ol className="dtl-list">
          {TIMELINE.sessions.map((s, i) => (
            <li key={i} className="dtl-item" data-type={s.type.toLowerCase()}>
              <span className="dtl-dot" aria-hidden="true" />
              <div className="dtl-meta">
                <span className="dtl-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="dtl-type">{s.type}</span>
                <span>{s.date ? `${day(s.date)}${s.time ? ` · ${s.time}` : ''}` : 'Date to come'}</span>
              </div>
              <h3 className="dtl-title">{s.title}</h3>
              <ul className="dtl-topics">{s.topics.map((t) => <li key={t}>{t}</li>)}</ul>
              {(s.books.length > 0 || s.recording) && (
                <div className="dtl-links">
                  {s.books.map(bookOf).filter(Boolean).map((b) => (
                    <a key={b.slug} href={b.paths[0]} className="dtl-chip"><span aria-hidden="true">{b.glyph}</span>{b.name}</a>
                  ))}
                  {s.recording && <a href={s.recording} className="dtl-chip">▶ Recording</a>}
                </div>
              )}
            </li>
          ))}
        </ol>
      </Block>
      <Block id="blk-timeline-books" title="Handbooks" desc={`Six handbooks, ${total} chapters. Every chapter ends with a prompt to copy into your AI tools.`} wide>
        <div className="dtl-books">
          {TOC.map((b) => {
            const book = bookOf(b.slug);
            const href = book ? book.paths[0] : `/${b.slug}`;
            return (
              <section key={b.slug} className="dtl-book">
                <h4><a href={href}>{b.name}</a></h4>
                <ol>{b.chapters.map((c) => <li key={c.id}><a href={`${href}#${c.id}`}>{c.title}</a></li>)}</ol>
              </section>
            );
          })}
        </div>
      </Block>
    </>
  );
}
