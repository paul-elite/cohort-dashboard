import React, { useState } from 'react';
import { Block } from '../Workspace.jsx';
import { TIMELINE } from './timeline.js';
import { BOOKS } from '../guide/books.js';
import { TOC } from '../guide/toc.js';

/* The cohort timeline inside the dashboard (2026-12-03). Styled after Dan Hollick's technical, spec-sheet
   look (the user's reference): a measured ruler of the cohort's days with each session marked on it, then one
   row per session with monospaced labels, hairlines and crosshair corners. Same words as the public /timeline
   page (src/timeline/timeline.js). */
const bookOf = (slug) => BOOKS.find((b) => b.slug === slug);
const d = (k) => new Date(k + 'T12:00:00');
const wk = (k) => d(k).toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase();
const dm = (k) => d(k).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }).toUpperCase();

function Ruler({ sessions, hot, setHot }) {
  const dated = sessions.map((s, i) => ({ ...s, i })).filter((s) => s.date);
  if (dated.length < 2) return null;
  const first = d(dated[0].date), last = d(dated[dated.length - 1].date);
  const days = Math.round((last - first) / 864e5);
  const at = (k) => (Math.round((d(k) - first) / 864e5) / days) * 100;
  return (
    <div className="dtx-ruler" aria-hidden="true">
      <div className="dtx-ticks">{Array.from({ length: days + 1 }, (_, n) => <i key={n} style={{ left: (n / days) * 100 + '%' }} data-week={n % 7 === 0 || undefined} />)}</div>
      {dated.map((s) => (
        <button key={s.i} type="button" tabIndex={-1} className={'dtx-mark' + (hot === s.i ? ' on' : '')} data-type={s.type.toLowerCase()} style={{ left: at(s.date) + '%' }}
          onMouseEnter={() => setHot(s.i)} onMouseLeave={() => setHot(null)} onClick={() => document.getElementById('dtx-' + s.i)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>
          <span className="dtx-mark-n">{String(s.i + 1).padStart(2, '0')}</span>
        </button>
      ))}
      <div className="dtx-ends"><span>{dm(dated[0].date)}</span><span>{days + 1} DAYS</span><span>{dm(dated[dated.length - 1].date)}</span></div>
    </div>
  );
}

export default function DashTimeline() {
  const [hot, setHot] = useState(null);
  const total = TOC.reduce((n, b) => n + b.chapters.length, 0);
  return (
    <>
      <Block id="blk-timeline" title={TIMELINE.title} desc={TIMELINE.intro} wide>
        <div className="dtx">
          <p className="dtx-fig">FIG. 1 — THE COHORT, DAY BY DAY</p>
          <Ruler sessions={TIMELINE.sessions} hot={hot} setHot={setHot} />
          <ol className="dtx-rows">
            {TIMELINE.sessions.map((s, i) => (
              <li key={i} id={'dtx-' + i} className={'dtx-row' + (hot === i ? ' on' : '')} onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)}>
                <span className="dtx-x tl" aria-hidden="true" /><span className="dtx-x tr" aria-hidden="true" />
                <div className="dtx-meta">
                  <span className="dtx-num">{String(i + 1).padStart(2, '0')}</span>
                  <span>{s.type === 'Class' ? 'THEORY' : 'BUILD'}</span>
                  <span>{s.date ? `${wk(s.date)} ${dm(s.date)}` : 'DATE TBC'}</span>
                  {s.time && <span>{s.time.toUpperCase()}</span>}
                </div>
                <div className="dtx-main">
                  <h3>{s.title}</h3>
                  <ul>{s.topics.map((t) => <li key={t}>{t}</li>)}</ul>
                  {(s.books.length > 0 || s.recording) && (
                    <div className="dtx-links">
                      {s.books.map(bookOf).filter(Boolean).map((b) => <a key={b.slug} href={b.paths[0]}><span aria-hidden="true">{b.glyph}</span>{b.name}</a>)}
                      {s.recording && <a href={s.recording}>▶ Recording</a>}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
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
