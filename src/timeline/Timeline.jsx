import Logo from '../Logo.jsx';
import React, { useEffect, useMemo, useState } from 'react';
import { TIMELINE } from './timeline.js';
import { BOOKS } from '../guide/books.js';
import '../guide/guide.css';
import './timeline.css';

/* cohort.paulelite.com/timeline: the six sessions in order, then every handbook chapter, linked. In the handbooks'
   article template. Its words live in timeline.js; chapter lists come from the handbooks themselves (toc.js). */

const bookOf = (slug) => BOOKS.find((b) => b.slug === slug);
const day = (k) => new Date(k + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

/* The sessions on an actual calendar (the user, 2026-12-03: "lets have the timeline page in an actual calendar"):
   the cohort's month as a Monday-first grid, each session on its date; pick one to read what it covers. */
const keyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function Calendar({ sessions, sel, setSel }) {
  const dated = sessions.map((s, i) => ({ ...s, i })).filter((s) => s.date);
  const byDay = Object.fromEntries(dated.map((s) => [s.date, s]));
  const first = dated.length ? new Date(dated[0].date + 'T12:00:00') : new Date();
  const months = useMemo(() => {
    const ks = [...new Set(dated.map((s) => s.date.slice(0, 7)))];
    return ks.length ? ks : [keyOf(first).slice(0, 7)];
  }, [sessions]);
  const span = dated.length ? [dated[0].date, dated[dated.length - 1].date] : [];
  return months.map((m) => {
    const [y, mo] = m.split('-').map(Number);
    const start = new Date(y, mo - 1, 1, 12);
    const lead = (start.getDay() + 6) % 7;
    const days = new Date(y, mo, 0).getDate();
    const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, k) => new Date(y, mo - 1, k + 1, 12))];
    while (cells.length % 7) cells.push(null);
    return (
      <section key={m} className="tlc" aria-label={start.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}>
        <h3 className="tlc-month">{start.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h3>
        <div className="tlc-grid" role="grid">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d} className="tlc-dow" role="columnheader">{d}</span>)}
          {cells.map((d, k) => {
            if (!d) return <span key={k} className="tlc-cell tlc-empty" />;
            const key = keyOf(d); const s = byDay[key];
            const inCohort = span.length && key >= span[0] && key <= span[1];
            if (!s) return <span key={k} className={'tlc-cell' + (inCohort ? ' tlc-in' : '')}><span className="tlc-d">{d.getDate()}</span></span>;
            return (
              <button key={k} type="button" className={'tlc-cell tlc-in tlc-has' + (sel === s.i ? ' on' : '')} data-type={s.type.toLowerCase()} aria-pressed={sel === s.i} onClick={() => setSel(s.i)}>
                <span className="tlc-d">{d.getDate()}</span>
                <span className="tlc-tag">{String(s.i + 1).padStart(2, '0')} · {s.type === 'Class' ? 'Theory' : 'Build'}</span>
                <span className="tlc-title">{s.title}</span>
              </button>
            );
          })}
        </div>
      </section>
    );
  });
}

export default function Timeline() {
  const [sel, setSel] = useState(0);
  useEffect(() => { document.title = `${TIMELINE.title} · ${TIMELINE.cohort}`; }, []);
  return (
    <main className="ar">
      <div className="ar-topbar">
        <a href="/" className="ar-back ar-logo" aria-label="Design Tales, home"><Logo height={36} /></a>
      </div>
      <div className="ar-wrap">
        <article className="ar-article tl">
          <h1 className="ar-title">{TIMELINE.title}</h1>
          <span className="ar-date">{TIMELINE.cohort} · {TIMELINE.sessions.length} sessions</span>
          <p>{TIMELINE.intro}</p>

          <Calendar sessions={TIMELINE.sessions} sel={sel} setSel={setSel} />
          {(() => { const s = TIMELINE.sessions[sel]; if (!s) return null; return (
            <div className="tlc-detail" aria-live="polite">
              <div className="tl-meta">
                {s.icon && <img className="tl-ico" src={s.icon} width="16" height="16" alt="" />}
                <span className="tl-num">{String(sel + 1).padStart(2, '0')}</span>
                <span className="tl-type">{s.type === 'Class' ? 'Theory' : 'Build'}</span>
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
            </div>
          ); })()}

          {/* the scope of work, as on the front page and in the Design Tales article (2026-12-04) */}
          <h2 className="tl-h" id="scope">Scope of work</h2>
          <p>The six topics, in the order we take them, in the article&rsquo;s own words.</p>
          <ol className="tl-scope">
            {TIMELINE.sessions.map((s, i) => (
              <li key={s.title} className="tl-sc">
                <div className="tl-meta">
                  {s.icon && <img className="tl-ico" src={s.icon} width="16" height="16" alt="" />}
                  <span className="tl-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="tl-type">{s.type === 'Class' ? 'Theory' : 'Build'}</span>
                  <span className="tl-when">{s.date ? day(s.date) : 'Date to come'}</span>
                </div>
                <h3 className="tl-title">{s.title}</h3>
                {s.body.map((t, k) => <p key={k}>{t}</p>)}
                {s.books.length > 0 && (
                  <div className="tl-links">{s.books.map(bookOf).filter(Boolean).map((b) => (
                    <a key={b.slug} href={b.paths[0]} className="tl-chip"><span aria-hidden="true">{b.glyph}</span>{b.name}</a>
                  ))}</div>
                )}
              </li>
            ))}
          </ol>

          <p className="ar-end">Part of the <a href="/">Design Tales 3.0</a> cohort. <a href="https://selar.com/7x516z4bo7">Join it</a>.</p>
        </article>
      </div>
    </main>
  );
}
