import React, { useEffect, useRef, useState } from 'react';
import { GUIDE, CHAPTERS, SHEETS, SKILL } from './typography.js';
import '../register/register.css';
import '../register/column.css';
import './guide.css';

/* The typography handbook's page (cohort.paulelite.com/typography). It uses the front page's layout and style
   sheets as they are (the index at the left, the column, the bands, light and dark); guide.css adds only what a
   handbook needs: chapter numbers, code and prompt blocks, and the live specimens. The words are in
   ./typography.js. */

const Roll = ({ children }) => <span className="ct-roll"><span data-text={children}>{children}</span></span>;

/* ---- specimens: small pieces of real type, set by the page, that show what a chapter is saying ---- */
const SAMPLE = 'Line height is the room between lines of text. Too little and the lines pile into one grey block. Too much and they stop reading as a paragraph at all.';

function Anatomy() {
  // the lines are measured from the font itself, so they sit on the letters whatever the typeface
  const [m, setM] = useState({ cap: 0.7, x: 0.5, asc: 0.72, desc: 0.24 });
  useEffect(() => {
    const read = () => {
      const c = document.createElement('canvas').getContext('2d');
      c.font = `400 200px ${getComputedStyle(document.querySelector('.ct')).fontFamily}`;
      const g = (ch, k) => c.measureText(ch)[k] / 200;
      setM({ cap: g('H', 'actualBoundingBoxAscent'), x: g('x', 'actualBoundingBoxAscent'), asc: g('d', 'actualBoundingBoxAscent'), desc: g('p', 'actualBoundingBoxDescent') });
    };
    (document.fonts?.ready || Promise.resolve()).then(read);
  }, []);
  const line = (name, y, left) => <i className="gd-an-line" data-left={left || undefined} style={{ top: `calc(var(--base) - ${y}em)` }}><b>{name}</b></i>;
  return (
    <div className="gd-anatomy">
      <span className="gd-an-word">Hxdp</span>
      {line('Ascender', m.asc, true)}
      {line('Cap height', m.cap)}
      {line('x-height', m.x)}
      {line('Baseline', 0)}
      {line('Descender', -m.desc, true)}
    </div>
  );
}

const Leading = () => (
  <div className="gd-three">
    {[[1, 'Too tight'], [1.55, 'Comfortable'], [2.2, 'Too loose']].map(([lh, name]) => (
      <div key={lh}>
        <p style={{ lineHeight: lh }}>{SAMPLE}</p>
        <span className="gd-note">{name} · line-height {lh}</span>
      </div>
    ))}
  </div>
);

const Measure = () => (
  <div className="gd-measure">
    {[[28, 'Too short'], [65, 'About right'], [120, 'Too long']].map(([ch, name]) => (
      <div key={ch}>
        <p style={{ maxWidth: `${ch}ch` }}>{SAMPLE}</p>
        <span className="gd-note">{name} · up to {ch} characters a line</span>
      </div>
    ))}
  </div>
);

function Scale() {
  const RATIOS = [1.125, 1.2, 1.25, 1.333, 1.5];
  const [r, setR] = useState(1.25);
  const steps = [0, 1, 2, 3, 4].map((i) => Math.round(16 * r ** i * 10) / 10);
  return (
    <div className="gd-scale">
      <div className="gd-seg" role="group" aria-label="Ratio">
        {RATIOS.map((x) => <button key={x} type="button" aria-pressed={x === r} onClick={() => setR(x)}>{x}</button>)}
      </div>
      <div className="gd-steps">
        {[...steps].reverse().map((px, i) => (
          <div key={i} className="gd-step">
            <span className="gd-note">{px}px</span>
            <span style={{ fontSize: `${Math.min(px, 64)}px` }}>Type that fits</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const Rhythm = () => (
  <div className="gd-rhythm">
    <i className="gd-gap" style={{ height: 48 }}><b>48</b></i>
    <strong>A heading sits close to its own text</strong>
    <i className="gd-gap" style={{ height: 12 }}><b>12</b></i>
    <p>The space under a heading is small, so the two read as one thing.</p>
    <i className="gd-gap" style={{ height: 24 }}><b>24</b></i>
    <p>Paragraphs sit one line apart, the same gap every time.</p>
    <i className="gd-gap" style={{ height: 48 }}><b>48</b></i>
    <strong>The next heading starts well clear</strong>
    <i className="gd-gap" style={{ height: 12 }}><b>12</b></i>
    <p>So you can see where one idea ends before you read a word.</p>
  </div>
);

const Details = () => (
  <div className="gd-details">
    {[
      ['"It\'s not ready," she said.', '“It’s not ready,” she said.'],
      ['Loading...', 'Loading…'],
      ['Open 9-5, 2025-2026', 'Open 9–5, 2025–2026'],
    ].map(([a, b]) => <React.Fragment key={a}><span className="gd-was">{a}</span><span>{b}</span></React.Fragment>)}
    <span className="gd-was gd-nums">₦1,111.10<br />₦8,908.00</span>
    <span className="gd-nums gd-tab">₦1,111.10<br />₦8,908.00</span>
    <span className="gd-was gd-caps">REGISTRATION OPEN</span>
    <span className="gd-caps gd-spaced">REGISTRATION OPEN</span>
  </div>
);

const Tells = () => (
  <div className="gd-tells">
    <div className="gd-gen">
      <span className="gd-note">Generated</span>
      <h4>Unlock Your Creative Potential Today</h4>
      <p>Our platform <b>empowers</b> designers to <b>streamline</b> their workflow and <b>elevate</b> their craft with cutting-edge tools built for the modern creative professional.</p>
      <small>Get started in minutes.</small>
    </div>
    <div className="gd-dir">
      <span className="gd-note">Directed</span>
      <h4>Design it. Then build it yourself.</h4>
      <p>A two-week cohort for designers who want to ship real products with AI.</p>
      <small>Six sessions: four classes, two practicals.</small>
    </div>
  </div>
);

const SERIF = '"Hoefler Text", "Iowan Old Style", Baskerville, Georgia, "Times New Roman", serif';
const Ligatures = () => (
  <div className="gd-liga" style={{ fontFamily: SERIF }}>
    <div><span style={{ fontVariantLigatures: 'none' }}>office flight</span><i className="gd-note">Ligatures off</i></div>
    <div><span style={{ fontVariantLigatures: 'common-ligatures' }}>office flight</span><i className="gd-note">Ligatures on</i></div>
  </div>
);

const SmallCaps = () => (
  <div className="gd-sc">
    <p>Founded with <span>UNESCO</span> and <span>NASA</span> in 1998.<i className="gd-note">Full capitals</i></p>
    <p>Founded with <span className="gd-sc-fake">UNESCO</span> and <span className="gd-sc-fake">NASA</span> in 1998.<i className="gd-note">Shrunk capitals: thin and pinched</i></p>
    <p>Founded with <span className="gd-sc-stand">UNESCO</span> and <span className="gd-sc-stand">NASA</span> in 1998.<i className="gd-note">The stand-in: smaller, heavier, tracked</i></p>
  </div>
);

const DropCap = () => (
  <div className="gd-drop" style={{ fontFamily: SERIF }}>
    <p>Once the type is set, read it. Not as its designer, as somebody who has never seen it and has somewhere else to be. The big letter tells them where to begin, and then it gets out of the way so the words can do the rest of the work.</p>
  </div>
);

const SPECIMENS = { anatomy: Anatomy, leading: Leading, measure: Measure, scale: Scale, rhythm: Rhythm, details: Details, tells: Tells, ligatures: Ligatures, smallcaps: SmallCaps, dropcap: DropCap };

function Block({ b }) {
  if (b.p) return <p>{b.p}</p>;
  if (b.h) return <h3 className="gd-h3">{b.h}</h3>;
  if (b.pull) return <p className="col-pull">{b.pull}</p>;
  if (b.list) return <ul className="col-list">{b.list.map((l) => <li key={l}>{l}</li>)}</ul>;
  if (b.code) return <pre className="gd-code"><code>{b.code}</code></pre>;
  if (b.table) {
    const three = b.table.head.length === 3;
    return (
      <div className={'col-table' + (three ? ' gd-three-cols' : '')} role="table">
        <div className="col-tr col-th" role="row">{b.table.head.map((x) => <span key={x} role="columnheader">{x}</span>)}</div>
        {b.table.rows.map((row) => <div key={row[0]} className="col-tr" role="row">{row.map((x) => <span key={x} role="cell">{x}</span>)}</div>)}
      </div>
    );
  }
  if (b.fig) {
    const S = SPECIMENS[b.fig];
    return (
      <figure className="gd-fig">
        <div className="gd-panel" data-fig={b.fig}>{S ? <S /> : null}</div>
        {b.caption && <figcaption>{b.caption}</figcaption>}
      </figure>
    );
  }
  return null;
}

export default function Guide() {
  // light and dark, as on the front page (main.jsx sets the first one before anything is drawn)
  const [dark, setDark] = useState(() => document.documentElement.dataset.tone === 'neutral');
  useEffect(() => { document.documentElement.dataset.tone = dark ? 'neutral' : 'tint'; }, [dark]);
  const switchTheme = () => setDark((d) => { try { localStorage.setItem('cohort-theme', d ? 'light' : 'dark'); } catch { /* storage unavailable */ } return !d; });
  useEffect(() => { document.title = `${GUIDE.name}: ${GUIDE.kicker}`; }, []);

  // where the reader is, for the index
  const [here, setHere] = useState('');
  const frame = useRef(0);
  useEffect(() => {
    const read = () => {
      frame.current = 0;
      let now = '';
      for (const el of document.querySelectorAll('.col main > section[id]')) if (el.getBoundingClientRect().top <= window.innerHeight * 0.35) now = el.id;
      setHere(now);
    };
    const ask = () => { if (!frame.current) frame.current = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', ask, { passive: true });
    return () => { window.removeEventListener('scroll', ask); cancelAnimationFrame(frame.current); };
  }, []);

  const index = [...CHAPTERS.map((c) => ({ id: c.id, label: c.nav })), { id: 'sheets', label: 'Cheat sheets' }, { id: 'skill', label: 'The skill' }];
  return (
    <div className="ct col gd">
      <header className="col-bar">
        <a href="/typography" className="ct-link ct-name"><Roll>{GUIDE.name}</Roll></a>
        <nav className="col-nav" aria-label="Site">
          <button type="button" className="col-theme" onClick={switchTheme} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={dark}>
            <svg viewBox="0 0 24 24" aria-hidden="true" data-dark={dark || undefined}>
              <circle className="col-sun" cx="12" cy="12" r="4.2" />
              <g className="col-rays"><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" /></g>
              <path className="col-moon" d="M20 14.2A8 8 0 0 1 9.8 4a8 8 0 1 0 10.2 10.2z" />
            </svg>
          </button>
          <a href="/" className="col-ghost"><Roll>The cohort</Roll></a>
          <a href="/#join" className="ct-pill"><Roll>Join the cohort</Roll></a>
        </nav>
      </header>

      <aside className="col-index" aria-label="Chapters">
        <a href="/typography" className="col-index-name">{GUIDE.name}</a>
        <nav>
          {index.map((it) => <a key={it.id} href={`#${it.id}`} aria-current={here === it.id ? 'true' : undefined}>{it.label}</a>)}
        </nav>
      </aside>

      <main>
        <section className="col-hero gd-hero" data-band="a">
          <div className="col-hero-text">
            <p className="col-kicker">{GUIDE.name} · {GUIDE.kicker}</p>
            <h1 className="col-h1">{GUIDE.title}</h1>
            <p className="col-lead">{GUIDE.lead}</p>
            <p className="col-by">
              <a href="https://paulelite.com" target="_blank" rel="noreferrer" className="col-byline">
                <span className="col-dot" aria-hidden="true" />
                <span>by {GUIDE.by}</span>
              </a>
            </p>
          </div>
        </section>

        {CHAPTERS.map((c, i) => (
          <section key={c.id} id={c.id} className="col-sec gd-chapter" data-band={i % 2 ? 'a' : 'b'}>
            <h2 className="col-h2"><span><em className="gd-no">{String(i + 1).padStart(2, '0')}</em>{c.title}</span></h2>
            {c.blocks.map((b, k) => <Block key={k} b={b} />)}
          </section>
        ))}

        <section id="sheets" className="col-sec" data-band={CHAPTERS.length % 2 ? 'a' : 'b'}>
          <h2 className="col-h2"><span>Cheat sheets</span></h2>
          <p>Four single pages to keep beside you while you build. Each one opens as a PDF you can print.</p>
          <ul className="col-cards gd-sheets">
            {SHEETS.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noreferrer">
                  <strong>{s.title}</strong>
                  <span>{s.text}</span>
                  <em>PDF · 1 page ↗</em>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="skill" className="col-sec" data-band={CHAPTERS.length % 2 ? 'b' : 'a'}>
          <h2 className="col-h2"><span>{SKILL.title}</span></h2>
          {SKILL.text.map((t) => <p key={t}>{t}</p>)}
          <ul className="col-cards gd-sheets">
            {SKILL.links.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noreferrer">
                  <strong>{s.title}</strong>
                  <span>{s.text}</span>
                  <em>{s.tag}</em>
                </a>
              </li>
            ))}
          </ul>
          <h3 className="gd-h3">{SKILL.howTitle}</h3>
          <p>{SKILL.how}</p>
          <pre className="gd-code"><code>{SKILL.code}</code></pre>
          <p>{SKILL.outro}</p>
        </section>
      </main>

      <footer className="col-foot" data-band={CHAPTERS.length % 2 ? 'b' : 'a'}>
        <span>©{new Date().getFullYear()} {GUIDE.name}. Written for the AI for Designers cohort.</span>
        <span className="col-foot-links">
          <a href="/" className="ct-link"><Roll>The cohort</Roll></a>
          <a href="https://paulelite.com" target="_blank" rel="noreferrer" className="ct-link"><Roll>paulelite.com</Roll></a>
        </span>
      </footer>
    </div>
  );
}
