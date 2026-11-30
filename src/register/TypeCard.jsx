import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './typecard.css';

/* The typography handbook's card drawing (the user, 2026-11-30, from Figma "AI for Designers cohort page" node
   17:5970; its rest state 17:6020). At rest: a large grey "Au…" in Hedvig Letters Serif, the A a fifth of the way in,
   nothing else; hover picks up from there. On hover it plays like a showcase
   ("the first step is just the A and u starting from around the middle, then August translates left in stops… not
   linearly, in steps, scrolling very smoothly"; "like a hand reducing the kerning"):
     1. where it rests, "Au": cap height (the A, cap line to baseline, in blue)
     2. a smooth step left, "Aug": x-height (the band between the x-line and the baseline)
     3. a step, "gus": descender (the g's tail below the baseline)
     4. a step, "ust": kerning. The s starts too far from the u; a hand grabs it and pulls it in
     5. tracking (Figma 19:6048): the space between the u and the s is marked in pink, with a lever under each edge;
        two hands take the levers and pull them apart, and every gap in the word opens by the same amount
   then it glides back to the start and goes round again. Each idea is named by the yellow tag once the word stops.
   The picked-out letters are a dark grey and each idea's pill has its own colour (the user, 2026-11-30).
   The guide lines come from the typeface's own measures, and the stops from where each letter actually sits. */
const SIZE = 210; // px
const WORD = 'August';
const MOVE = 1300; // one step of the scroll (slowed, the user, 2026-11-30)
const STOPS = [
  { id: 'cap', label: 'cap height', pill: ['#fdc705', '#000'], letter: 0, at: 0.21, hold: 2400 }, // where the word rests (Figma 17:6020)
  { id: 'x', label: 'x-height', pill: ['#2a9efd', '#fff'], letter: 0, at: 0.05, hold: 2400 },
  { id: 'desc', label: 'descender', pill: ['#ff6fae', '#000'], letter: 2, at: 0.12, hold: 2400 },
  { id: 'kern', label: 'kerning', pill: ['#22c55e', '#000'], letter: 3, at: 0.1, hold: 3800 },
  { id: 'track', label: 'tracking', pill: ['#ff8a3d', '#000'], letter: 3, at: 0.03, hold: 3800 },
];
const KERN = 30; // px the s starts too far out
const TRACK = 24; // px each gap opens

const GUESS = { asc: 0.98, desc: 0.27, x: 0.49, cap: 0.7, dsc: 0.24, uR: 0.52, sL: -0.03 };
function measure() {
  const c = document.createElement('canvas').getContext('2d');
  c.font = `200px "Hedvig Letters Serif"`;
  const x = c.measureText('x'), H = c.measureText('H'), g = c.measureText('g'), u = c.measureText('u'), s = c.measureText('s');
  if (!x.fontBoundingBoxAscent) return GUESS;
  return { uR: u.actualBoundingBoxRight / 200, sL: s.actualBoundingBoxLeft / 200, asc: x.fontBoundingBoxAscent / 200, desc: x.fontBoundingBoxDescent / 200, x: x.actualBoundingBoxAscent / 200, cap: H.actualBoundingBoxAscent / 200, dsc: g.actualBoundingBoxDescent / 200 };
}

// a gloved hand, open or holding (only the finger tops differ)
const hand = ([a, b, c, d]) => `M6 14V${a}a1.6 1.6 0 0 1 3.2 0V12V${b}a1.6 1.6 0 0 1 3.2 0V12V${c}a1.6 1.6 0 0 1 3.2 0V12V${d}a1.6 1.6 0 0 1 3.2 0V18c0 4-2.5 6-6.5 6h-1.5c-2.5 0-3.8-1.2-5-3l-3.2-5a1.6 1.6 0 0 1 2.6-1.9L6 14z`;
const OPEN = hand([5, 3, 4, 6]);
const HOLD = hand([10.5, 9.5, 9.5, 10.5]);

export default function TypeCard() {
  const box = useRef(null);
  const show = useRef(null);
  const handEl = useRef(null);
  const hand2 = useRef(null);
  const gapEl = useRef(null);
  const leverL = useRef(null);
  const leverR = useRef(null);
  const [m, setM] = useState(GUESS);
  const [w, setW] = useState(354);
  const [offs, setOffs] = useState(null); // each letter's left and width in the word, px
  const [on, setOn] = useState(false);
  const [step, setStep] = useState(-1);
  const [still, setStill] = useState(false); // the word has stopped at this step
  const [grab, setGrab] = useState(false);
  const [frozen, setFrozen] = useState(null); // where the word was when the pointer left, px
  const onRef = useRef(false);
  onRef.current = on;
  const clock = useRef({ i: 0, stillAt: 0, left: null }); // the step, when it stopped, and how much of its hold was left
  const paused = useRef(null); // the hand's demonstration, paused with the pointer gone: { id, anims }

  useEffect(() => {
    document.fonts?.load(`${SIZE}px "Hedvig Letters Serif"`, WORD).then(() => setM(measure())).catch(() => {});
  }, []);
  useLayoutEffect(() => {
    const read = () => {
      const el = box.current; if (!el) return;
      setW(el.clientWidth);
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

  // the steps: move, stop, show the idea, move on. Leaving pauses it where it is (the user, 2026-11-30: "it should
  // pause where we leave hover and go to grey without the lines, but not go back to the default"); coming back
  // carries on from there. The first stop is where the word rests, so a first hover has no entrance.
  useEffect(() => {
    const c = clock.current;
    if (!on) {
      if (!c.started) return; // the first render, before any hover: it rests where it rests
      if (show.current) setFrozen(new DOMMatrix(getComputedStyle(show.current).transform).m41);
      if (c.stillAt) c.left = Math.max(0, STOPS[c.i].hold - (performance.now() - c.stillAt));
      c.stillAt = 0;
      setStill(false);
      return;
    }
    c.started = true;
    let t;
    const stop = (hold) => { c.stillAt = performance.now() - (STOPS[c.i].hold - hold); setStill(true); t = setTimeout(() => { c.i = (c.i + 1) % STOPS.length; go(MOVE); }, hold); };
    const go = (wait) => { c.left = null; c.stillAt = 0; setStep(c.i); setStill(false); t = setTimeout(() => stop(STOPS[c.i].hold), wait); };
    const was = frozen;
    setFrozen(null);
    if (c.left != null) { setStep(c.i); stop(c.left); } // it was stopped at a step: finish that step's hold
    else go(was == null ? 120 : MOVE); // it was moving (or never started): glide on to the step
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on]);

  const base = 164;
  const y = { cap: base - m.cap * SIZE, x: base - m.x * SIZE, base, desc: base + m.dsc * SIZE };
  const s = STOPS[step];
  const cur = s?.id;
  const o = offs || [...WORD].map((_, i) => [i * 100, 100]);
  const rest = STOPS[0];
  const shift = frozen ?? Math.round((s || rest).at * w - o[(s || rest).letter][0]); // at rest: the first stop, in grey
  const X = (i) => shift + o[i][0];
  // the space between the u and the s, in the word's own px: from the u's stem to just into the s, as Figma's runs
  // from stem to stem (the letters sit tight, so the space between their ink alone is a sliver)
  const gap = [o[3][0] + (m.uR - 0.07) * SIZE, o[4][0] + (0.05 - m.sL) * SIZE];

  // the hand's demonstrations, once the word has stopped
  useEffect(() => {
    const h = handEl.current;
    if (!still || !h || (cur !== 'kern' && cur !== 'track') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const T = STOPS[step].hold;
    const grabAt = (anims) => {
      const done = anims[0].currentTime || 0;
      return [setTimeout(() => setGrab(true), Math.max(0, T * 0.33 - done)), setTimeout(() => setGrab(false), Math.max(0, T * 0.8 - done))];
    };
    const end = (anims, timers) => () => {
      timers.forEach(clearTimeout);
      if (!onRef.current) { anims.forEach((a) => a.pause()); paused.current = { id: cur, anims }; return; } // left mid-demonstration: hold it
      anims.forEach((a) => a.cancel()); setGrab(false);
    };
    // coming back to the same demonstration: carry on from where it was paused
    if (paused.current?.id === cur) {
      const { anims } = paused.current; paused.current = null;
      anims.forEach((a) => a.play());
      return end(anims, grabAt(anims));
    }
    paused.current?.anims.forEach((a) => a.cancel()); paused.current = null;
    const letters = (n) => [...show.current.querySelectorAll(`[data-ch="${n}"]`)];
    const hy = (y.x + y.base) / 2 - 6;
    const opts = { duration: T, easing: 'ease-in-out', fill: 'forwards' };
    const anims = [];
    // grab at hx, drag by dx, let go
    const glide = (hx, dx) => h.animate([
      { transform: `translate(${hx + 40}px, ${hy + 70}px)`, opacity: 0 },
      { transform: `translate(${hx}px, ${hy}px)`, opacity: 1, offset: 0.25 },
      { transform: `translate(${hx}px, ${hy}px)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${hx + dx}px, ${hy}px)`, opacity: 1, offset: 0.72 },
      { transform: `translate(${hx + dx}px, ${hy}px)`, opacity: 1, offset: 0.82 },
      { transform: `translate(${hx + dx + 30}px, ${hy + 50}px)`, opacity: 0 },
    ], opts);
    const drag = (n, from, to) => { for (const el of letters(n)) anims.push(el.animate([
      { transform: `translateX(${from}px)` }, { transform: `translateX(${from}px)`, offset: 0.35 }, { transform: `translateX(${to}px)`, offset: 0.72 }, { transform: `translateX(${to}px)` },
    ], opts)); };
    if (cur === 'kern') {
      anims.push(glide(X(4) + o[4][1] * 0.3 + KERN, -KERN));
      drag(4, KERN, 0); drag(5, KERN, 0);
    } else {
      // two hands, one on each lever's tab, pull apart; the space between u and s widens, and every other gap with it
      const half = TRACK / 2, ty = y.base + 30;
      const pull = (el, x0, dx, flip) => el.animate([
        { transform: `translate(${x0 + dx * 2 - 15}px, ${ty + 60}px) scaleX(${flip})`, opacity: 0 },
        { transform: `translate(${x0 - 15}px, ${ty}px) scaleX(${flip})`, opacity: 1, offset: 0.25 },
        { transform: `translate(${x0 - 15}px, ${ty}px) scaleX(${flip})`, opacity: 1, offset: 0.35 },
        { transform: `translate(${x0 + dx - 15}px, ${ty}px) scaleX(${flip})`, opacity: 1, offset: 0.72 },
        { transform: `translate(${x0 + dx - 15}px, ${ty}px) scaleX(${flip})`, opacity: 1, offset: 0.82 },
        { transform: `translate(${x0 + dx * 2 - 15}px, ${ty + 50}px) scaleX(${flip})`, opacity: 0 },
      ], opts);
      const move = (el, dx) => el.animate([
        { transform: 'none' }, { transform: 'none', offset: 0.35 }, { transform: `translateX(${dx}px)`, offset: 0.72 }, { transform: `translateX(${dx}px)`, offset: 0.86 }, { transform: 'none' },
      ], opts);
      anims.push(pull(h, shift + gap[0] - 6, -half, -1), pull(hand2.current, shift + gap[1] + 6, half, 1));
      for (let n = 0; n < WORD.length; n++) for (const el of letters(n)) anims.push(move(el, (n - 3.5) * TRACK));
      anims.push(move(leverL.current, -half), move(leverR.current, half));
      anims.push(gapEl.current.animate([
        { transform: 'none' }, { transform: 'none', offset: 0.35 }, { transform: `scaleX(${(gap[1] - gap[0] + TRACK) / (gap[1] - gap[0])})`, offset: 0.72 }, { transform: `scaleX(${(gap[1] - gap[0] + TRACK) / (gap[1] - gap[0])})`, offset: 0.86 }, { transform: 'none' },
      ], opts));
    }
    return end(anims, grabAt(anims));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still, cur]);

  // the blue copy shows only a band of the word, [top, bottom] in px (and, by CSS, only some letters)
  const band = !on ? [y.base, y.base] : { cap: [y.cap - 2, y.base], x: [y.x, y.base], desc: [y.base, y.desc + 3], kern: [0, 240], track: [y.x, y.base] }[cur] || [y.base, y.base];
  const lit = (on && { cap: ['cap', 'base'], x: ['x', 'base'], desc: ['base', 'desc'] }[cur]) || [];
  const tags = {
    cap: [X(0) + o[0][1] * 0.5 - 44, y.base + 30],
    x: [X(1) - 30, (y.x + y.base) / 2],
    desc: [X(2) + o[2][1] + 4, y.desc - 14],
    kern: [X(3) + o[3][1] - 44, y.base + 30],
    track: [shift + gap[1] + 44, y.base + 40],
  };
  // the tag keeps its words and place while it fades, and takes the next ones only once the word has stopped
  const last = useRef({ id: 'cap', at: tags.cap });
  if (cur && still) last.current = { id: cur, at: tags[cur] };
  const at = last.current.at;
  const pill = STOPS.find((x) => x.id === last.current.id).pill;
  const top = base - m.asc * SIZE; // the line box's top, with line-height = ascent + descent

  const word = (cls) => (
    <span className={`tc-word ${cls}`} style={{ top, lineHeight: `${m.asc + m.desc}em` }}>
      {[...WORD].map((ch, i) => <span key={i} data-ch={i}>{ch}</span>)}
    </span>
  );

  return (
    <div className="ex-art tc" ref={box} data-on={on || undefined} aria-hidden="true">
      {['cap', 'x', 'base', 'desc'].map((k) => <i key={k} className="tc-line" data-lit={lit.includes(k) || undefined} style={{ top: Math.round(y[k]) }} />)}
      <div className="tc-show" ref={show} data-step={cur} style={{ transform: `translateX(${shift}px)` }}>
        {word('tc-grey')}
        <div className="tc-blue" style={{ clipPath: `inset(${band[0]}px -2000px calc(100% - ${band[1]}px) -2000px)` }}>{word('')}</div>
        <div className="tc-track" data-show={(on && still && cur === 'track') || undefined}>
          <i className="tc-gap" ref={gapEl} style={{ left: gap[0], width: gap[1] - gap[0], top: y.x, height: y.base - y.x }} />
          <svg className="tc-lever" ref={leverL} style={{ left: gap[0] - 12.5, top: y.base }} viewBox="0 0 13 48" width="13" height="48"><path d="M13 46.47c0 .85-.69 1.53-1.53 1.53H6.13A6.13 6.13 0 0 1 0 41.87v-8.74A6.13 6.13 0 0 1 6.13 27H13zM12 0h1v43h-1z" /></svg>
          <svg className="tc-lever" ref={leverR} style={{ left: gap[1] - 0.5, top: y.base }} viewBox="0 0 13 48" width="13" height="48"><path d="M0 46.47c0 .85.69 1.53 1.53 1.53h5.34A6.13 6.13 0 0 0 13 41.87v-8.74A6.13 6.13 0 0 0 6.87 27H0zM0 0h1v43H0z" /></svg>
        </div>
      </div>
      <b className="tc-tag" data-show={(still && !!cur) || undefined} style={{ transform: `translate(${Math.round(at[0])}px, ${Math.round(at[1] - 16)}px)`, '--pill': pill[0], '--pill-ink': pill[1] }}>
        {STOPS.map((x) => <span key={x.id} data-show={x.id === last.current.id || undefined}>{x.label}</span>)}
      </b>
      <svg className="tc-hand" ref={handEl} viewBox="0 0 26 26" width="30" height="30"><path d={grab ? HOLD : OPEN} /></svg>
      <svg className="tc-hand" ref={hand2} viewBox="0 0 26 26" width="30" height="30"><path d={grab ? HOLD : OPEN} /></svg>
    </div>
  );
}
