import React, { useEffect, useRef } from 'react';
import {
  ChatFeedback01Icon, Search01Icon, Quiz03Icon, SquareArrowReload01Icon, Discount01Icon, CloudServerIcon, Rocket01Icon,
  Analytics01Icon, UserGroupIcon, Bug01Icon, ChartLineData01Icon, CustomerSupportIcon, Target02Icon, Megaphone01Icon, MapsIcon,
} from '@hugeicons/core-free-icons';

/* The "Product Life Cycle: Build What Ships" figure, live (the user, 2026-12-04: "lets animate the build products that
   ship frame … let them all be hashed up and then randomly reveal different words from behind the hashes, no specified
   or expected word per slide"). Rebuilt from the Figma frame ("Building is making · selection loop", node 174:1679 in AI
   for Designers cohort page) in its own units, 2354 × 2195, and scaled to the column:
     - every tile starts covered in its grain (the frame's noise fill), the "hashes";
     - at random, a tile clears on a row of # marks, which roll away as the word rolls in (the way Paul's name rolls\n       on the front page), holds, rolls back, and the tile closes;
     - the word and the tile are both picked at random each time, from a pool of product life cycle words, each with
       its Hugeicons icon drawn the frame's way (the outline filled with a light tint, lines in the deep tone).
   Pauses off screen; with reduced motion it rests on the frame as drawn (its six words showing). */

const W = 2354, H = 2195;
const TW = 604.206, TH = 221.904, PITCH = 624.708, ROW = 233.964;
// the tile rows as laid out in Figma: [top, left of the first tile]
const ROWS = [[1025.1, -373.86], [1259.06, -12.0], [1493.03, -373.86], [1726.99, -135.48], [1960.96, -373.86]];
const SLOTS = [{ x: 563.2, y: 791.14 }, { x: 1881.36, y: 791.14 }];
for (const [y, x0] of ROWS) for (let x = x0; x < W; x += PITCH) SLOTS.push({ x, y });
// a word can show only in a tile that's wholly in the frame
const OPEN = SLOTS.map((s, i) => i).filter((i) => SLOTS[i].x >= -20 && SLOTS[i].x + TW <= W + 20);

// the frame's six icon tints: [fill, line]
const TINT = {
  blue: ['#96EDFE', '#0379BE'], purple: ['#E1C2FC', '#7D3FB0'], pink: ['#FBCBFE', '#93245D'],
  green: ['#6AF7B8', '#3E8E60'], lime: ['#E0FE9F', '#17891B'], orange: ['#FEC2B5', '#F38830'],
};
const WORDS = [
  ['FEEDBACK', ChatFeedback01Icon, 'blue'], ['RESEARCH', Search01Icon, 'purple'], ['TESTING', Quiz03Icon, 'pink'],
  ['ITERATING', SquareArrowReload01Icon, 'green'], ['PRICING', Discount01Icon, 'lime'], ['CI/CD', CloudServerIcon, 'orange'],
  ['LAUNCH', Rocket01Icon, 'orange'], ['ANALYTICS', Analytics01Icon, 'blue'], ['USERS', UserGroupIcon, 'purple'],
  ['BUGS', Bug01Icon, 'pink'], ['METRICS', ChartLineData01Icon, 'green'], ['SUPPORT', CustomerSupportIcon, 'blue'],
  ['GOALS', Target02Icon, 'lime'], ['MARKETING', Megaphone01Icon, 'pink'], ['ROADMAP', MapsIcon, 'orange'],
];
// as drawn in Figma, for reduced motion: [slot, word]
const DRAWN = [[slotAt(1025.1, 875.5), 0], [slotAt(1259.06, -12), 2], [slotAt(1493.03, 1500.2), 3], [slotAt(1726.99, 489.2), 4], [slotAt(1960.96, 1500.2), 5]];
function slotAt(y, x) { return SLOTS.findIndex((s) => Math.abs(s.y - y) < 1 && Math.abs(s.x - x) < 2); }

// a Hugeicons icon as the frame draws it: its longest path (the outline) filled with the light tint
function iconSvg(icon, [fill, line]) {
  const paths = icon.filter(([tag]) => tag === 'path' || tag === 'circle' || tag === 'rect');
  const outline = paths.reduce((a, b) => (((b[1].d || '').length > (a[1].d || '').length) ? b : a), paths[0]);
  const attr = (o) => Object.entries(o).filter(([k]) => k !== 'key').map(([k, v]) => {
    const name = k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
    return `${name}="${v === 'currentColor' ? line : v}"`;
  }).join(' ');
  // the filled outline goes underneath, so the lines inside it stay on top
  const body = [outline, ...icon.filter((el) => el !== outline)].map((el) => {
    const [tag, o] = el;
    const extra = el === outline ? { fill } : {};
    return `<${tag} ${attr({ ...o, ...extra })} />`;
  }).join('');
  return `<svg viewBox="0 0 24 24" width="77" height="77" fill="none" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}

// the tiles' grain, as the frame's monotone noise: half the pixels tinted
function grain(rgba) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'); x.fillStyle = rgba;
  for (let i = 0; i < 64; i++) for (let j = 0; j < 64; j++) if (Math.random() < 0.5) x.fillRect(i, j, 1, 1);
  return `url(${c.toDataURL()})`;
}

const rand = (a, b) => a + Math.random() * (b - a);
// the tile clears on shuffling characters, then the word decodes the way "Paul Elite" does on paulelite.com
// (components/home/GlitchName.tsx there): every letter shuffles through random characters, a few flashing a saturated
// accent, and each locks in at its own random moment; on the way out each breaks back into the shuffle
const OPEN_MS = 320, CLOSE_MS = 280, TICK_MS = 60, MIN_SETTLE = 252, MAX_SETTLE = 956;
const POOL = 'ABDEGHKNPQRSUXYZ0123456789#$%&*+=?!@~';   // letters, numbers and symbols
const ACCENTS = ['#185277', '#F5561F', '#92D3F9', '#FDD339', '#BA90FE', '#9FE000', '#FF4AF1', '#FFE401', '#A3AC77', '#695F84'];
const ACCENT_CHANCE = 0.3;
const pick = (s) => s[Math.floor(Math.random() * s.length)];
const esc = (c) => (c === '<' ? '&lt;' : c === '&' ? '&amp;' : c);

export default function ShipFigure() {
  const box = useRef(null);
  useEffect(() => {
    const root = box.current;
    const stage = root.querySelector('.sh-stage');
    const fit = () => stage.style.setProperty('--s', root.clientWidth / W);
    const ro = new ResizeObserver(fit); ro.observe(root); fit();
    root.style.setProperty('--grain-l', grain('rgba(132, 102, 57, .33)'));
    root.style.setProperty('--grain-d', grain('rgba(240, 220, 170, .11)'));
    const slots = [...root.querySelectorAll('.sh-slot')].map((el) => ({
      el, tile: el.querySelector('.sh-tile'), ico: el.querySelector('.sh-ico'), word: el.querySelector('.sh-word'), live: null,
    }));
    const show = (s, w) => { s.ico.innerHTML = iconSvg(WORDS[w][1], TINT[WORDS[w][2]]); };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const [i, w] of DRAWN) { const s = slots[i]; show(s, w); s.word.textContent = WORDS[w][0]; s.ico.style.opacity = '1'; s.tile.style.opacity = '0'; }
      return () => ro.disconnect();
    }

    const settle = () => MIN_SETTLE + Math.random() * (MAX_SETTLE - MIN_SETTLE);
    // one reveal: the tile clears on #, the word decodes in, holds, decodes back to #, and the tile closes
    const start = (now) => {
      const free = OPEN.filter((i) => !slots[i].live);
      const used = new Set(slots.filter((s) => s.live).map((s) => s.live.w));
      const words = WORDS.map((_, i) => i).filter((i) => !used.has(i));
      if (!free.length || !words.length) return;
      const s = slots[free[Math.floor(Math.random() * free.length)]];
      const w = words[Math.floor(Math.random() * words.length)];
      const n = WORDS[w][0].length;
      const inAt = OPEN_MS * 0.4, inSet = Array.from({ length: n }, settle);
      const outAt = inAt + MAX_SETTLE + rand(1400, 2400), outSet = Array.from({ length: n }, settle);
      s.live = { w, t0: now, inAt, inSet, outAt, outSet, end: outAt + Math.max(...outSet) + 160 + CLOSE_MS, tick: -1 };
      show(s, w); s.ico.style.opacity = '0';
      s.word.textContent = Array.from({ length: n }, () => pick(POOL)).join('');
    };
    const paint = (now) => {
      for (const s of slots) {
        const L = s.live; if (!L) continue;
        const t = now - L.t0, text = WORDS[L.w][0];
        if (t >= L.end) { s.live = null; s.tile.style.opacity = '1'; s.tile.style.transform = ''; continue; }
        // the tile: off in OPEN_MS, back on over the last CLOSE_MS
        const off = Math.min(1, t / OPEN_MS), on = Math.max(0, (t - (L.end - CLOSE_MS)) / CLOSE_MS);
        const ease = (u) => 1 - (1 - u) ** 3;
        const vis = 1 - ease(off) + ease(on);
        s.tile.style.opacity = vis.toFixed(3);
        s.tile.style.transform = `scale(${(0.96 + 0.04 * vis).toFixed(4)})`;
        // the icon comes with the word and leaves with it
        const icoIn = Math.min(1, Math.max(0, (t - L.inAt) / 240)), icoOut = Math.min(1, Math.max(0, (t - L.outAt - 200) / 240));
        s.ico.style.opacity = (icoIn * (1 - icoOut)).toFixed(3);
        // the letters change every TICK_MS while any is still shuffling
        const tick = Math.floor(t / TICK_MS);
        if (tick === L.tick) continue;
        L.tick = tick;
        let html = '', moving = false;
        for (let i = 0; i < text.length; i++) {
          const a = t - L.inAt, b = t - L.outAt;
          let ch, col = null;
          // shuffling from the start; each letter locks in at its own moment, holds, and breaks back into the
          // shuffle at its own moment on the way out (the tile closes over it): never a row of #
          const settled = a >= L.inSet[i] && !(b >= L.outSet[i]);
          if (settled) ch = text[i]; else { ch = text[i] === '/' ? '/' : pick(POOL); moving = true; }
          if (moving && ch !== text[i] && ch !== '#') col = Math.random() < ACCENT_CHANCE ? pick(ACCENTS) : 'var(--sh-mute)';
          html += col ? `<span style="color:${col}">${esc(ch)}</span>` : esc(ch);
          moving = false;
        }
        if (s.word.dataset.p !== html) { s.word.innerHTML = html; s.word.dataset.p = html; }
      }
    };

    // a clock that only runs while the figure is on screen
    let raf = 0, last = 0, clock = 0, next = 400, visible = false;
    const loop = (now) => {
      clock += last ? Math.min(64, now - last) : 16; last = now;
      if (clock >= next && slots.filter((s) => s.live).length < 4) { start(clock); next = clock + rand(650, 1300); }
      paint(clock);
      raf = visible ? requestAnimationFrame(loop) : 0;
      if (!raf) last = 0;
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }, { threshold: 0.05 });
    io.observe(root);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="sh" ref={box} role="img" aria-label="Building is making, launching is proving: a wall of covered tiles where words like feedback, testing, pricing and launch surface at random, one tile at a time.">
      <div className="sh-stage" aria-hidden="true">
        {SLOTS.map((s, i) => (
          <div key={i} className="sh-slot" style={{ left: s.x, top: s.y, width: TW, height: TH }}>
            <div className="sh-card"><span className="sh-ico" /><span className="sh-word" /></div>
            <div className="sh-tile" />
          </div>
        ))}
        <div className="sh-band" />
        <div className="sh-bar"><i style={{ background: '#FF5F57' }} /><i style={{ background: '#FEBC2E' }} /><i style={{ background: '#28C840' }} /></div>
        <div className="sh-title">Building is making<br />Launching is proving</div>
      </div>
    </div>
  );
}
