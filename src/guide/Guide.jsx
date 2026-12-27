import Paywall from '../subscribe/Paywall.jsx';
import React, { useEffect, useRef, useState } from 'react';
import './guide.css';
import SiteTop from '../article/SiteTop.jsx';
import { SiteFooter } from '../newsletter/Signup.jsx';

/* The typography handbook's page (designtales.dev/typography), in the portfolio's article template (the
   user, 2026-11-28: "the individual blogs should use our article template"; components/home/reader.module.css
   there): the cream page, Back and a ruler of contents fixed at the far left, a 600px reading column, the title
   in the sans and the text in Hedvig Letters Serif, sections set apart by space, a yellow marker for the line a
   chapter turns on. Light only, as the template is. The specimens are unchanged. The words are in
   ./typography.js; guide.css holds the template's styles and the specimens'. */


/* ---- specimens: small pieces of real type, set by the page, that show what a chapter is saying ---- */
const SAMPLE = 'Line height is the room between lines of text. Too little and the lines pile into one grey block. Too much and they stop reading as a paragraph at all.';

function Anatomy() {
  // the lines are measured from the font itself, so they sit on the letters whatever the typeface
  const [m, setM] = useState({ cap: 0.7, x: 0.5, asc: 0.72, desc: 0.24 });
  useEffect(() => {
    const read = () => {
      const c = document.createElement('canvas').getContext('2d');
      c.font = `400 200px ${getComputedStyle(document.querySelector('.gd-anatomy')).fontFamily}`;
      const g = (ch, k) => c.measureText(ch)[k] / 200;
      setM({ cap: g('H', 'actualBoundingBoxAscent'), x: g('x', 'actualBoundingBoxAscent'), asc: g('d', 'actualBoundingBoxAscent'), desc: g('p', 'actualBoundingBoxDescent') });
    };
    // the specimen's typeface may still be on its way: ask for it, then measure
    (document.fonts?.load ? document.fonts.load('400 200px Inter', 'Hxdp') : Promise.resolve()).then(read, read);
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

// the one example not in Inter: its f doesn't reach the i, so there is no collision or ligature to show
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
  <div className="gd-drop">
    <p>Once the type is set, read it. Not as its designer, as somebody who has never seen it and has somewhere else to be. The big letter tells them where to begin, and then it gets out of the way so the words can do the rest of the work.</p>
  </div>
);

const Bullets = () => (
  <div className="gd-bullets">
    {[['Indented', false], ['Hanging', true]].map(([name, hang]) => (
      <div key={name} data-hang={hang || undefined}>
        <strong>Work, not notes.</strong>
        <ul><li>A working, deployed application.</li><li>A multi-screen prototype.</li><li>An automated workflow.</li></ul>
        <span className="gd-note">{name}</span>
      </div>
    ))}
  </div>
);

const SPECIMENS = { anatomy: Anatomy, leading: Leading, measure: Measure, scale: Scale, rhythm: Rhythm, details: Details, tells: Tells, ligatures: Ligatures, smallcaps: SmallCaps, dropcap: DropCap, bullets: Bullets };

/* The words that need special attention, set in the serif: the first time each of a chapter's `keys` appears in
   its paragraphs and lists. `left` is the chapter's keys not yet used; it is emptied as they are found. */
function keyed(text, left) {
  if (!left || !left.length) return text;
  const out = [];
  let rest = text;
  for (;;) {
    let at = -1, key = '';
    for (const k of left) { const i = rest.indexOf(k); if (i >= 0 && (at < 0 || i < at || (i === at && k.length > key.length))) { at = i; key = k; } }
    if (at < 0) break;
    out.push(rest.slice(0, at), <em key={out.length} className="ar-key">{key}</em>);
    rest = rest.slice(at + key.length);
    left.splice(left.indexOf(key), 1);
  }
  out.push(rest);
  return out;
}

/* A button that copies a piece of text, and says so for a moment. Where the clipboard isn't available (an old
   browser, a page not served securely) the text is selected instead, ready for Cmd/Ctrl+C. */
function Copy({ text, target }) {
  const [done, setDone] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); } catch {
      const el = target?.current; if (el) { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
      return;
    }
    setDone(true); clearTimeout(timer.current); timer.current = setTimeout(() => setDone(false), 1600);
  };
  return (
    <button type="button" className="gd-copy" onClick={copy} data-done={done || undefined} aria-label={done ? 'Copied' : 'Copy the prompt'}>
      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {done ? <path d="m3.5 8.5 3 3 6-7" /> : <><rect x="5.5" y="5.5" width="8" height="8" rx="2" /><path d="M10.5 3.5v-.5a1 1 0 0 0-1-1H3.5a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h.5" /></>}
      </svg>
      <span aria-live="polite">{done ? 'Copied' : 'Copy'}</span>
    </button>
  );
}
function Fix({ text }) {
  const ref = useRef(null);
  return <div className="gd-fix"><span className="gd-fix-tag">Prompt</span><p ref={ref}>{text}</p><Copy text={text} target={ref} /></div>;
}
function Code({ text }) {
  const ref = useRef(null);
  return <div className="gd-codewrap"><pre className="gd-code"><code ref={ref}>{text}</code></pre><Copy text={text} target={ref} /></div>;
}

// one of Porter and Duff's operations on a canvas: B (the blue disc) is drawn first, then A (the orange disc) with the
// canvas operation that matches. Canvas calls A the source and B the destination.
const DUFF = { 'A over B': 'source-over', 'B over A': 'destination-over', 'A in B': 'source-in', 'B in A': 'destination-in', 'A out B': 'source-out', 'B out A': 'destination-out', 'A atop B': 'source-atop', 'B atop A': 'destination-atop', 'A xor B': 'xor' };
function Duff({ op }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d'), W = c.width, H = c.height, r = H * 0.3;
    const disc = (cx, colour) => { x.fillStyle = colour; x.beginPath(); x.arc(cx, H / 2, r, 0, Math.PI * 2); x.fill(); };
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H);
    if (op !== 'clear' && op !== 'A') disc(W / 2 + r * 0.55, '#008FFF');
    if (op !== 'clear' && op !== 'B') { x.globalCompositeOperation = DUFF[op] || 'source-over'; disc(W / 2 - r * 0.55, '#FBA523'); }
  }, [op]);
  return <canvas ref={ref} width={240} height={160} aria-hidden="true" />;
}

// two shapes and one Boolean operation on a canvas. The back shape is a rounded square (or the left circle, for a Venn
// diagram), the front one a circle; the result is filled and the originals are drawn over it as dashed outlines.
const SHAPE_OPS = { union: 'source-over', subtract: 'destination-out', 'subtract-venn': 'destination-out', intersect: 'source-in', exclude: 'xor' };
function Shapes({ op, venn }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d'), W = c.width, H = c.height, r = H * 0.27;
    const back = (g) => { g.beginPath(); if (venn) g.arc(W / 2 - r * 0.6, H / 2, r, 0, Math.PI * 2); else g.roundRect(W / 2 - r * 1.45, H / 2 - r * 0.62, r * 1.7, r * 1.7, r * 0.22); };
    const front = (g) => { g.beginPath(); if (venn) g.arc(W / 2 + r * 0.6, H / 2, r, 0, Math.PI * 2); else g.arc(W / 2 + r * 0.45, H / 2 - r * 0.3, r * 0.95, 0, Math.PI * 2); };
    x.clearRect(0, 0, W, H);
    if (op === 'none') {
      x.fillStyle = '#008FFF'; back(x); x.fill(); x.fillStyle = '#FBA523'; front(x); x.fill();
    } else {
      // the result on its own layer, in one colour, so the compositing only ever sees the two shapes
      const o = document.createElement('canvas'); o.width = W; o.height = H; const y = o.getContext('2d');
      y.fillStyle = '#008FFF'; back(y); y.fill(); y.globalCompositeOperation = SHAPE_OPS[op]; front(y); y.fill();
      x.drawImage(o, 0, 0);
      x.setLineDash([7, 6]); x.lineWidth = 2; x.strokeStyle = 'rgba(128, 128, 128, 0.75)'; back(x); x.stroke(); front(x); x.stroke(); x.setLineDash([]);
    }
  }, [op, venn]);
  return <canvas ref={ref} width={360} height={270} aria-hidden="true" />;
}

/* a shape built from simple pieces (2026-12-27, Shape Building). `parts` are drawn in order on a 120 × 90 grid:
     { s: 'circle', x, y, r } · { s: 'rect', x, y, w, h, r } · { s: 'poly', pts: [[x, y], …] }
   each with op 'add' (the default: join it on), 'cut' (remove what it covers) or 'keep' (keep only what it covers).
   mode 'pieces' shows the parts as they are laid out, added ones in blue and cutting ones in orange; mode 'result'
   shows what is left, with every part's outline dashed over it. */
const BUILD_OPS = { add: 'source-over', cut: 'destination-out', keep: 'destination-in' };
function Build({ parts, mode }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d'), W = c.width, H = c.height, k = W / 120;
    const path = (g, p) => {
      g.beginPath();
      if (p.s === 'circle') g.arc(p.x * k, p.y * k, p.r * k, 0, Math.PI * 2);
      else if (p.s === 'rect') g.roundRect(p.x * k, p.y * k, p.w * k, p.h * k, (p.r || 0) * k);
      else { p.pts.forEach(([a, b], i) => (i ? g.lineTo(a * k, b * k) : g.moveTo(a * k, b * k))); g.closePath(); }
    };
    x.clearRect(0, 0, W, H);
    if (mode === 'pieces') {
      x.globalAlpha = 0.9;
      for (const p of parts) { x.fillStyle = (p.op || 'add') === 'add' ? '#008FFF' : '#FBA523'; path(x, p); x.fill(); }
      x.globalAlpha = 1;
      return;
    }
    const o = document.createElement('canvas'); o.width = W; o.height = H; const y = o.getContext('2d');
    y.fillStyle = '#008FFF';
    for (const p of parts) { y.globalCompositeOperation = BUILD_OPS[p.op || 'add']; path(y, p); y.fill(); }
    x.drawImage(o, 0, 0);
    x.setLineDash([7, 6]); x.lineWidth = 1.5; x.strokeStyle = 'rgba(128, 128, 128, 0.6)';
    for (const p of parts) { path(x, p); x.stroke(); }
    x.setLineDash([]);
  }, [parts, mode]);
  return <canvas ref={ref} width={360} height={270} aria-hidden="true" />;
}

// a mode's CSS name as a label: 'color-burn' → 'Color burn'
const label = (m) => m[0].toUpperCase() + m.slice(1).replace('-', ' ');
// the per-channel sums the `sum` block can work out (a is the base, b the blend, both 0 to 1), as in the W3C
// Compositing and Blending spec
const SUMS = {
  multiply: { sign: '×', fn: (a, b) => a * b, text: (a, b) => `${a} × ${b}` },
  screen: { sign: '+', fn: (a, b) => 1 - (1 - a) * (1 - b), text: (a, b) => `1 − (1 − ${a}) × (1 − ${b})` },
  darken: { sign: '·', fn: (a, b) => Math.min(a, b), text: (a, b) => `smaller of ${a} and ${b}` },
  lighten: { sign: '·', fn: (a, b) => Math.max(a, b), text: (a, b) => `larger of ${a} and ${b}` },
  difference: { sign: '−', fn: (a, b) => Math.abs(a - b), text: (a, b) => (Number(a) >= Number(b) ? `${a} − ${b}` : `${b} − ${a}`) },
  overlay: { sign: '·', fn: (a, b) => (a < 0.5 ? 2 * a * b : 1 - 2 * (1 - a) * (1 - b)), text: (a, b, n) => (n < 0.5 ? `2 × ${a} × ${b}` : `1 − 2 × (1 − ${a}) × (1 − ${b})`) },
};

function Block({ b, left }) {
  if (b.fix) return <Fix text={b.fix} />;
  if (b.p) return <p>{keyed(b.p, left)}</p>;
  if (b.h) return <h3 className="gd-h3">{b.h}</h3>;
  if (b.pull) return <p><mark>{b.pull}</mark></p>;
  if (b.list) return <ul className="col-list">{b.list.map((l) => <li key={l}>{keyed(l, left)}</li>)}</ul>;
  if (b.code) return <Code text={b.code} />;
  if (b.table) {
    const three = b.table.head.length === 3;
    return (
      <div className={'col-table' + (three ? ' gd-three-cols' : '') + (b.table.head.length > 3 ? ' gd-many-cols' : '')} style={b.table.head.length > 3 ? { '--cols': b.table.head.length - 1 } : undefined} role="table">
        <div className="col-tr col-th" role="row">{b.table.head.map((x) => <span key={x} role="columnheader">{x}</span>)}</div>
        {b.table.rows.map((row) => <div key={row[0]} className="col-tr" role="row">{row.map((x, i) => <span key={i} role="cell">{x}</span>)}</div>)}
      </div>
    );
  }
  // a real screenshot (2026-12-15, Claude in VS Code): sized by its file, lazy, with a caption
  if (b.img) return (
    <figure className="gd-fig gd-shot">
      <img src={b.img} alt={b.alt || ''} loading="lazy" decoding="async" />
      {b.caption && <figcaption>{b.caption}</figcaption>}
    </figure>
  );
  // live blending (2026-12-24, Blend Modes): two circles and three chips over a grey ramp and a colour strip, one tile
  // per mode, drawn by the browser with mix-blend-mode. `chips: false` leaves the white, grey and black chips out.
  if (b.blend) return (
    <figure className="gd-fig gd-blend">
      <div className="gd-blend-row" data-n={b.blend.length} style={{ '--n': b.blend.length }}>
        {b.blend.map((m) => (
          <div key={m} className="gd-blend-tile">
            <div className="gd-blend-demo" aria-hidden="true">
              <i className="c1" style={{ mixBlendMode: m }} /><i className="c2" style={{ mixBlendMode: m }} />
              {b.chips !== false && ['#ffffff', '#808080', '#000000'].map((c) => <i key={c} className="ch" style={{ background: c, mixBlendMode: m }} />)}
            </div>
            <span>{label(m)}</span>
          </div>
        ))}
      </div>
      {b.caption && <figcaption>{b.caption}</figcaption>}
    </figure>
  );
  // the whole list, grouped (2026-12-24; as rows of swatches since 2026-12-26): a row per group, each mode a live
  // two-disc swatch with its name beneath, the group's name and what it does above the row
  if (b.modes) return (
    <figure className="gd-fig gd-swatches">
      <div className="gd-sw-list">
        {b.modes.map((g, i) => (
          <div key={i} className="gd-sw-group">
            {g.name && <p className="gd-sw-head"><b>{g.name}</b><span>{g.does}</span></p>}
            <ul className="gd-sw-row">{g.rows.map((m) => <li key={m}><i className="gd-sw" aria-hidden="true"><b /><b style={{ mixBlendMode: m }} /><u /><u /></i>{label(m)}</li>)}</ul>
          </div>
        ))}
      </div>
      {b.caption && <figcaption>{b.caption}</figcaption>}
    </figure>
  );
  // shape operators (2026-12-24, Binary Shape Operators): two shapes and what an operation leaves of them
  if (b.shapes) return (
    <figure className="gd-fig gd-duff gd-shapes">
      <div className="gd-duff-row" style={{ '--n': Math.min(b.shapes.length, 5) }}>{b.shapes.map((t) => <div key={t.name} className="gd-duff-tile"><Shapes op={t.op} venn={t.venn} /><span>{t.name}</span></div>)}</div>
      {b.caption && <figcaption>{b.caption}</figcaption>}
    </figure>
  );
  // a build (2026-12-27, Shape Building): the pieces, then what the operations leave
  if (b.build) return (
    <figure className="gd-fig gd-duff gd-shapes">
      <div className="gd-duff-row" style={{ '--n': 2 }}>
        <div className="gd-duff-tile"><Build parts={b.build} mode="pieces" /><span>The pieces</span></div>
        <div className="gd-duff-tile"><Build parts={b.build} mode="result" /><span>{b.name || 'The result'}</span></div>
      </div>
      {b.caption && <figcaption>{b.caption}</figcaption>}
    </figure>
  );
  // Porter and Duff's twelve compositing operations (2026-12-24), each drawn on a canvas
  if (b.duff) return (
    <figure className="gd-fig gd-duff">
      <div className="gd-duff-row">{b.duff.map((op) => <div key={op} className="gd-duff-tile"><Duff op={op} /><span>{op}</span></div>)}</div>
      {b.caption && <figcaption>{b.caption}</figcaption>}
    </figure>
  );
  // one mode worked out channel by channel (2026-12-24): base, blend and result swatches, then the three sums
  if (b.sum) {
    const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255);
    const f = (n) => n.toFixed(2);
    const A = rgb(b.base), B = rgb(b.over);
    const rule = SUMS[b.sum];
    const R = A.map((a, k) => Math.round(rule.fn(Number(f(a)), Number(f(B[k]))) * 100) / 100);
    const out = 'rgb(' + R.map((n) => Math.round(n * 255)).join(', ') + ')';
    return (
      <figure className="gd-fig gd-sum">
        <div className="gd-sum-box">
          <div className="gd-sum-sw">
            <span><i style={{ background: b.base }} />Base</span><em>+</em>
            <span><i style={{ background: b.over }} />Blend</span><em>=</em>
            <span><i style={{ background: out }} />{label(b.sum)}</span>
          </div>
          <div className="gd-sum-rows">
            {['Red', 'Green', 'Blue'].map((c, k) => (
              <div key={c}><span>{c}</span><code>{rule.text(f(A[k]), f(B[k]), Number(f(A[k])))}</code><b>= {f(R[k])}</b></div>
            ))}
          </div>
        </div>
        {b.caption && <figcaption>{b.caption}</figcaption>}
      </figure>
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

// the reading text's word count, for a guide that shows it beside the byline (GUIDE.count)
const wordsIn = (chapters) => chapters.reduce((n, c) => n + [c.title, ...c.blocks.flatMap((b) => [b.p, b.h, b.pull, b.caption, ...(b.list || []), ...(b.table ? [b.table.head, ...b.table.rows].flat() : [])])].filter(Boolean).join(' ').split(/\s+/).length, 0);

/* One page for all six handbooks (2026-11-30): `book` is a handbook's module (GUIDE, CHAPTERS and, where it has
   them, SHEETS and SKILL). */
export default function Guide({ book, slug }) {
  const { GUIDE, SHEETS, SKILL, MODES, locked, reader } = book;
  // a guide with two ways in (2026-12-16, Claude Code in VS Code: chat panel or terminal): a switch picks the chapters,
  // and the address follows, so each mode keeps its own link
  const [mode, setMode] = useState(() => {
    if (!MODES) return 0;
    const q = new URLSearchParams(location.search).get('mode');
    const i = MODES.findIndex((m) => m.id === q || m.path === location.pathname);
    return i < 0 ? 0 : i;
  });
  const CHAPTERS = MODES ? MODES[mode].chapters : book.CHAPTERS;
  const chaptersRef = useRef(CHAPTERS); chaptersRef.current = CHAPTERS;
  const pick = (i) => {
    if (i === mode) return;
    setMode(i);
    try { history.replaceState(null, '', MODES[i].path + location.search.replace(/([?&])mode=[^&]*&?/, '$1').replace(/[?&]$/, '')); } catch { /* old browsers */ }
    // keep the switch where the reader's eye is: bring the top of the chapters back under it
    requestAnimationFrame(() => { const el = document.querySelector('.gd-modes'); if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' }); });
  };
  // a paid guide read on the free tier (2026-12-14): the opening chapter, the paywall, then the other chapters' titles
  const open = CHAPTERS.filter((c) => !c.locked), shut = CHAPTERS.filter((c) => c.locked);
  const signOut = () => fetch('/api/reader/logout', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: '{}' }).then(() => location.reload());
  useEffect(() => { document.title = `${GUIDE.name}: ${GUIDE.kicker}`; }, []);   // light or dark is the reader's choice now (2026-12-06)

  const [at, setAt] = useState(-1);
  const frame = useRef(0);
  useEffect(() => {
    const read = () => {
      frame.current = 0;
      let now = -1;
      document.querySelectorAll('.ar-article > section[id]').forEach((el, i) => { if (el.getBoundingClientRect().top <= window.innerHeight * 0.35) now = i; });
      setAt(now);
      // remember the chapters this reader has reached, for the front page's table of contents (Progress)
      if (slug && now >= 0) {
        try {
          const seen = new Set(JSON.parse(localStorage.getItem('cohort-read') || '[]'));
          const before = seen.size;
          chaptersRef.current.slice(0, now + 1).forEach((c) => seen.add(`${slug}#${c.id}`));
          if (seen.size !== before) localStorage.setItem('cohort-read', JSON.stringify([...seen]));
        } catch { /* storage unavailable */ }
      }
    };
    const ask = () => { if (!frame.current) frame.current = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', ask, { passive: true });
    return () => { window.removeEventListener('scroll', ask); cancelAnimationFrame(frame.current); };
  }, []);
  const stateOf = (i) => (i === at ? 'current' : i < at ? 'read' : 'ahead');

  return (
    <main className="ar">
      <SiteTop />
      <div className="ar-wrap">
        {/* the scrollbar-style contents rail at the right was taken out (the user, 2026-12-14: "take out the scrollbar by the right") */}
        <article className="ar-article">
          {/* the title large, as on the class notes (the user, 2026-12-14: "do the same for the field guides") */}
          <header className="gd-head">
            <h1 className="ar-title gd-title">{GUIDE.name}</h1>
            <p className="gd-dek">{GUIDE.kicker}</p>
            <p className="gd-by">By {GUIDE.by}{GUIDE.count ? ` · ${wordsIn(CHAPTERS).toLocaleString('en')} words` : ''}</p>
          </header>
          <p><mark>{GUIDE.title}</mark></p>
          <p>{GUIDE.lead}</p>
          {MODES && (
            <>
              <div className="gd-modes">
                <div className="gd-modes-track" role="tablist" aria-label="How you use Claude Code">
                  {MODES.map((m, i) => (
                    <button key={m.id} type="button" role="tab" aria-selected={i === mode} aria-controls="gd-mode-body" className={i === mode ? 'on' : ''} onClick={() => pick(i)}>
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="gd-modes-note">{MODES[mode].note}</p>
            </>
          )}
          {reader?.full && reader.via === 'subscription' && <span className="gd-reader"><span>Subscriber · {reader.email}</span><a href="/subscribe">Account</a><button type="button" onClick={signOut}>Sign out</button></span>}

          {MODES && <span id="gd-mode-body" hidden />}
          {open.map((c) => {
            const left = [...(c.keys || [])];
            return (
              <section key={(MODES ? MODES[mode].id + ':' : '') + c.id} id={c.id} className="gd-chapter">
                <h2>{c.title}</h2>
                {c.blocks.map((b, k) => <Block key={k} b={b} left={left} />)}
              </section>
            );
          })}

          {locked && <Paywall lapsed={reader?.lapsed} next={location.pathname} lead={`Free readers get the opening chapter. Subscribe to read the other ${shut.length} chapters of ${GUIDE.name}, and every other Design Tales field guide.`} />}
          {shut.map((c) => (
            <section key={c.id} id={c.id} className="gd-chapter gd-locked">
              <h2><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.8" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>{c.title}</h2>
            </section>
          ))}

          {SHEETS && <section id="sheets">
            <h2>Cheat sheets</h2>
            <p>Four single pages to keep beside you while you build. Each one opens as a PDF you can print.</p>
            <ul className="gd-sheets">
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
          </section>}

          {SKILL && <section id="skill">
            <h2>{SKILL.title}</h2>
            {SKILL.text.map((t) => <p key={t}>{t}</p>)}
            <ul className="gd-sheets">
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
            <Code text={SKILL.code} />
            <p>{SKILL.outro}</p>
          </section>}

          <SiteFooter source={'handbook_' + slug} />
        </article>
      </div>
    </main>
  );
}
