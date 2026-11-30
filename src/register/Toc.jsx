import React, { useEffect, useState } from 'react';
import { TOC } from '../guide/toc.js';
import { BOOKS } from '../guide/books.js';
import './toc.css';

/* The handbooks' table of contents (the user, 2026-11-30, from a screenshot of makingsoftware.com's): "Table of
   Contents." in the serif with a small version mark, a long rule, and a switch between Words and Progress. Under
   it each handbook is a numbered group in mono capitals, its chapters below with dotted leaders to a word count,
   or, under Progress, to whether this reader has read it. Reading is remembered by the handbook pages
   (localStorage cohort-read), so the Progress view fills in as someone reads. Counts come from
   scripts/toc.mjs, run before every build. */
const fmt = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));
const pathOf = (slug) => BOOKS.find((b) => b.slug === slug)?.paths[0] || `/${slug}`;

export default function Toc() {
  const [mode, setMode] = useState('words');
  const [read, setRead] = useState(() => new Set());
  useEffect(() => {
    try { setRead(new Set(JSON.parse(localStorage.getItem('cohort-read') || '[]'))); } catch { /* storage unavailable */ }
  }, []);
  const total = TOC.reduce((s, b) => s + b.chapters.length, 0);
  const done = TOC.reduce((s, b) => s + b.chapters.filter((c) => read.has(`${b.slug}#${c.id}`)).length, 0);
  return (
    <div className="toc">
      <header className="toc-head">
        <h3><span>Table of Contents.</span><sup>V1.0</sup></h3>
        <i aria-hidden="true" />
        <div className="toc-switch" role="group" aria-label="Show">
          <button type="button" aria-pressed={mode === 'progress'} onClick={() => setMode('progress')}>Progress</button>
          <span aria-hidden="true">·</span>
          <button type="button" aria-pressed={mode === 'words'} onClick={() => setMode('words')}>Words</button>
        </div>
      </header>
      {mode === 'progress' && <p className="toc-sum">{done ? `${done} of ${total} chapters read on this device.` : `Nothing read yet on this device. Open a chapter and it’s marked here.`}</p>}
      <div className="toc-cols">
        {TOC.map((b, i) => (
          <section key={b.slug} className="toc-group">
            <h4><a href={pathOf(b.slug)}><span>{i + 1}.</span>{b.name}</a></h4>
            <ul>
              {b.chapters.map((c) => {
                const seen = read.has(`${b.slug}#${c.id}`);
                return (
                  <li key={c.id}>
                    <a href={`${pathOf(b.slug)}#${c.id}`}>
                      <span className="toc-title">{c.title}.</span>
                      <i className="toc-dots" aria-hidden="true" />
                      {mode === 'words'
                        ? <span className="toc-meta">{fmt(c.words)} words</span>
                        : <span className="toc-meta" data-read={seen || undefined}>{seen ? 'Read' : '—'}</span>}
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
