import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './typecard.css';

/* The typography handbook's card drawing (the user, 2026-11-30, from Figma "AI for Designers cohort page": the card
   19:6048, its rest state 17:6020, the storyboard frames 93-97).

   At rest: a large grey "Au…" in Hedvig Letters Serif, the A a fifth of the way in, nothing else. On hover it plays
   like a showcase: forty typographic ideas in a random order ("lets make a list of 40 that would show up randomly,
   including lists, paragraphs and all that; the paragraph would be made up with august and the list will be months
   of the year"). Three kinds of scene:
     - the word "August", stepping left and right in smooth stops to the letters each idea needs;
     - a paragraph about August;
     - the months of the year as a list.
   A cursor tells each idea: a fat triangular arrow most of the time, an open palm only when it's about to take hold
   of something, a closed hand while it drags (the user: "lets use a lot of arrows… should only show palms when they
   need to"). It moves slowly and deliberately, in shallow arcs, and stays on the card from one idea to the next,
   following the word as it steps and catching up with it. What it draws or picks out is striped in the colour of
   that idea's pill, and the pill names the idea once it has been shown. The visitor's own pointer is a small dot over
   the card, so it doesn't get in the way.
   Leaving the card pauses everything where it is, in grey; coming back carries on. The first idea is always cap
   height, where the word rests; it plays the ideas listed in PLAYING, in that order. */
const SIZE = 210; // px
const WORD = 'August';
const MOVE = 1300; // one step of the word's scroll
const KERN = 30; // px the s starts too far out
const TRACK = 16; // px each gap opens
const PILLS = [['#fdc705', '#000'], ['#2a9efd', '#fff'], ['#ff6fae', '#000'], ['#22c55e', '#000'], ['#ff8a3d', '#000'], ['#a78bfa', '#000']];

const PARA = 'August is the month the year exhales. The days run long, the light turns gold, and the city slows down enough to read. In August we finish the books we started in June.';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const FIGS = ['1,118', '8,604', '11,190', '7,481', '9,316', '10,011', '1,711', '12,881'];

// the forty: kind, which letter the word stops on and where (word scenes), and how long the idea holds
const W = (id, label, letter, at, hold = 3400) => ({ id, label, kind: 'word', letter, at, hold });
const D = (id, label, doc, hold = 3600) => ({ id, label, kind: 'doc', doc, hold });
const SCENES = [
  W('cap', 'cap height', 0, 0.21), // where the word rests (Figma 17:6020)
  W('x', 'x-height', 0, 0.05),
  W('desc', 'descender', 2, 0.12),
  W('kern', 'kerning', 3, 0.1, 3800),
  W('track', 'tracking', 3, 0.03, 3800),
  W('asc', 'ascender', 4, 0.16),
  W('base', 'baseline', 0, 0.05),
  W('counter', 'counter', 0, 0.22),
  W('serif', 'serifs', 0, 0.22, 3800),
  W('stem', 'stem', 1, 0.12),
  W('bowl', 'bowl', 2, 0.16),
  W('weight', 'weight', 0, 0.05),
  W('slant', 'slant', 0, 0.05),
  W('case', 'uppercase', 0, 0.05),
  W('smallcaps', 'small caps', 0, 0.05),
  W('size', 'font size', 0, 0.05),
  W('bearing', 'sidebearings', 1, 0.14),
  W('contrast', 'stroke contrast', 0, 0.22, 3800),
  D('leading', 'line height', 'p'),
  D('measure', 'measure', 'p'),
  D('align', 'alignment', 'p', 4200),
  D('justify', 'justified', 'p'),
  D('rag', 'rag', 'p'),
  D('widow', 'widow', 'p', 3800),
  D('balance', 'balanced lines', 'head'),
  D('pspace', 'paragraph spacing', 'two'),
  D('indent', 'indent', 'p'),
  D('dropcap', 'drop cap', 'p'),
  D('hang', 'hanging punctuation', 'quote'),
  D('hyphen', 'hyphenation', 'narrow'),
  D('hierarchy', 'hierarchy', 'head2'),
  D('wspace', 'word spacing', 'p'),
  D('quotes', 'smart quotes', 'straight'),
  D('dash', 'en dash', 'straight'),
  D('markers', 'list markers', 'list'),
  D('hanging', 'hanging indent', 'list2'),
  D('tnum', 'tabular figures', 'figs'),
  D('numalign', 'aligned figures', 'figs'),
  D('lspace', 'list spacing', 'list'),
  D('columns', 'columns', 'list'),
];
const pillOf = (i) => PILLS[i % PILLS.length];
/* What the card plays (the user, 2026-11-30: "lets stick to the typography values we had before, any one i want us
   to add i'd let you know"): the first five, in their old order. The other thirty-five stay written and can be
   checked with ?tc=<id>; the full list is on the Figma file for the user to choose from. To add one, put its id here. */
const PLAYING = ['cap', 'x', 'desc', 'kern', 'track'];
const shuffle = () => PLAYING.map((id) => SCENES.findIndex((x) => x.id === id)).filter((i) => i >= 0);

const GUESS = { asc: 0.98, desc: 0.27, x: 0.49, cap: 0.7, dsc: 0.24, uR: 0.52, sL: -0.03, t: 0.62 };
function measure() {
  const c = document.createElement('canvas').getContext('2d');
  c.font = `200px "Hedvig Letters Serif"`;
  const q = (ch) => c.measureText(ch);
  const x = q('x');
  if (!x.fontBoundingBoxAscent) return GUESS;
  return {
    uR: q('u').actualBoundingBoxRight / 200, sL: q('s').actualBoundingBoxLeft / 200, asc: x.fontBoundingBoxAscent / 200,
    desc: x.fontBoundingBoxDescent / 200, x: x.actualBoundingBoxAscent / 200, cap: q('H').actualBoundingBoxAscent / 200,
    dsc: q('g').actualBoundingBoxDescent / 200, t: q('t').actualBoundingBoxAscent / 200,
  };
}

// the cursors, each drawn with its hot spot at (0, 0)
const ARROW = 'M0 0 L15.5 6.6 L8.6 8.9 L5.9 16 Z'; // fat triangle with a dip at its back
const PALM = 'M-4.4 2.4V-6.4a1.8 1.8 0 0 1 3.6 0v6.1h.3V-1a1.75 1.75 0 0 1 3.5 0v1.1h.3v-.5a1.75 1.75 0 0 1 3.5 0v1.3a1.65 1.65 0 0 1 2.4 1.5v3.1c0 3.7-3 6.7-6.7 6.7h-1.4a6.6 6.6 0 0 1-5.6-3.1l-2.8-4.3a1.8 1.8 0 0 1 2.9-2.1z';
const GRAB = 'M-5.6 1a1.8 1.8 0 0 1 3.5-.4V0a1.75 1.75 0 0 1 3.5 0v.5a1.75 1.75 0 0 1 3.5.2v.6a1.65 1.65 0 0 1 2.9 1.1v4c0 3.7-3 6.7-6.7 6.7h-1.4a6.6 6.6 0 0 1-5.6-3.1L-8 6.6a1.8 1.8 0 0 1 2.4-2.5z';

export default function TypeCard() {
  const box = useRef(null);
  const show = useRef(null);
  const blue = useRef(null);
  const over = useRef(null);
  const docEl = useRef(null);
  const handEl = useRef(null);
  const gapEl = useRef(null);
  const leverR = useRef(null);
  const readEl = useRef(null);
  const handAt = useRef(null); // where the cursor rests, in the card's px; null until it first comes in
  const lastShift = useRef(null);
  const [m, setM] = useState(GUESS);
  const [w, setW] = useState(354);
  const [H, setH] = useState(268);
  const [offs, setOffs] = useState(null); // each letter's left and width in the word, px
  const [on, setOn] = useState(false);
  const [step, setStep] = useState(-1); // the scene's index in SCENES
  const [still, setStill] = useState(false); // the scene has arrived and is being shown
  const [told, setTold] = useState(false); // the cursor has shown the idea: its pill can show
  const [frozen, setFrozen] = useState(null); // where the word was when the pointer left, px
  const [round, setRound] = useState(0); // remounts a scene's document each time it plays
  const onRef = useRef(false);
  onRef.current = on;
  // ?tc=<idea id>[,<id>…] plays just those ideas, for checking one
  const only = typeof location !== 'undefined' && new URLSearchParams(location.search).get('tc')?.split(',').map((id) => SCENES.findIndex((x) => x.id === id)).filter((i) => i >= 0);
  const clock = useRef({ i: 0, order: only?.length ? only : shuffle(), stillAt: 0, left: null, only: only?.length ? only : null });
  const paused = useRef(null);
  const lastWord = useRef(0); // the last word scene, for where the word waits during a paragraph or list
  const tagPos = useRef(null);
  const prevKind = useRef('word');

  const tip = (p, s = 1) => `translate(${p[0]}px, ${p[1]}px) scale(${s})`;
  const park = () => { const h = handEl.current; if (h && handAt.current) { h.style.transform = tip(handAt.current); h.style.opacity = '1'; } };

  useEffect(() => {
    document.fonts?.load(`${SIZE}px "Hedvig Letters Serif"`, WORD).then(() => setM(measure())).catch(() => {});
  }, []);
  useLayoutEffect(() => {
    const read = () => {
      const el = box.current; if (!el) return;
      setW(el.clientWidth); setH(el.clientHeight);
      const spans = [...el.querySelectorAll('.tc-show .tc-grey > span')];
      setOffs(spans.map((s) => [s.offsetLeft, s.offsetWidth]));
    };
    read();
    document.fonts?.ready.then(read);
    addEventListener('resize', read);
    return () => removeEventListener('resize', read);
  }, [m]);

  // hovering or focusing the card plays it; a touch screen plays it while the card is in view
  useEffect(() => {
    const card = box.current?.closest('a, li');
    if (!card) return;
    const start = () => setOn(true), stop = () => setOn(false);
    card.addEventListener('pointerenter', start); card.addEventListener('pointerleave', stop);
    card.addEventListener('focusin', start); card.addEventListener('focusout', stop);
    let io;
    if (matchMedia('(hover: none)').matches) {
      io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.6 });
      io.observe(card);
    }
    return () => {
      card.removeEventListener('pointerenter', start); card.removeEventListener('pointerleave', stop);
      card.removeEventListener('focusin', start); card.removeEventListener('focusout', stop);
      io?.disconnect();
    };
  }, []);

  // the scenes: arrive, show the idea, move on. Leaving pauses it where it is; coming back carries on.
  useEffect(() => {
    const c = clock.current;
    const sceneAt = () => c.order[c.i];
    if (!on) {
      if (!c.started) return;
      if (show.current) setFrozen(new DOMMatrix(getComputedStyle(show.current).transform).m41);
      if (c.stillAt) c.left = Math.max(0, SCENES[sceneAt()].hold - (performance.now() - c.stillAt));
      c.stillAt = 0;
      setStill(false);
      return;
    }
    c.started = true;
    let t;
    const stop = (hold) => { c.stillAt = performance.now() - (SCENES[sceneAt()].hold - hold); setStill(true); t = setTimeout(next, hold); };
    const next = () => {
      const was = SCENES[sceneAt()].kind;
      c.i += 1;
      if (c.i >= c.order.length) { c.order = c.only || shuffle(); c.i = 0; }
      go(was === 'word' && SCENES[sceneAt()].kind === 'word' ? MOVE + 620 : MOVE);
    };
    const go = (wait) => { c.left = null; c.stillAt = 0; setStep(sceneAt()); setRound((r) => r + 1); setStill(false); t = setTimeout(() => stop(SCENES[sceneAt()].hold), wait); };
    const was = frozen;
    setFrozen(null);
    if (c.left != null) { setStep(sceneAt()); stop(c.left); }
    else go(was == null ? 600 : MOVE);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on]);

  const base = 164;
  const y = { cap: base - m.cap * SIZE, x: base - m.x * SIZE, base, desc: base + m.dsc * SIZE, t: base - m.t * SIZE };
  const s = SCENES[step];
  const cur = s?.id;
  const isDoc = s?.kind === 'doc';
  if (s && !isDoc) lastWord.current = step;
  const ws = SCENES[lastWord.current];
  const o = offs || [...WORD].map((_, i) => [i * 100, 100]);
  const shift = frozen ?? Math.round(ws.at * w - o[ws.letter][0]);
  const X = (i) => shift + o[i][0];
  const gap = [o[3][0] + (m.uR - 0.07) * SIZE, o[4][0] + (0.05 - m.sL) * SIZE];
  const pill = pillOf(Math.max(0, step));
  // this step's word move is a drag when the word was already showing
  const dragging = !!s && !isDoc && prevKind.current === 'word';
  useEffect(() => { if (s) prevKind.current = s.kind; });

  // between two word ideas the cursor takes hold of the word and drags it to where the next idea needs it (the user,
  // 2026-11-30: "it should be the hand dragging the text as it moves on the x axis"). The word's own move waits 620ms
  // for it (data-drag), then both run on the same curve for the same time.
  const dragMove = useRef(null);
  useEffect(() => {
    const prev = lastShift.current;
    lastShift.current = shift;
    const h = handEl.current;
    if (!on || still || prev == null || !h || prev === shift || isDoc || !dragging) return;
    const d = shift - prev;
    const from = handAt.current || [w / 2, H + 30];
    const gy = (y.x + y.base) / 2;
    const lo = 30 - Math.min(0, d), hi = w - 30 - Math.max(0, d);
    const gx = lo <= hi ? Math.min(hi, Math.max(lo, from[0])) : d < 0 ? w - 30 : 30;
    const to = [Math.min(w - 16, Math.max(16, gx + d)), gy];
    handAt.current = [to[0] + 14, to[1] + 22];
    const total = 620 + MOVE + 520;
    const f = (ms) => ms / total;
    const a = h.animate([
      { offset: 0, transform: tip(from), opacity: 1, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' },
      { offset: f(470), transform: tip([gx, gy]), opacity: 1 },
      { offset: f(620), transform: tip([gx, gy], 0.85), opacity: 1, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' },
      { offset: f(620 + MOVE), transform: tip(to, 0.85), opacity: 1 },
      { offset: f(620 + MOVE + 140), transform: tip(to), opacity: 1, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' },
      { offset: 1, transform: tip(handAt.current), opacity: 1 },
    ], { duration: total, fill: 'forwards' });
    const kinds = [[300, 'palm'], [480, 'grab'], [620 + MOVE + 140, 'palm'], [620 + MOVE + 420, 'arrow']].map(([ms, k]) => setTimeout(() => { h.dataset.kind = k; }, ms));
    dragMove.current = { a, kinds };
    a.onfinish = () => { park(); a.cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, on]);
  useEffect(() => { // paused with the pointer gone, carried on when it comes back
    const dm = dragMove.current;
    if (!dm || dm.a.playState === 'finished' || dm.a.playState === 'idle') return;
    if (!on) { dm.a.pause(); dm.kinds.forEach(clearTimeout); } else dm.a.play();
  }, [on]);

  // the word's dark copy shows only a band of it, [top, bottom] in px
  function clip(a, b) { return `inset(${a}px -2000px calc(100% - ${b}px) -2000px)`; }
  const FINAL = { cap: [y.cap - 2, y.base], x: [y.x, y.base], desc: [y.base, y.desc + 3] };
  const FULL = [-40, H + 40];

  // each scene's demonstration, once it has arrived
  useEffect(() => {
    const h = handEl.current;
    if (!still || !h || !s) return;
    const T = s.hold;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const card = box.current.getBoundingClientRect();
    const rel = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - card.left, y: r.top - card.top, w: r.width, h: r.height, r: r.right - card.left, b: r.bottom - card.top }; };
    const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)'; // smooth and deliberate
    const glideMs = (a, b) => Math.round(Math.min(950, Math.max(480, Math.hypot(b[0] - a[0], b[1] - a[1]) * 2.2)));
    let toldAt = 0.55;
    // things that happen at a moment in the scene, kept in step when the scene is paused and resumed: [ms, fn]
    let acts = [];
    const undo = [];
    const timeline = (anims) => {
      const done = anims[0]?.currentTime || 0;
      const timers = [setTimeout(() => {
        // the pill comes up beside the cursor, wherever it is now (the user: "should always spawn beside the cursor")
        const mm = new DOMMatrix(getComputedStyle(h).transform);
        tagPos.current = [Math.min(w - 130, Math.max(8, mm.m41 + 16)), Math.min(H - 20, Math.max(24, mm.m42 + 34))];
        setTold(true);
      }, Math.max(0, T * toldAt - done))];
      for (const a of acts) if (!a.ran) timers.push(setTimeout(() => { a.ran = true; a.fn(); }, Math.max(0, a.ms - done)));
      return timers;
    };
    const end = (anims, timers) => () => {
      timers.forEach(clearTimeout);
      anims.cancelLoop?.();
      if (!onRef.current) { anims.forEach((a) => a.pause()); paused.current = { step, round: roundRef.current, anims, acts, undo }; return; }
      anims.forEach((a) => a.cancel()); setTold(false);
      undo.forEach((f) => f());
      over.current?.replaceChildren();
      h.dataset.kind = 'arrow';
      park();
    };
    if (paused.current?.step === step && paused.current.round === roundRef.current) {
      const p = paused.current; paused.current = null;
      acts = p.acts; undo.push(...p.undo);
      p.anims.forEach((a) => a.play());
      return end(p.anims, timeline(p.anims));
    }
    if (paused.current) { paused.current.anims.forEach((a) => a.cancel()); paused.current.undo.forEach((f) => f()); over.current?.replaceChildren(); paused.current = null; }

    const anims = [];
    const at = (ms, fn) => acts.push({ ms, fn });
    const letters = (n) => [...show.current.querySelectorAll(`[data-ch="${n}"]`)];
    const words = () => [...show.current.querySelectorAll('.tc-word')];
    const opts = { duration: T, fill: 'forwards' };
    // something moved in step with the cursor: [ms, value] pairs (under reduced motion it just changes)
    const keep = (el, prop, pts) => anims.push(el.animate(pts.map(([t, v]) => ({ offset: Math.min(1, t / T), easing: reduce ? 'steps(1, end)' : EASE, [prop]: v })), opts));
    // a striped mark in the scene's colour, in the card's px
    const mark = (x, yy, ww, hh, cls = '') => {
      const el = document.createElement('i');
      el.className = `tc-mark ${cls}`;
      Object.assign(el.style, { left: `${x}px`, top: `${yy}px`, width: `${ww}px`, height: `${hh}px`, opacity: 0 });
      over.current.append(el);
      return el;
    };
    const button = (x, yy, label) => {
      const el = document.createElement('b');
      el.className = 'tc-btn';
      el.innerHTML = label;
      Object.assign(el.style, { left: `${x}px`, top: `${yy}px`, opacity: 0 });
      over.current.append(el);
      return el;
    };

    // the cursor's script, from wherever it is: `to` glides (in a shallow arc), `palm` shows the open hand before it
    // takes hold, `press`/`release` dip it (a palm closes while pressed), `wait` pauses. Returns each step's end, ms.
    const script = (steps) => {
      // one continuous track for the cursor across every action in the scene: each call carries on from the last
      for (const st of steps) {
        if (st.wait) trk.t += st.wait;
        else if (st.palm) { trk.kind = 'palm'; trk.kinds.push([trk.t, 'palm']); }
        else if (st.press) { trk.t += 140; trk.dip = 0.85; if (trk.kind === 'palm') { trk.kind = 'grab'; trk.kinds.push([trk.t - 140, 'grab']); } }
        else if (st.release) { trk.t += 140; trk.dip = 1; if (trk.kind === 'grab') { trk.kind = 'palm'; trk.kinds.push([trk.t, 'palm']); } }
        else {
          const ms = st.ms ?? glideMs(trk.p, st.to);
          if (trk.dip === 1 && trk.kind !== 'arrow' && !st.keepKind) { trk.kind = 'arrow'; trk.kinds.push([trk.t, 'arrow']); }
          if (trk.dip === 1 && Math.hypot(st.to[0] - trk.p[0], st.to[1] - trk.p[1]) > 50) trk.frames.push({ t: trk.t + ms / 2, p: [(trk.p[0] + st.to[0]) / 2, Math.max(trk.p[1], st.to[1]) + 10], dip: 1, op: 1 });
          trk.t += ms; trk.p = st.to;
        }
        trk.frames.push({ t: trk.t, p: trk.p, dip: trk.dip, op: 1 });
        trk.marks.push(trk.t);
      }
      return trk.marks;
    };
    const trk = { t: 0, p: handAt.current || [w / 2, H + 30], dip: 1, kind: 'arrow', kinds: [[0, 'arrow']], marks: [], frames: [] };
    trk.frames.push({ t: 0, p: trk.p, dip: 1, op: handAt.current ? 1 : 0 });
    const finish = () => {
      if (trk.frames.length < 2) return;
      handAt.current = trk.p;
      if (trk.kind !== 'arrow') trk.kinds.push([trk.t + 260, 'arrow']);
      anims.unshift(h.animate(trk.frames.map((f) => ({ offset: Math.min(1, f.t / T), easing: EASE, opacity: f.op, transform: tip(f.p, f.dip) })), opts));
      for (const [ms, k] of trk.kinds) at(ms, () => { h.dataset.kind = k; });
    };
    const click = (p) => [{ to: p }, { press: true }, { release: true }];
    // the marks of one call only
    const call = (steps) => { const n = trk.marks.length; script(steps); return trk.marks.slice(n); };
    // draw a striped box from one corner to the other, the way a rectangle is drawn in Figma
    const drawBox = (x0, y0, x1, y1, then = []) => {
      const el = mark(x0, y0, 0, 0);
      const [, , pressAt, dragEnd] = call([{ to: [x0, y0] }, { palm: true }, { press: true }, { to: [x1, y1], ms: 900, keepKind: true }, { release: true }, ...then]);
      const r = (ww, hh, op) => ({ left: `${Math.min(x0, x0 + ww)}px`, top: `${Math.min(y0, y0 + hh)}px`, width: `${Math.abs(ww)}px`, height: `${Math.abs(hh)}px`, opacity: op });
      anims.push(el.animate([
        { ...r(0, 0, 0), offset: 0 }, { ...r(0, 0, 1), offset: pressAt / T, easing: EASE },
        { ...r(x1 - x0, y1 - y0, 1), offset: dragEnd / T }, { ...r(x1 - x0, y1 - y0, 1), offset: 0.92 }, { ...r(x1 - x0, y1 - y0, 0), offset: 1 },
      ], opts));
      const tall = Math.abs(y1 - y0) >= 10;
      read([[pressAt, 0], [dragEnd, Math.abs(tall ? y1 - y0 : x1 - x0)]], (v) => `${tall ? 'H' : 'W'} ${Math.round(v)}PX`, pressAt, dragEnd + 600);
      return { pressAt, dragEnd, el };
    };
    // a handle that the cursor takes hold of and drags from one point to another; returns when it was taken and let go
    const drag = (p0, p1, ms = 950, handle = true) => {
      const k = handle ? mark(p0[0] - 6, p0[1] - 6, 12, 12, 'tc-knob') : null;
      const [, , pressAt, dragEnd] = call([{ to: p0 }, { palm: true }, { press: true }, { to: p1, ms, keepKind: true }, { release: true }, { wait: 200 }, { to: [p1[0] + 16, p1[1] + 22] }]);
      if (k) anims.push(k.animate([{ opacity: 0, transform: 'none', offset: 0 }, { opacity: 1, transform: 'none', offset: 0.08 }, { opacity: 1, transform: 'none', offset: pressAt / T, easing: EASE }, { opacity: 1, transform: `translate(${p1[0] - p0[0]}px, ${p1[1] - p0[1]}px)`, offset: dragEnd / T }, { opacity: 1, transform: `translate(${p1[0] - p0[0]}px, ${p1[1] - p0[1]}px)`, offset: 0.92 }, { opacity: 0, transform: `translate(${p1[0] - p0[0]}px, ${p1[1] - p0[1]}px)`, offset: 1 }], opts));
      return { pressAt, dragEnd };
    };
    // a readout in Victor Mono that rides on the far side of the cursor and counts the value it's changing (the user,
    // 2026-11-30, Figma 23:6277: "something like this in the mono font, tracking the changes on the opposite side of
    // the hand"): [ms, value] points, a format, and when it shows
    const reads = [];
    const read = (pts, fmt, from = pts[0][0], to = pts[pts.length - 1][0] + 700) => reads.push({ pts, fmt, from, to });
    const fade = (el, from = 0.05) => anims.push(el.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: from }, { opacity: 1, offset: from + 0.06 }, { opacity: 1, offset: 0.92 }, { opacity: 0, offset: 1 }], opts));
    const lit = (fn) => { at(0, fn); };
    const dark = (band) => keep(blue.current, 'clipPath', [[0, clip(...band)], [T, clip(...band)]]);

    const run = RUN[cur];
    if (run) {
      const r = run({ T, s, w, H, y, X, o, m, shift, gap, rel, at, undo, keep, mark, button, script: call, click, read, drawBox, drag, fade, lit, dark, letters, words, clip, FINAL, FULL, doc: docEl.current, blue: blue.current, gapEl: gapEl.current, leverR: leverR.current, show: show.current, SIZE, KERN, TRACK, EASE });
      if (r != null) toldAt = Math.min(0.95, r / T);
    }
    finish();
    const rd = readEl.current;
    let raf = 0;
    if (reads.length && rd && !reduce) {
      const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
      const loop = () => {
        raf = requestAnimationFrame(loop);
        const t = anims[0]?.currentTime ?? 0;
        const r = reads.find((q) => t >= q.from && t <= q.to);
        if (!r) { rd.removeAttribute('data-show'); return; }
        let v = r.pts[0][1];
        for (let i = 1; i < r.pts.length; i++) {
          const [t0, v0] = r.pts[i - 1], [t1, v1] = r.pts[i];
          if (t >= t1) v = v1; else if (t > t0) { v = v0 + (v1 - v0) * ease((t - t0) / (t1 - t0)); break; }
        }
        rd.textContent = r.fmt(v);
        const mm = new DOMMatrix(getComputedStyle(h).transform);
        const left = mm.m41 - rd.offsetWidth - 12;
        rd.style.transform = `translate(${Math.round(left < 4 ? mm.m41 + 30 : left)}px, ${Math.round(mm.m42 - 4)}px)`;
        rd.setAttribute('data-show', '');
      };
      raf = requestAnimationFrame(loop);
    }
    anims.cancelLoop = () => { cancelAnimationFrame(raf); rd?.removeAttribute('data-show'); };
    if (!anims.length) anims.push(h.animate([{ opacity: 1 }, { opacity: 1 }], opts));
    return end(anims, timeline(anims));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still, step]);
  const roundRef = useRef(0);
  roundRef.current = round;

  // where each idea's pill sits: by the word, or under the paragraph or list
  const tagAt = !s ? [X(0) + o[0][1] * 0.5 - 44, y.base + 30]
    : isDoc ? [24, H - 30]
    : ({ cap: [X(0) + o[0][1] * 0.5 - 44, y.base + 30], x: [X(1) - 30, (y.x + y.base) / 2 + 4], desc: [X(2) + o[2][1] + 4, y.desc - 14], kern: [shift + gap[1] + 40, y.base + 40], track: [X(4) - 10, y.base + 30] }[cur] || [16, y.base + 34]);
  const last = useRef({ step: 0, at: tagAt });
  if (s && still && told) last.current = { step, at: tagPos.current || tagAt };
  const tagPill = pillOf(last.current.step);
  const top = base - m.asc * SIZE;
  const band = !on || isDoc ? [y.base, y.base] : ['cap', 'x', 'desc'].includes(cur) ? [y.base, y.base] : FULL;
  const litLines = (on && !isDoc && { cap: ['base'], x: ['base'], desc: ['base'], base: ['base'], kern: ['x', 'base'], asc: ['x'] }[cur]) || [];

  const word = (cls) => (
    <span className={`tc-word ${cls}`} style={{ top, lineHeight: `${m.asc + m.desc}em` }}>
      {[...WORD].map((ch, i) => <span key={i} data-ch={i}>{ch}</span>)}
    </span>
  );

  return (
    <div className="ex-art tc" ref={box} data-on={on || undefined} data-kind={isDoc ? 'doc' : 'word'} data-drag={dragging || undefined} aria-hidden="true" style={{ '--tc-step': pill[0] }}>
      {['cap', 'x', 'base', 'desc'].map((k) => <i key={k} className="tc-line" data-lit={litLines.includes(k) ? (['cap', 'x', 'desc', 'base'].includes(cur) ? 'mint' : 'blue') : undefined} style={{ top: Math.round(y[k]) }} />)}
      <div className="tc-show" ref={show} data-step={isDoc ? undefined : cur} style={{ transform: `translateX(${shift}px)` }}>
        {word('tc-grey')}
        <div className="tc-blue" ref={blue} style={{ clipPath: clip(...band) }}>{word('')}</div>
        <div className="tc-track" data-show={(on && still && cur === 'track') || undefined}>
          {o.slice(1).map(([l], k) => <i key={k} className="tc-gap tc-tgap" style={{ left: l - 0.06 * SIZE, width: 0.1 * SIZE, top: y.x, height: y.base - y.x }} />)}
        </div>
        <div className="tc-track" data-show={(on && still && cur === 'kern') || undefined}>
          <i className="tc-gap" ref={gapEl} style={{ left: gap[0], width: gap[1] - gap[0], top: y.x, height: y.base - y.x }} />
          <svg className="tc-lever" data-up style={{ left: gap[0] - 12.5, top: y.x - 48 }} viewBox="0 0 13 48" width="13" height="48"><path d="M13 46.47c0 .85-.69 1.53-1.53 1.53H6.13A6.13 6.13 0 0 1 0 41.87v-8.74A6.13 6.13 0 0 1 6.13 27H13zM12 0h1v43h-1z" /></svg>
          <svg className="tc-lever" ref={leverR} style={{ left: gap[1] - 0.5, top: y.base }} viewBox="0 0 13 48" width="13" height="48"><path d="M0 46.47c0 .85.69 1.53 1.53 1.53h5.34A6.13 6.13 0 0 0 13 41.87v-8.74A6.13 6.13 0 0 0 6.87 27H0zM0 0h1v43H0z" /></svg>
        </div>
      </div>
      <div className="tc-doc" ref={docEl} data-show={isDoc || undefined}>{isDoc && <Doc key={`${cur}-${round}`} kind={s.doc} />}</div>
      <div className="tc-over" ref={over} />
      <b className="tc-tag" data-show={(still && told && !!s) || undefined} style={{ transform: `translate(${Math.round(last.current.at[0])}px, ${Math.round(last.current.at[1] - 16)}px)`, '--pill': tagPill[0], '--pill-ink': tagPill[1] }}>
        {SCENES[last.current.step].label}
      </b>
      <b className="tc-read" ref={readEl} />
      <span className="tc-hand" ref={handEl} data-kind="arrow">
        <svg className="tc-arrow" viewBox="-2 -2 20 20" width="22" height="22"><path d={ARROW} /></svg>
        <svg className="tc-palm" viewBox="-12 -10 24 24" width="26" height="26"><path d={PALM} /></svg>
        <svg className="tc-grab" viewBox="-12 -10 24 24" width="26" height="26"><path d={GRAB} /><path className="tc-k" d="M-2.1 0v2.4M1.4-.1v2.4M4.9.7v2.2" /></svg>
      </span>
    </div>
  );
}

// the paragraph and list scenes' documents: a paragraph about August, or the months
function Doc({ kind }) {
  if (kind === 'list' || kind === 'list2') return (
    <ul className="tc-list" data-kind={kind}>
      {(kind === 'list2' ? ['July', 'August, when the year exhales and the light turns gold', 'September', 'October'] : MONTHS.slice(0, 8)).map((mo, i) => <li key={mo}><em>{String(i + 1).padStart(2, '0')}</em><span>{mo}</span></li>)}
    </ul>
  );
  if (kind === 'figs') return (
    <table className="tc-figs"><tbody>{MONTHS.slice(0, 8).map((mo, i) => <tr key={mo}><td>{mo}</td><td>{FIGS[i]}</td></tr>)}</tbody></table>
  );
  if (kind === 'head') return <div><h4 className="tc-h">Long evenings, warm light and slow mornings in August</h4><p className="tc-p">{PARA.slice(0, 96)}</p></div>;
  if (kind === 'head2') return <div><h4 className="tc-h tc-h2">August</h4><p className="tc-p">{PARA}</p></div>;
  if (kind === 'two') return <div className="tc-two"><p className="tc-p">{PARA.slice(0, 82)}</p><p className="tc-p">In August we finish the books we started in June.</p></div>;
  if (kind === 'quote') return <p className="tc-p tc-quote"><span className="tc-q">“</span>August is the month the year exhales. The days run long, the light turns gold, and we finally read.”</p>;
  if (kind === 'straight') return <p className="tc-p" data-straight>{'"August," she said, "is when it\'s quiet." The shop opens 9 - 5, August 1-31, and it\'s closed on Sundays.'}</p>;
  if (kind === 'narrow') return <p className="tc-p tc-narrow">{PARA}</p>;
  return <p className="tc-p">{PARA}</p>;
}

// what the cursor does for each idea. Each returns the moment (ms) the idea has been shown, for its pill.
const ICON = {
  left: '<svg viewBox="0 0 16 16" width="14" height="14"><path d="M2 4h12M2 7h8M2 10h12M2 13h7"/></svg>',
  center: '<svg viewBox="0 0 16 16" width="14" height="14"><path d="M2 4h12M4 7h8M2 10h12M4.5 13h7"/></svg>',
  right: '<svg viewBox="0 0 16 16" width="14" height="14"><path d="M2 4h12M6 7h8M2 10h12M7 13h7"/></svg>',
  justify: '<svg viewBox="0 0 16 16" width="14" height="14"><path d="M2 4h12M2 7h12M2 10h12M2 13h12"/></svg>',
};
const heights = (to, down) => (c) => {
  const left = Math.round(c.w * 0.1), w1 = Math.round(c.w * 0.2);
  const { pressAt, dragEnd } = c.drawBox(left, c.y.base, left + w1, to, [{ wait: 380 }, { to: [left + w1 + 18, down ? to + 16 : to + 26] }]);
  c.keep(c.blue, 'clipPath', [[0, c.clip(c.y.base, c.y.base)], [pressAt, c.clip(c.y.base, c.y.base)], [dragEnd, c.clip(...c.FINAL[c.s.id])], [c.T, c.clip(...c.FINAL[c.s.id])]]);
  return dragEnd;
};
// a paragraph's lines, in the card's px
const linesOf = (c, el) => {
  const r = document.createRange(); r.selectNodeContents(el);
  const rows = [];
  for (const b of r.getClientRects()) {
    const card = c.doc.closest('.tc').getBoundingClientRect();
    const q = { x: b.left - card.left, y: b.top - card.top, r: b.right - card.left, b: b.bottom - card.top };
    const row = rows.find((z) => Math.abs(z.y - q.y) < 4);
    if (row) { row.x = Math.min(row.x, q.x); row.r = Math.max(row.r, q.r); } else rows.push(q);
  }
  return rows;
};
const px = (v) => `${Math.round(v)}PX`;
const sgn = (v) => `${v > 0 ? '+' : ''}${Math.round(v)}PX`;
const toggle = (c, ms, el, prop, value) => c.at(ms, () => { const was = el.style[prop]; el.style[prop] = value; c.undo.push(() => { el.style[prop] = was; }); });
const RUN = {
  cap: heights.bind(null), x: null, desc: null, // filled in below
  // every change to the text is the cursor's doing (the user: "if the kerning is increasing before it gets reduced, it
  // should still be the hand increasing"): it pulls the s's lever out, then pushes it back in past where it started
  kern(c) {
    const dn = [c.shift + c.gap[1] + 6, c.y.base + 38], TIGHT = -8;
    const [, , pressAt, openEnd, , closeEnd] = c.script([{ to: dn }, { palm: true }, { press: true }, { to: [dn[0] + c.KERN, dn[1]], ms: 700, keepKind: true }, { wait: 250 }, { to: [dn[0] + TIGHT, dn[1]], ms: 850, keepKind: true }, { release: true }, { wait: 250 }, { to: [dn[0] + TIGHT + 18, dn[1] + 18] }]);
    const tx = (v) => (v ? `translateX(${v}px)` : 'none');
    const slide = (el) => c.keep(el, 'transform', [[0, 'none'], [pressAt, 'none'], [openEnd, tx(c.KERN)], [openEnd + 250, tx(c.KERN)], [closeEnd, tx(TIGHT)], [c.T, tx(TIGHT)]]);
    for (const n of [4, 5]) c.letters(n).forEach(slide);
    slide(c.leverR);
    const gw = c.gap[1] - c.gap[0], sx = (v) => `scaleX(${(gw + v) / gw})`;
    c.keep(c.gapEl, 'transform', [[0, 'none'], [pressAt, 'none'], [openEnd, sx(c.KERN)], [openEnd + 250, sx(c.KERN)], [closeEnd, sx(TIGHT)], [c.T, sx(TIGHT)]]);
    c.read([[pressAt, 0], [openEnd, c.KERN], [openEnd + 250, c.KERN], [closeEnd, TIGHT]], sgn);
    return closeEnd;
  },
  track(c) {
    const a = [c.X(5) + c.o[5][1] - 14, (c.y.x + c.y.base) / 2];
    const [, , pressAt, dragEnd] = c.script([{ to: a }, { palm: true }, { press: true }, { to: [a[0] + 2 * c.TRACK, a[1]], ms: 850, keepKind: true }, { release: true }, { wait: 400 }, { to: [a[0] + 2 * c.TRACK + 14, a[1] + 28] }]);
    for (let n = 0; n < WORD.length; n++) c.letters(n).forEach((el) => c.keep(el, 'transform', [[0, 'none'], [pressAt, 'none'], [dragEnd, `translateX(${(n - 3) * c.TRACK}px)`], [c.T, `translateX(${(n - 3) * c.TRACK}px)`]]));
    c.show.querySelectorAll('.tc-tgap').forEach((el, k) => {
      const gw = el.offsetWidth;
      c.keep(el, 'transform', [[0, 'none'], [pressAt, 'none'], [dragEnd, `translateX(${(k - 3) * c.TRACK}px) scaleX(${(gw + c.TRACK) / gw})`], [c.T, `translateX(${(k - 3) * c.TRACK}px) scaleX(${(gw + c.TRACK) / gw})`]]);
    });
    c.read([[pressAt, 0], [dragEnd, c.TRACK / c.SIZE]], (v) => `${v > 0 ? '+' : ''}${v.toFixed(3)}EM`);
    return dragEnd;
  },
  // the t rises past the x-height: box from the x-line up to its top
  asc(c) { const x0 = c.X(5) + c.o[5][1] * 0.1, x1 = c.X(5) + c.o[5][1] * 0.75; return c.drawBox(x0, c.y.x, x1, c.y.t - 2, [{ wait: 300 }, { to: [x1 + 20, c.y.t + 30] }]).dragEnd; },
  // the line the letters sit on, drawn along
  base(c) { return c.drawBox(14, c.y.base - 3, c.w - 18, c.y.base + 3, [{ wait: 300 }, { to: [c.w - 40, c.y.base + 30] }]).dragEnd; },
  // the A's enclosed space
  counter(c) { const a = c.X(0), wa = c.o[0][1], ch = c.y.base - c.y.cap; return c.drawBox(a + wa * 0.4, c.y.cap + ch * 0.38, a + wa * 0.6, c.y.base - ch * 0.36, [{ wait: 300 }, { to: [a + wa * 0.7, c.y.base + 26] }]).dragEnd; },
  // the A's two feet, one after the other
  serif(c) {
    const a = c.X(0), wa = c.o[0][1];
    const one = c.drawBox(a + wa * 0.02, c.y.base - 12, a + wa * 0.36, c.y.base + 2);
    const two = c.drawBox(a + wa * 0.6, c.y.base - 12, a + wa * 0.98, c.y.base + 2, [{ wait: 200 }, { to: [a + wa + 14, c.y.base + 28] }]);
    return two.dragEnd || one.dragEnd;
  },
  // the u's upright stroke
  stem(c) { const a = c.X(1), wu = c.o[1][1]; return c.drawBox(a + wu * 0.68, c.y.x, a + wu * 0.9, c.y.base, [{ wait: 300 }, { to: [a + wu + 16, c.y.base + 26] }]).dragEnd; },
  // the g's upper round
  bowl(c) { const a = c.X(2), wg = c.o[2][1]; return c.drawBox(a + wg * 0.06, c.y.x, a + wg * 0.62, c.y.base - 6, [{ wait: 300 }, { to: [a + wg * 0.7, c.y.base + 26] }]).dragEnd; },
  // a slider under the word: the strokes thicken as it moves
  weight(c) {
    const y0 = c.y.base + 40, line = c.mark(30, y0 - 1, c.w - 60, 2, 'tc-rail'); c.fade(line);
    const { pressAt, dragEnd } = c.drag([40, y0], [c.w - 70, y0]);
    // the stroke isn't animatable, so it's stepped along with the drag, finely enough to read as smooth
    for (let k = 1; k <= 16; k++) c.at(pressAt + ((dragEnd - pressAt) * k) / 16, () => c.words().forEach((el) => { el.style.webkitTextStroke = `${(k * 5) / 16}px currentColor`; }));
    c.undo.push(() => c.words().forEach((el) => { el.style.webkitTextStroke = ''; }));
    c.read([[pressAt, 400], [dragEnd, 800]], (v) => `WGHT ${Math.round(v / 100) * 100}`);
    return dragEnd;
  },
  // the top of the word pushed over: an oblique
  slant(c) {
    const p0 = [c.X(1) + 10, c.y.cap + 6];
    const { pressAt, dragEnd } = c.drag(p0, [p0[0] + 34, p0[1]], 900, false);
    c.words().forEach((el) => { el.style.transformOrigin = `0 ${c.y.base - parseFloat(el.style.top)}px`; c.keep(el, 'transform', [[0, 'none'], [pressAt, 'none'], [dragEnd, 'skewX(-13deg)'], [c.T, 'skewX(-13deg)']]); });
    c.read([[pressAt, 0], [dragEnd, 13]], (v) => `${Math.round(v)}°`);
    return dragEnd;
  },
  // a button turns the letters into capitals
  case(c) {
    const b = c.button(c.w - 64, 14, 'Aa'); c.fade(b, 0.02);
    const [, pressAt] = c.script([...c.click([c.w - 46, 26]), { wait: 300 }, { to: [c.w - 60, 54] }]);
    c.at(pressAt, () => { b.innerHTML = 'AA'; c.letters(0).length && [1, 2, 3, 4, 5].forEach((n) => c.letters(n).forEach((el) => { const t = el.textContent; el.textContent = t.toUpperCase(); c.undo.push(() => { el.textContent = t; }); })); });
    return pressAt + 300;
  },
  smallcaps(c) {
    const b = c.button(c.w - 64, 14, 'Sᴄ'); c.fade(b, 0.02);
    const [, pressAt] = c.script([...c.click([c.w - 46, 26]), { wait: 300 }, { to: [c.w - 60, 54] }]);
    c.words().forEach((el) => toggle(c, pressAt, el, 'fontVariantCaps', 'small-caps'));
    return pressAt + 300;
  },
  // the corner of the word pulled in: the type gets smaller
  size(c) {
    const p0 = [c.X(2) + c.o[2][1] * 0.6, c.y.cap];
    const { pressAt, dragEnd } = c.drag(p0, [p0[0] - 70, p0[1] + 50], 950);
    c.words().forEach((el) => { el.style.transformOrigin = `0 ${c.y.base - parseFloat(el.style.top)}px`; c.keep(el, 'transform', [[0, 'none'], [pressAt, 'none'], [dragEnd, 'scale(0.62)'], [c.T, 'scale(0.62)']]); });
    c.read([[pressAt, c.SIZE], [dragEnd, c.SIZE * 0.62]], px);
    return dragEnd;
  },
  // each letter's box, wider than its ink: the space either side is its sidebearing
  bearing(c) {
    const a = c.X(1), wu = c.o[1][1];
    const one = c.drawBox(a, c.y.x - 8, a + wu, c.y.base + 8);
    const two = c.drawBox(c.X(2), c.y.x - 8, c.X(2) + c.o[2][1], c.y.base + 8, [{ wait: 200 }, { to: [c.X(2) + 40, c.y.base + 34] }]);
    return two.dragEnd || one.dragEnd;
  },
  // the A's hairline and its thick stroke
  contrast(c) {
    const a = c.X(0), wa = c.o[0][1], mid = (c.y.cap + c.y.base) / 2;
    c.drawBox(a + wa * 0.2, mid - 10, a + wa * 0.33, mid + 10);
    return c.drawBox(a + wa * 0.56, mid - 10, a + wa * 0.76, mid + 10, [{ wait: 200 }, { to: [a + wa + 10, c.y.base + 28] }]).dragEnd;
  },

  // the paragraph: its lines spread apart as a handle between the first two is pulled down
  leading(c) {
    const p = c.doc.querySelector('.tc-p'), [l1, l2] = linesOf(c, p);
    const y0 = (l1.b + l2.y) / 2;
    const { pressAt, dragEnd } = c.drag([12, y0], [12, y0 + 12]);
    c.keep(p, 'lineHeight', [[0, '1.3'], [pressAt, '1.3'], [dragEnd, '1.75'], [c.T, '1.75']]);
    c.read([[pressAt, 1.3], [dragEnd, 1.75]], (v) => `LH ${v.toFixed(2)}`);
    return dragEnd;
  },
  // the paragraph's right edge pulled in to a shorter line
  measure(c) {
    const p = c.doc.querySelector('.tc-p'), r = c.rel(p);
    const bar = c.mark(r.r - 2, r.y, 4, r.h); c.fade(bar, 0.04);
    const { pressAt, dragEnd } = c.drag([r.r, r.y + r.h / 2], [r.x + r.w * 0.66, r.y + r.h / 2], 1000, false);
    c.keep(p, 'width', [[0, `${r.w}px`], [pressAt, `${r.w}px`], [dragEnd, `${r.w * 0.66}px`], [c.T, `${r.w * 0.66}px`]]);
    c.keep(bar, 'transform', [[0, 'none'], [pressAt, 'none'], [dragEnd, `translateX(${-r.w * 0.34}px)`], [c.T, `translateX(${-r.w * 0.34}px)`]]);
    c.read([[pressAt, r.w / 7.2], [dragEnd, (r.w * 0.66) / 7.2]], (v) => `${Math.round(v)}CH`);
    return dragEnd;
  },
  // three buttons: centre, then right
  align(c) {
    const xs = [c.w - 100, c.w - 74, c.w - 48];
    const bs = ['left', 'center', 'right'].map((k, i) => { const b = c.button(xs[i], 14, ICON[k]); c.fade(b, 0.02); return b; });
    const p = c.doc.querySelector('.tc-p');
    const marks = c.script([{ wait: 200 }, ...c.click([xs[1] + 12, 26]), { wait: 700 }, ...c.click([xs[2] + 12, 26]), { wait: 300 }, { to: [xs[2], 60] }]);
    toggle(c, marks[2], p, 'textAlign', 'center'); c.at(marks[2], () => bs[1].dataset.on = '');
    toggle(c, marks[6], p, 'textAlign', 'right'); c.at(marks[6], () => { delete bs[1].dataset.on; bs[2].dataset.on = ''; });
    return marks[6] + 200;
  },
  justify(c) {
    const b = c.button(c.w - 48, 14, ICON.justify); c.fade(b, 0.02);
    const p = c.doc.querySelector('.tc-p');
    const [, pressAt] = c.script([...c.click([c.w - 36, 26]), { wait: 300 }, { to: [c.w - 50, 60] }]);
    toggle(c, pressAt, p, 'textAlign', 'justify'); c.at(pressAt, () => b.dataset.on = '');
    return pressAt + 300;
  },
  // the ragged right edge: each line's leftover space marked, drawn down the edge
  rag(c) {
    const p = c.doc.querySelector('.tc-p'), r = c.rel(p), rows = linesOf(c, p);
    const marks = rows.map((q) => c.mark(q.r + 2, q.y + 2, Math.max(2, r.r - q.r), q.b - q.y - 4));
    const { dragEnd, pressAt } = c.drag([r.r, r.y], [r.r, r.b], 1100, false);
    marks.forEach((el, i) => { const t = pressAt + ((dragEnd - pressAt) * (i + 1)) / rows.length; c.keep(el, 'opacity', [[0, 0], [t - 60, 0], [t, 1], [c.T * 0.92, 1], [c.T, 0]]); });
    return dragEnd;
  },
  // the lonely last word marked, then the paragraph rewrapped so it has company
  widow(c) {
    const p = c.doc.querySelector('.tc-p');
    const rows = linesOf(c, p), lastRow = rows[rows.length - 1];
    const { dragEnd } = c.drawBox(lastRow.x - 2, lastRow.y, lastRow.r + 2, lastRow.b);
    const b = c.button(c.w - 48, 14, '¶'); c.fade(b, 0.02);
    const [, , pressAt] = c.script([{ wait: 250 }, ...c.click([c.w - 36, 26]), { wait: 300 }, { to: [c.w - 50, 60] }]);
    toggle(c, pressAt, p, 'textWrap', 'balance'); c.at(pressAt, () => b.dataset.on = '');
    return pressAt + 300;
  },
  // a two-line heading evened out
  balance(c) {
    const h = c.doc.querySelector('.tc-h'), r = c.rel(h);
    const b = c.button(c.w - 48, r.b + 8, ICON.center); c.fade(b, 0.02);
    const [, pressAt] = c.script([...c.click([c.w - 36, r.b + 20]), { wait: 300 }, { to: [c.w - 60, r.b + 50] }]);
    toggle(c, pressAt, h, 'textWrap', 'balance'); c.at(pressAt, () => b.dataset.on = '');
    return pressAt + 300;
  },
  // the space between two paragraphs opened with a handle
  pspace(c) {
    const ps = c.doc.querySelectorAll('.tc-p'), r = c.rel(ps[1]);
    const { pressAt, dragEnd } = c.drag([12, r.y - 2], [12, r.y + 14]);
    c.keep(ps[1], 'marginTop', [[0, '0px'], [pressAt, '0px'], [dragEnd, '16px'], [c.T, '16px']]);
    c.read([[pressAt, 0], [dragEnd, 16]], px);
    return dragEnd;
  },
  // the first line pushed in
  indent(c) {
    const p = c.doc.querySelector('.tc-p'), [l1] = linesOf(c, p);
    const { pressAt, dragEnd } = c.drag([l1.x, l1.y + 4], [l1.x + 26, l1.y + 4], 800, false);
    c.keep(p, 'textIndent', [[0, '0px'], [pressAt, '0px'], [dragEnd, '26px'], [c.T, '26px']]);
    c.read([[pressAt, 0], [dragEnd, 26]], px);
    return dragEnd;
  },
  // the first letter clicked into a drop cap
  dropcap(c) {
    const p = c.doc.querySelector('.tc-p'), [l1] = linesOf(c, p);
    const [, pressAt] = c.script([...c.click([l1.x + 5, l1.y + 8]), { wait: 300 }, { to: [l1.x + 60, l1.b + 50] }]);
    c.at(pressAt, () => { p.classList.add('tc-drop'); c.undo.push(() => p.classList.remove('tc-drop')); });
    return pressAt + 300;
  },
  // the opening quote taken out into the margin, so the text lines up
  hang(c) {
    const p = c.doc.querySelector('.tc-p'), q = c.rel(p.querySelector('.tc-q'));
    const { pressAt, dragEnd } = c.drag([q.x + q.w / 2, q.y + q.h / 2], [q.x + q.w / 2 - q.w, q.y + q.h / 2], 800, false);
    c.keep(p, 'textIndent', [[0, '0px'], [pressAt, '0px'], [dragEnd, `${-q.w}px`], [c.T, `${-q.w}px`]]);
    c.read([[pressAt, 0], [dragEnd, -q.w]], sgn);
    return dragEnd;
  },
  hyphen(c) {
    const p = c.doc.querySelector('.tc-p');
    const b = c.button(c.w - 48, 14, '<span style="font:600 12px/1 Inter,sans-serif">a-b</span>'); c.fade(b, 0.02);
    const [, pressAt] = c.script([...c.click([c.w - 36, 26]), { wait: 300 }, { to: [c.w - 50, 60] }]);
    toggle(c, pressAt, p, 'hyphens', 'auto'); c.at(pressAt, () => b.dataset.on = '');
    return pressAt + 300;
  },
  // the heading's corner pulled out: it grows above the body
  hierarchy(c) {
    const h = c.doc.querySelector('.tc-h'), r = c.rel(h);
    const { pressAt, dragEnd } = c.drag([r.x + 62, r.y + 6], [r.x + 120, r.y - 10], 900);
    c.keep(h, 'fontSize', [[0, '15px'], [pressAt, '15px'], [dragEnd, '30px'], [c.T, '30px']]);
    c.read([[pressAt, 15], [dragEnd, 30]], px);
    return dragEnd;
  },
  wspace(c) {
    const p = c.doc.querySelector('.tc-p'), r = c.rel(p);
    const y0 = r.b + 18, line = c.mark(30, y0 - 1, c.w - 60, 2, 'tc-rail'); c.fade(line);
    const { pressAt, dragEnd } = c.drag([40, y0], [c.w - 90, y0]);
    c.keep(p, 'wordSpacing', [[0, '0em'], [pressAt, '0em'], [dragEnd, '0.45em'], [c.T, '0.45em']]);
    c.read([[pressAt, 0], [dragEnd, 0.45]], (v) => `+${v.toFixed(2)}EM`);
    return dragEnd;
  },
  // straight quotes and apostrophes turned into proper ones
  quotes(c) {
    const p = c.doc.querySelector('.tc-p');
    const b = c.button(c.w - 48, 14, '“ ”'); c.fade(b, 0.02);
    const [, pressAt] = c.script([...c.click([c.w - 36, 26]), { wait: 300 }, { to: [c.w - 50, 60] }]);
    c.at(pressAt, () => { b.dataset.on = ''; const t = p.textContent; p.textContent = t.replace(/"(\w)/g, '“$1').replace(/"/g, '”').replace(/'/g, '’'); c.undo.push(() => { p.textContent = t; }); });
    return pressAt + 300;
  },
  // the hyphens in ranges made into en dashes
  dash(c) {
    const p = c.doc.querySelector('.tc-p');
    const b = c.button(c.w - 48, 14, '–'); c.fade(b, 0.02);
    const [, pressAt] = c.script([...c.click([c.w - 36, 26]), { wait: 300 }, { to: [c.w - 50, 60] }]);
    c.at(pressAt, () => { b.dataset.on = ''; const t = p.textContent; p.textContent = t.replace(/(\d) - (\d)/g, '$1–$2').replace(/(\d)-(\d)/g, '$1–$2'); c.undo.push(() => { p.textContent = t; }); });
    return pressAt + 300;
  },
  // the months: numbers come in front of them
  markers(c) {
    const ul = c.doc.querySelector('.tc-list');
    const b = c.button(c.w - 48, 14, '<span style="font:600 11px/1 Inter,sans-serif">1.</span>'); c.fade(b, 0.02);
    const [, pressAt] = c.script([...c.click([c.w - 36, 26]), { wait: 300 }, { to: [c.w - 50, 60] }]);
    c.at(pressAt, () => { b.dataset.on = ''; ul.dataset.marked = ''; c.undo.push(() => { delete ul.dataset.marked; }); });
    return pressAt + 300;
  },
  // a long item's second line taken in under its first, past the number
  hanging(c) {
    const ul = c.doc.querySelector('.tc-list'), li = ul.children[1], [, l2] = linesOf(c, li);
    const { pressAt, dragEnd } = c.drag([l2.x + 2, l2.y + 8], [l2.x + 26, l2.y + 8], 800, false);
    c.keep(li, 'paddingLeft', [[0, '0px'], [pressAt, '0px'], [dragEnd, '24px'], [c.T, '24px']]);
    c.keep(li, 'textIndent', [[0, '0px'], [pressAt, '0px'], [dragEnd, '-24px'], [c.T, '-24px']]);
    c.read([[pressAt, 0], [dragEnd, 24]], px);
    return dragEnd;
  },
  // figures of equal width, so the columns line up
  tnum(c) {
    const t = c.doc.querySelector('.tc-figs'), r = c.rel(t);
    const b = c.button(c.w - 48, 14, '<span style="font:600 11px/1 Inter,sans-serif">00</span>'); c.fade(b, 0.02);
    const [, pressAt] = c.script([...c.click([c.w - 36, 26]), { wait: 300 }, { to: [c.w - 50, 60] }]);
    toggle(c, pressAt, t, 'fontVariantNumeric', 'tabular-nums'); c.at(pressAt, () => b.dataset.on = '');
    const cells = [...t.querySelectorAll('td + td')].map(c.rel), cl = Math.min(...cells.map((q) => q.x)), cr = Math.max(...cells.map((q) => q.r));
    const col = c.mark(cl - 3, r.y - 2, cr - cl + 6, r.h + 4); c.keep(col, 'opacity', [[0, 0], [pressAt, 0], [pressAt + 300, 1], [c.T * 0.92, 1], [c.T, 0]]);
    return pressAt + 300;
  },
  // the figures set to the right, so units sit under units
  numalign(c) {
    const t = c.doc.querySelector('.tc-figs');
    const b = c.button(c.w - 48, 14, ICON.right); c.fade(b, 0.02);
    const [, pressAt] = c.script([...c.click([c.w - 36, 26]), { wait: 300 }, { to: [c.w - 50, 60] }]);
    c.at(pressAt, () => { b.dataset.on = ''; t.dataset.right = ''; c.undo.push(() => { delete t.dataset.right; }); });
    return pressAt + 300;
  },
  // more room between the months
  lspace(c) {
    const ul = c.doc.querySelector('.tc-list'), r = c.rel(ul.children[1]);
    const { pressAt, dragEnd } = c.drag([12, r.y], [12, r.y + 12]);
    c.keep(ul, 'rowGap', [[0, '0px'], [pressAt, '0px'], [dragEnd, '7px'], [c.T, '7px']]);
    c.read([[pressAt, 0], [dragEnd, 7]], px);
    return dragEnd;
  },
  // the months set in two columns
  columns(c) {
    const ul = c.doc.querySelector('.tc-list');
    const b = c.button(c.w - 48, 14, '<svg viewBox="0 0 16 16" width="14" height="14"><path d="M2 3h5M2 6h5M2 9h5M2 12h5M9 3h5M9 6h5M9 9h5M9 12h5"/></svg>'); c.fade(b, 0.02);
    const [, pressAt] = c.script([...c.click([c.w - 36, 26]), { wait: 300 }, { to: [c.w - 50, 60] }]);
    c.at(pressAt, () => { b.dataset.on = ''; ul.dataset.cols = ''; c.undo.push(() => { delete ul.dataset.cols; }); });
    return pressAt + 300;
  },
};
RUN.cap = (c) => heights(c.y.cap, false)(c);
RUN.x = (c) => heights(c.y.x, false)(c);
RUN.desc = (c) => heights(c.y.desc, true)(c);
