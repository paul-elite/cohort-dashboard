import React, { useEffect, useRef, useState } from 'react';
import './toolbarshow.css';

/* The stage show over the headline, second version (the user, 2026-11-30: "its still stage show but a different
   component, replace it"; Figma: AI for Designers cohort page, node 10:1289). A sheet of white squares with
   grey gutters, a floating toolbar on it (delete, three layouts, five alignments, a frame tool and a colour)
   and a white panel cut out of the lower right holding one card: a picture and three lines of text.

   A scripted hand works the toolbar and every button does what it says to the card: the layouts move the
   picture to the left, the middle or the right of the text, the alignments move the card round the panel, the
   frame tool puts handles on it, the dot turns it from red to blue, and delete clears it. Then it is all put
   back and it goes round again.

   It is a picture: hidden from screen readers, deaf to the real pointer. It plays only while it is on screen;
   with reduced motion it stands still, part way through, with no hand. Everything is in em, where 1em is one
   of the Figma frame's pixels (the sheet is 1912 across), so it scales as one piece. On a phone the sheet is
   shown from its left, larger, and the panel comes in nearer the toolbar. */

// the toolbar's icons, exactly as exported from the Figma frame (36 x 36, 2.25 stroke)
const ICONS = {
  "trash": ["M28.2774 24.5615L29.25 9H6.75L7.72258 24.5615C7.9725 28.5602 8.09746 30.5595 9.39639 31.7798C10.6953 33 12.6986 33 16.705 33H19.295C23.3015 33 25.3047 33 26.6036 31.7798C27.9026 30.5595 28.0275 28.5602 28.2774 24.5615Z", "M23.25 9H31.5M23.25 9L23.0581 7.46525C22.7393 4.9143 20.5709 3 18 3C15.4291 3 13.2607 4.9143 12.9419 7.46525L12.75 9M23.25 9H12.75M12.75 9H4.5"],
  "lay-right": ["M4.5 4.5H31.5", "M4.5 31.5H31.5", "M22.5 13.5H31.5", "M22.5 22.5H31.5", "M5.37868 23.1213C6.25735 24 7.67157 24 10.5 24C13.3284 24 14.7426 24 15.6213 23.1213C16.5 22.2426 16.5 20.8284 16.5 18C16.5 15.1716 16.5 13.7574 15.6213 12.8787C14.7426 12 13.3284 12 10.5 12C7.67157 12 6.25735 12 5.37868 12.8787C4.5 13.7574 4.5 15.1716 4.5 18C4.5 20.8284 4.5 22.2426 5.37868 23.1213Z"],
  "lay-middle": ["M4.5 4.5H31.5", "M4.5 31.5H31.5", "M4.5 13.5H7.5", "M28.5 13.5H31.5", "M4.5 22.5H7.5", "M28.5 22.5H31.5", "M12.8787 23.1213C13.7574 24 15.1716 24 18 24C20.8284 24 22.2426 24 23.1213 23.1213C24 22.2426 24 20.8284 24 18C24 15.1716 24 13.7574 23.1213 12.8787C22.2426 12 20.8284 12 18 12C15.1716 12 13.7574 12 12.8787 12.8787C12 13.7574 12 15.1716 12 18C12 20.8284 12 22.2426 12.8787 23.1213Z"],
  "lay-left": ["M4.5 4.5H31.5", "M4.5 31.5H31.5", "M4.5 13.5H13.5", "M4.5 22.5H13.5", "M20.3787 23.1213C21.2574 24 22.6716 24 25.5 24C28.3284 24 29.7426 24 30.6213 23.1213C31.5 22.2426 31.5 20.8284 31.5 18C31.5 15.1716 31.5 13.7574 30.6213 12.8787C29.7426 12 28.3284 12 25.5 12C22.6716 12 21.2574 12 20.3787 12.8787C19.5 13.7574 19.5 15.1716 19.5 18C19.5 20.8284 19.5 22.2426 20.3787 23.1213Z"],
  "al-top": ["M24.7531 12.0005C26.0188 12.0005 27.4798 11.8755 28.2016 13.1255C28.5031 13.6477 28.5031 14.3486 28.5031 15.7506V17.2506C28.5031 18.6525 28.5031 19.3534 28.2016 19.8756C27.4798 21.1255 26.0188 21.0006 24.7531 21.0006C23.4872 21.0006 22.0262 21.1255 21.3044 19.8756C21.0031 19.3534 21.0031 18.6525 21.0031 17.2506V15.7506C21.0031 14.3486 21.0031 13.6477 21.3044 13.1255C22.0262 11.8755 23.4872 12.0005 24.7531 12.0005Z", "M11.2529 12.0005C12.5188 12.0005 13.9798 11.8755 14.7015 13.1255C15.003 13.6477 15.003 14.3486 15.003 15.7506V26.2506C15.003 27.6525 15.003 28.3534 14.7015 28.8756C13.9798 30.1255 12.5188 30.0006 11.2529 30.0006C9.98709 30.0006 8.52609 30.1255 7.80438 28.8756C7.50293 28.3534 7.50293 27.6525 7.50293 26.2506V15.7506C7.50293 14.3486 7.50293 13.6477 7.80438 13.1255C8.52609 11.8755 9.98709 12.0005 11.2529 12.0005Z", "M33 6H3"],
  "al-left": ["M12.0035 11.25C12.0035 9.98416 11.8784 8.52317 13.1285 7.80144C13.6506 7.5 14.3515 7.5 15.7534 7.5H17.2534C18.6553 7.5 19.3563 7.5 19.8784 7.80144C21.1285 8.52317 21.0034 9.98416 21.0034 11.25C21.0034 12.5158 21.1285 13.9768 19.8784 14.6986C19.3563 15 18.6553 15 17.2534 15H15.7534C14.3515 15 13.6506 15 13.1285 14.6986C11.8784 13.9768 12.0035 12.5158 12.0035 11.25Z", "M12.0035 24.75C12.0035 23.4841 11.8784 22.0232 13.1285 21.3015C13.6506 21 14.3515 21 15.7534 21H26.2534C27.6553 21 28.3563 21 28.8784 21.3015C30.1285 22.0232 30.0034 23.4841 30.0034 24.75C30.0034 26.0159 30.1285 27.4768 28.8784 28.1985C28.3563 28.5 27.6553 28.5 26.2534 28.5H15.7534C14.3515 28.5 13.6506 28.5 13.1285 28.1985C11.8784 27.4768 12.0035 26.0159 12.0035 24.75Z", "M6 3V33"],
  "al-right": ["M15.0007 11.25C15.0007 9.98416 14.8756 8.52317 16.1257 7.80144C16.6477 7.5 17.3486 7.5 18.7507 7.5H20.2507C21.6526 7.5 22.3535 7.5 22.8757 7.80144C24.1256 8.52317 24.0007 9.98416 24.0007 11.25C24.0007 12.5158 24.1256 13.9768 22.8757 14.6986C22.3535 15 21.6526 15 20.2507 15H18.7507C17.3486 15 16.6477 15 16.1257 14.6986C14.8756 13.9768 15.0007 12.5158 15.0007 11.25Z", "M6.00055 24.75C6.00055 23.4841 5.87549 22.0232 7.12555 21.3015C7.64767 21 8.34863 21 9.75055 21H20.2506C21.6525 21 22.3535 21 22.8756 21.3015C24.1256 22.0232 24.0006 23.4841 24.0006 24.75C24.0006 26.0159 24.1256 27.4768 22.8756 28.1985C22.3535 28.5 21.6525 28.5 20.2506 28.5H9.75055C8.34863 28.5 7.64767 28.5 7.12555 28.1985C5.87549 27.4768 6.00055 26.0159 6.00055 24.75Z", "M30 3V33"],
  "al-bottom": ["M24.7531 15.0035C26.0188 15.0035 27.4798 14.8784 28.2016 16.1285C28.5031 16.6506 28.5031 17.3516 28.5031 18.7535V20.2535C28.5031 21.6554 28.5031 22.3563 28.2016 22.8785C27.4798 24.1286 26.0188 24.0035 24.7531 24.0035C23.4872 24.0035 22.0262 24.1286 21.3044 22.8785C21.0031 22.3563 21.0031 21.6554 21.0031 20.2535V18.7535C21.0031 17.3516 21.0031 16.6506 21.3044 16.1285C22.0262 14.8784 23.4872 15.0035 24.7531 15.0035Z", "M11.2529 6.00348C12.5188 6.00348 13.9798 5.87842 14.7015 7.12848C15.003 7.65058 15.003 8.35155 15.003 9.75348V20.2534C15.003 21.6553 15.003 22.3563 14.7015 22.8784C13.9798 24.1285 12.5188 24.0034 11.2529 24.0034C9.98709 24.0034 8.52609 24.1285 7.80438 22.8784C7.50293 22.3563 7.50293 21.6553 7.50293 20.2534V9.75348C7.50293 8.35155 7.50293 7.65058 7.80438 7.12848C8.52609 5.87842 9.98709 6.00348 11.2529 6.00348Z", "M33 30H3"],
  "frame": ["M30 9V27M27 6H9M27 30H9M6 27V9", "M33 6C33 7.65686 31.6569 9 30 9C28.3431 9 27 7.65686 27 6C27 4.34314 28.3431 3 30 3C31.6569 3 33 4.34314 33 6Z", "M9 6C9 7.65686 7.65686 9 6 9C4.34314 9 3 7.65686 3 6C3 4.34314 4.34314 3 6 3C7.65686 3 9 4.34314 9 6Z", "M33 30C33 31.6569 31.6569 33 30 33C28.3431 33 27 31.6569 27 30C27 28.3431 28.3431 27 30 27C31.6569 27 33 28.3431 33 30Z", "M9 30C9 31.6569 7.65686 33 6 33C4.34314 33 3 31.6569 3 30C3 28.3431 4.34314 27 6 27C7.65686 27 9 28.3431 9 30Z"],
};
// the toolbar, left to right, as drawn (the ninth repeats the eighth's glyph in the frame; here it centres the card)
const BAR = [
  { t: 'trash', icon: 'trash' },
  { t: 'lay-right', icon: 'lay-right' },
  { t: 'lay-middle', icon: 'lay-middle' },
  { t: 'lay-left', icon: 'lay-left' },
  { t: 'al-top', icon: 'al-top' },
  { t: 'al-left', icon: 'al-left' },
  { t: 'al-right', icon: 'al-right' },
  { t: 'al-bottom', icon: 'al-bottom' },
  { t: 'al-centre', icon: 'al-bottom' },
  { t: 'frame', icon: 'frame' },
];
const COLOURS = ['#fd2205', '#2e9bff']; // the frame's two states: red, then blue
const REST = { layout: 'right', v: 'centre', h: 'centre', frame: false, colour: 0, gone: false, active: 'lay-right' };
const USED = { layout: 'left', v: 'top', h: 'centre', frame: true, colour: 1, gone: false, active: 'frame' };
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- every square holds a small piece of interface (the user, 2026-11-30: "occupied by ui, not necessarily its
// filled colour"). 24 across, 10 down; chosen by a fixed sequence so neighbours differ, the same on every visit.
const GLYPHS = {
  heart: 'M18 30s-11-6.6-11-14a6 6 0 0 1 11-3.3A6 6 0 0 1 29 16c0 7.4-11 14-11 14z',
  search: 'M16 26a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM30 30l-7-7',
  bell: 'M10 24V16a8 8 0 0 1 16 0v8l2 3H8zM15 30h6',
  lock: 'M10 16h16v14H10zM13 16v-4a5 5 0 0 1 10 0v4',
  arrow: 'M11 25L25 11M14 11h11v11',
  star: 'M18 6l3.7 7.6 8.3 1.2-6 5.9 1.4 8.3L18 25l-7.4 4 1.4-8.3-6-5.9 8.3-1.2z',
  plus: 'M18 9v18M9 18h18',
  chat: 'M8 10h20v13H16l-6 5v-5H8z',
  image: 'M7 9h22v18H7zM7 23l7-6 5 4 4-3 6 5M23 14a1.6 1.6 0 1 0 0-.1z',
  sun: 'M18 23a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM18 6v3M18 27v3M6 18h3M27 18h3M9.5 9.5l2 2M24.5 24.5l2 2M9.5 26.5l2-2M24.5 11.5l2-2',
};
const KINDS = ['toggle', 'check', 'radio', 'avatar', 'dot', 'icon', 'slider', 'tag', 'bars', 'ring', 'menu', 'icon', 'check', 'stepper', 'icon', 'avatar', 'toggle', 'swatch', 'icon', 'input'];
const GLYPH_LIST = Object.keys(GLYPHS);
const FACES = ['A', 'K', 'M', 'T', 'J', 'O'];
const FACE_TINTS = ['#f5a524', '#16a34a', '#8b5cf6', '#0ea5e9', '#ef4444', '#14b8a6'];
const TAGS = ['New', 'Beta', 'Draft', 'Live', 'v2'];
const CELLS = (() => {
  let seed = 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const out = [];
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 24; c++) {
      let k;
      do k = KINDS[Math.floor(rnd() * KINDS.length)]; while (out.length && (k === out[out.length - 1].k || (r && k === out[out.length - 24].k)));
      out.push({ r, c, k, n: Math.floor(rnd() * 1000), on: rnd() > 0.55, accent: rnd() > 0.86 });
    }
  return out;
})();
function Cell({ k, n, on, accent }) {
  switch (k) {
    case 'toggle': return <span className="tc-toggle" data-on={on || undefined} data-accent={accent || undefined}><i /></span>;
    case 'check': return <span className="tc-check" data-on={on || undefined} data-accent={accent || undefined}><svg viewBox="0 0 12 12"><path d="M2.6 6.3l2.3 2.3 4.5-5" /></svg></span>;
    case 'radio': return <span className="tc-radio" data-on={on || undefined} data-accent={accent || undefined}><i /></span>;
    case 'avatar': return <span className="tc-avatar" style={{ background: FACE_TINTS[n % FACE_TINTS.length] }}>{FACES[n % FACES.length]}</span>;
    case 'dot': return <span className="tc-dot" data-accent={accent || undefined}><i /><i /><i /></span>;
    case 'slider': return <span className="tc-slider" data-accent={accent || undefined}><i style={{ width: `${25 + (n % 55)}%` }} /></span>;
    case 'tag': return <span className="tc-tag" data-accent={accent || undefined}>{TAGS[n % TAGS.length]}</span>;
    case 'bars': return <span className="tc-bars" data-accent={accent || undefined}>{[0, 1, 2, 3].map((i) => <i key={i} style={{ height: `${30 + ((n >> i) % 7) * 10}%` }} />)}</span>;
    case 'ring': return <span className="tc-ring" data-accent={accent || undefined} style={{ '--p': `${20 + (n % 70)}%` }} />;
    case 'menu': return <span className="tc-menu"><i /><i /><i /></span>;
    case 'stepper': return <span className="tc-stepper"><b>−</b><b>{n % 9}</b><b>+</b></span>;
    case 'swatch': return <span className="tc-swatch" style={{ background: FACE_TINTS[(n + 2) % FACE_TINTS.length] }} />;
    case 'input': return <span className="tc-input"><i /></span>;
    default: return <svg viewBox="0 0 36 36" className="tc-icon" data-accent={accent || undefined}><path d={GLYPHS[GLYPH_LIST[n % GLYPH_LIST.length]]} /></svg>;
  }
}
const Cells = React.memo(function Cells() {
  return (
    <div className="tb-cells">
      {CELLS.map((x) => (
        <span key={`${x.r}-${x.c}`} className="tb-cell" style={{ left: `${x.c * 80}em`, top: `${x.r * 80}em` }}>
          <Cell {...x} />
        </span>
      ))}
    </div>
  );
});

const Icon = ({ name }) => (
  <svg viewBox="0 0 36 36" className="tb-icon">
    {ICONS[name].map((d) => <path key={d} d={d} />)}
  </svg>
);

export default function ToolbarShow() {
  const stage = useRef(null);
  const hand = useRef(null);
  const [s, setS] = useState(REST);
  const [kind, setKind] = useState('hand');
  const [pressed, setPressed] = useState(false);
  const [shown, setShown] = useState(false);
  const [flash, setFlash] = useState('');

  useEffect(() => {
    const el = stage.current;
    const h = hand.current;
    if (!el || !h) return undefined;
    if (still()) { setS(USED); return undefined; }

    let alive = true;
    let visible = false;
    const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: 0.35 }) : null;
    if (io) io.observe(el); else visible = true;

    const Stop = {};
    const wait = (ms) => new Promise((ok, no) => setTimeout(() => (alive ? ok() : no(Stop)), ms));
    const onScreen = async () => { while (!visible || document.hidden) await wait(300); };
    let at = { x: 0, y: 0 };
    const point = (sel, fx = 0.5, fy = 0.5) => {
      const a = el.getBoundingClientRect();
      const t = el.querySelector(sel);
      if (!t) return null;
      const r = t.getBoundingClientRect();
      const p = { x: r.left - a.left + r.width * fx, y: r.top - a.top + r.height * fy };
      return p.x > 4 && p.y > 4 && p.x < a.width - 4 && p.y < a.height - 4 ? p : null;
    };
    const place = (p, ms, ease = 'cubic-bezier(0.45, 0, 0.2, 1)') => {
      h.style.transition = ms ? `transform ${ms}ms ${ease}` : 'none';
      h.style.transform = `translate(${p.x}px, ${p.y}px)`;
      at = p;
    };
    const move = async (p) => {
      const ms = Math.round(Math.min(820, Math.max(300, Math.hypot(p.x - at.x, p.y - at.y) * 1.5)));
      place(p, ms);
      await wait(ms + 110);
    };
    // the hand presses on the middle of a button; the button lights while it is held, and the change lands
    const press = async (t, change, hold = 620) => {
      await onScreen();
      const p = point(`[data-t="${t}"]`);
      if (!p) return false;
      setKind('hand');
      await move(p);
      setPressed(true);
      setFlash(t);
      await wait(110);
      setS((o) => ({ ...o, ...change, active: t }));
      await wait(110);
      setPressed(false);
      setFlash('');
      await wait(hold);
      return true;
    };

    (async () => {
      try {
        for (;;) {
          await onScreen();
          setS(REST);
          const home = { x: el.clientWidth * 0.3, y: el.clientHeight + 30 };
          place(home, 0);
          await wait(500);
          setShown(true);
          await wait(250);

          await press('lay-middle', { layout: 'middle' });
          await press('lay-left', { layout: 'left' });
          await press('al-top', { v: 'top' });
          await press('al-left', { h: 'left' });
          await press('al-right', { h: 'right' });
          await press('al-bottom', { v: 'bottom' });
          await press('al-centre', { v: 'centre', h: 'centre' });
          await press('frame', { frame: true }, 800);
          await press('dot', { colour: 1 }, 900);
          await press('lay-right', { layout: 'right' }, 900);
          await press('trash', { gone: true, frame: false }, 1500);

          await move(home);
          setShown(false);
          await wait(450);
        }
      } catch (e) {
        if (e !== Stop) throw e;
      }
    })();

    return () => { alive = false; if (io) io.disconnect(); };
  }, []);

  const accent = COLOURS[s.colour];
  return (
    <div className="tb" ref={stage} aria-hidden="true" style={{ '--tb-accent': accent }}>
      <div className="tb-sheet">
        <Cells />
        {/* the panel cut out of the lower right, and the card on it */}
        <div className="tb-panel">
          <div className="tb-card" data-layout={s.layout} data-v={s.v} data-h={s.h} data-gone={s.gone || undefined} data-frame={s.frame || undefined}>
            <i className="tb-pic" />
            <span className="tb-lines"><i /><i /><i /></span>
            <span className="tb-lines tb-lines-b"><i /><i /></span>
            <b className="tb-handle" data-c="tl" /><b className="tb-handle" data-c="tr" /><b className="tb-handle" data-c="bl" /><b className="tb-handle" data-c="br" />
          </div>
        </div>

        {/* the rest of the stage (the user, 2026-11-30: "fill it up"): simple parts scattered on the paper, in
            the toolbar's colours, some cropped at the edges; the layers, swatches and sizes follow the card */}
        <div className="tb-part tb-layers">
          <span className="tb-label">Layers</span>
          <span className="tb-row"><i className="tb-glyph tb-g-frame" />Panel</span>
          <span className="tb-row tb-row-in" data-on={!s.gone || undefined} data-gone={s.gone || undefined}><i className="tb-glyph tb-g-group" />Card</span>
          <span className="tb-row tb-row-in2"><i className="tb-glyph tb-g-pic" />Picture</span>
          <span className="tb-row tb-row-in2"><i className="tb-glyph tb-g-text" />Text</span>
        </div>

        <div className="tb-part tb-swatches">
          {['#fd2205', '#2e9bff', '#16a34a', '#f5a524', '#141b34'].map((c) => <i key={c} style={{ background: c }} data-on={c === accent || undefined} />)}
        </div>

        <div className="tb-part tb-slider">
          <span className="tb-quiet">Radius</span>
          <span className="tb-track"><i style={{ width: '42%' }} /><b style={{ left: '42%' }} /></span>
          <span className="tb-num">14</span>
        </div>

        <div className="tb-part tb-zoom"><span className="tb-quiet">−</span><span>100%</span><span className="tb-quiet">+</span></div>

        <div className="tb-part tb-auto"><span>Auto layout</span><span className="tb-switch" data-on><i /></span></div>

        <div className="tb-part tb-type"><span className="tb-aa">Aa</span><span>Inter</span><span className="tb-quiet">Medium · 16</span></div>

        <div className="tb-part tb-size"><span className="tb-quiet">W</span><span>200</span><span className="tb-quiet">H</span><span>80</span></div>

        <div className="tb-peer">
          <svg viewBox="0 0 24 24"><path d="M5 3l14 7.5-6.2 1.7L10 18.5z" /></svg>
          <span>Ada</span>
        </div>

        <div className="tb-part tb-comment"><i className="tb-face">T</i><span>Can the picture sit on the right?</span></div>

        <div className="tb-part tb-export"><span>Export</span></div>

        <div className="tb-bar">
          {BAR.map((b) => (
            <span key={b.t} className="tb-btn" data-t={b.t} data-on={s.active === b.t || undefined} data-flash={flash === b.t || undefined}>
              <Icon name={b.icon} />
            </span>
          ))}
          <span className="tb-btn tb-dot" data-t="dot" data-flash={flash === 'dot' || undefined}><i /></span>
        </div>
      </div>

      <span className="tb-hand" ref={hand} data-shown={shown || undefined} data-pressed={pressed || undefined} data-kind={kind}>
        <svg viewBox="0 0 24 24"><path d="M8.6 13.2V4.4a1.8 1.8 0 0 1 3.6 0v6.1h.3V9.8a1.75 1.75 0 0 1 3.5 0v1.1h.3v-.5a1.75 1.75 0 0 1 3.5 0v1.3a1.65 1.65 0 0 1 2.4 1.5v3.1c0 3.7-3 6.7-6.7 6.7h-1.4a6.6 6.6 0 0 1-5.6-3.1l-2.8-4.3a1.8 1.8 0 0 1 2.9-2.1z" fill="#fff" stroke="#111" strokeWidth="1.3" strokeLinejoin="round" /></svg>
      </span>
    </div>
  );
}
