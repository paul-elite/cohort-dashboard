import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './typecard.css';

/* The typography handbook's card drawing (the user, 2026-11-30, from Figma "AI for Designers cohort page" node
   17:5970; its rest state 17:6020). At rest: a large grey "Au…" in Hedvig Letters Serif, the A a fifth of the way in,
   nothing else; hover picks up from there. On hover it plays like a showcase
   ("the first step is just the A and u starting from around the middle, then August translates left in stops… not
   linearly, in steps, scrolling very smoothly"; "like a hand reducing the kerning"):
   and a hand tells each idea (for the three heights, the hand is a yellow handle dragging out a green box from the
   baseline, Figma frames 93-97) ("the hand should tell the entire story, x-height should be the hand drawing up the
   x-height"):
     1. where it rests, "Au": cap height. The hand takes the baseline under the A, draws the fill up to the top of the
        capital, then draws the cap line across
     2. a smooth step left, "Aug": x-height. The same, up to the top of the u
     3. a step, "gus": descender. The hand draws down from the baseline to the bottom of the g's tail
     4. a step, "ust": kerning (Figma 19:6048). The space between the u and the s is in pink, too wide, with a lever
        under each edge; one hand holds the u's lever, the other pulls the s's lever in, and only that pair closes
     5. tracking: the hand takes the end of the word and drags it, every gap opening by the same amount
   then it glides back to the start and goes round again. Each idea's pill appears once the hand has shown it.
   The picked-out letters are a dark grey and each idea's pill has its own colour (the user, 2026-11-30).
   The guide lines come from the typeface's own measures, and the stops from where each letter actually sits. */
const SIZE = 210; // px
const WORD = 'August';
const MOVE = 1300; // one step of the scroll (slowed, the user, 2026-11-30)
const STOPS = [
  { id: 'cap', label: 'cap height', pill: ['#fdc705', '#000'], letter: 0, at: 0.21, hold: 3200 }, // where the word rests (Figma 17:6020)
  { id: 'x', label: 'x-height', pill: ['#2a9efd', '#fff'], letter: 0, at: 0.05, hold: 3200 },
  { id: 'desc', label: 'descender', pill: ['#ff6fae', '#000'], letter: 2, at: 0.12, hold: 3200 },
  { id: 'kern', label: 'kerning', pill: ['#22c55e', '#000'], letter: 3, at: 0.1, hold: 3800 },
  { id: 'track', label: 'tracking', pill: ['#ff8a3d', '#000'], letter: 3, at: 0.03, hold: 3800 },
];
const KERN = 30; // px the s starts too far out
const TRACK = 16; // px each gap opens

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
  const rect = useRef(null);
  const blue = useRef(null);
  const [m, setM] = useState(GUESS);
  const [w, setW] = useState(354);
  const [offs, setOffs] = useState(null); // each letter's left and width in the word, px
  const [on, setOn] = useState(false);
  const [step, setStep] = useState(-1);
  const [still, setStill] = useState(false); // the word has stopped at this step
  const [grab, setGrab] = useState(false);
  const [told, setTold] = useState(false); // the hand has shown this step's idea: its pill can show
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

  // the hand's demonstrations, once the word has stopped. A demonstration left half-way is paused with the pointer
  // and carries on when it comes back.
  useEffect(() => {
    const h = handEl.current;
    if (!still || !h || !cur) return;
    const T = STOPS[step].hold;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // when the hand closes on its handle, lets go, and when the idea is told (the pill), as fractions of the hold
    const beats = { kern: [0.3, 0.78, 0.72], track: [0.3, 0.8, 0.72] }[cur] || [0.18, 0.56, 0.56];
    const timeline = (anims) => {
      const done = anims[0]?.currentTime || 0;
      const at = (f, fn) => setTimeout(fn, Math.max(0, T * f - done));
      return [at(beats[0], () => setGrab(true)), at(beats[1], () => setGrab(false)), at(beats[2], () => setTold(true))];
    };
    const end = (anims, timers) => () => {
      timers.forEach(clearTimeout);
      if (!onRef.current) { anims.forEach((a) => a.pause()); paused.current = { id: cur, anims }; return; } // left mid-way: hold it
      anims.forEach((a) => a.cancel()); setGrab(false); setTold(false);
    };
    if (paused.current?.id === cur) {
      const { anims } = paused.current; paused.current = null;
      anims.forEach((a) => a.play());
      return end(anims, timeline(anims));
    }
    paused.current?.anims.forEach((a) => a.cancel()); paused.current = null;
    if (reduce) { // no hand: the idea is simply shown
      const a = blue.current.animate([{ clipPath: clip(...FINAL[cur]) }, { clipPath: clip(...FINAL[cur]) }], { duration: T, fill: 'forwards' });
      setTold(true);
      return end([a], []);
    }
    const letters = (n) => [...show.current.querySelectorAll(`[data-ch="${n}"]`)];
    const opts = { duration: T, easing: 'ease-in-out', fill: 'forwards' };
    const anims = [];
    // the hand's fingertip is at (14, 4) of its 30px drawing; `tip` puts it on a point
    const tip = (x, yy, flip = 1) => `translate(${x - 14}px, ${yy - 4}px) scaleX(${flip})`;
    // a hand's path: [x, y, offset] points, coming in from below and leaving downwards, faded in and out
    const path = (el, pts, flip = 1) => el.animate([
      { transform: tip(pts[0][0] + 30 * flip, pts[0][1] + 60, flip), opacity: 0, offset: 0 },
      ...pts.map(([x, yy, off]) => ({ transform: tip(x, yy, flip), opacity: 1, offset: off })),
      { transform: tip(pts.at(-1)[0] + 30 * flip, pts.at(-1)[1] + 50, flip), opacity: 0, offset: 1 },
    ], opts);

    if (cur === 'cap' || cur === 'x' || cur === 'desc') {
      // Figma frames 93-97 ("hand starts here" / "hand is here now"): the hand is the yellow handle. It starts on the
      // baseline at the left and drags out a green box, the way you'd draw a rectangle in Figma, up to the line (down,
      // for the descender); the dark fill rises with the box's edge
      const to = { cap: y.cap, x: y.x, desc: y.desc }[cur];
      const down = cur === 'desc';
      const left = Math.round(w * 0.1), w0 = 26, w1 = Math.round(w * 0.2), h0 = 14, h1 = Math.abs(y.base - to);
      const box = (hh, ww) => ({ top: `${down ? y.base : y.base - hh}px`, height: `${hh}px`, width: `${ww}px` });
      const el = rect.current;
      el.style.left = `${left}px`;
      anims.push(el.animate([
        { ...box(h0, w0), opacity: 0, offset: 0 }, { ...box(h0, w0), opacity: 1, offset: 0.08 }, { ...box(h0, w0), opacity: 1, offset: 0.16 },
        { ...box(h1, w1), opacity: 1, offset: 0.5 }, { ...box(h1, w1), opacity: 1, offset: 0.86 }, { ...box(h1, w1), opacity: 0, offset: 1 },
      ], opts));
      const edge = (hh) => (down ? [y.base, y.base + hh] : [y.base - hh, y.base]);
      anims.push(blue.current.animate([
        { clipPath: clip(y.base, y.base), offset: 0 }, { clipPath: clip(...edge(h0)), offset: 0.16 },
        { clipPath: clip(...FINAL[cur]), offset: 0.5 }, { clipPath: clip(...FINAL[cur]), offset: 1 },
      ], opts));
    } else if (cur === 'kern') {
      // the s sits too far out: one hand holds the u's lever, the other pulls the s's lever in, and the pair closes
      const ty = y.base + 38;
      anims.push(path(h, [[shift + gap[0] - 6, y.x - 40, 0.22], [shift + gap[0] - 6, y.x - 40, 0.82]], -1));
      anims.push(path(hand2.current, [[shift + gap[1] + KERN + 6, ty, 0.22], [shift + gap[1] + KERN + 6, ty, 0.32], [shift + gap[1] + 6, ty, 0.7], [shift + gap[1] + 6, ty, 0.8]]));
      const pull = (el, a, b) => el.animate([{ transform: `translateX(${a}px)` }, { transform: `translateX(${a}px)`, offset: 0.32 }, { transform: `translateX(${b}px)`, offset: 0.7 }, { transform: `translateX(${b}px)` }], opts);
      for (const n of [4, 5]) for (const el of letters(n)) anims.push(pull(el, KERN, 0));
      anims.push(pull(leverR.current, KERN, 0));
      const gw = gap[1] - gap[0];
      anims.push(gapEl.current.animate([{ transform: `scaleX(${(gw + KERN) / gw})` }, { transform: `scaleX(${(gw + KERN) / gw})`, offset: 0.32 }, { transform: 'none', offset: 0.7 }, { transform: 'none' }], opts));
    } else {
      // the hand takes the end of the word and drags it: every gap opens by the same amount
      const hx = X(5) + o[5][1] - 14, hy = (y.x + y.base) / 2;
      anims.push(path(h, [[hx, hy, 0.22], [hx, hy, 0.32], [hx + 2 * TRACK, hy, 0.7], [hx + 2 * TRACK, hy, 0.82]]));
      const open = (el, d) => el.animate([{ transform: 'none' }, { transform: 'none', offset: 0.32 }, { transform: `translateX(${d}px)`, offset: 0.7 }, { transform: `translateX(${d}px)` }], opts);
      for (const n of [4, 5]) for (const el of letters(n)) anims.push(open(el, (n - 3) * TRACK));
    }
    return end(anims, timeline(anims));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still, cur]);

  // the dark copy shows only a band of the word: where each idea's fill ends up, [top, bottom] in px
  const FINAL = { cap: [y.cap - 2, y.base], x: [y.x, y.base], desc: [y.base, y.desc + 3], kern: [y.x, y.base], track: [y.x, y.base] };
  function clip(a, b) { return `inset(${a}px -2000px calc(100% - ${b}px) -2000px)`; }
  // between steps and while the hand is on its way, the fill waits at the baseline (kerning and tracking show theirs at once)
  const band = (cur === 'kern' || cur === 'track') && on ? FINAL[cur] : [y.base, y.base];
  const lit = (on && { cap: ['base'], x: ['base'], desc: ['base'], kern: ['x', 'base'] }[cur]) || [];
  const tags = {
    cap: [X(0) + o[0][1] * 0.5 - 44, y.base + 30],
    x: [X(1) - 30, (y.x + y.base) / 2 + 4],
    desc: [X(2) + o[2][1] + 4, y.desc - 14],
    kern: [shift + gap[1] + 40, y.base + 40],
    track: [X(4) - 10, y.base + 30],
  };
  // the tag keeps its words and place while it fades, and takes the next ones only once the idea has been shown
  const last = useRef({ id: 'cap', at: tags.cap });
  if (cur && still && told) last.current = { id: cur, at: tags[cur] };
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
      {['cap', 'x', 'base', 'desc'].map((k) => <i key={k} className="tc-line" data-lit={lit.includes(k) ? (['cap', 'x', 'desc'].includes(cur) ? 'mint' : 'blue') : undefined} style={{ top: Math.round(y[k]) }} />)}
      <div className="tc-show" ref={show} data-step={cur} style={{ transform: `translateX(${shift}px)` }}>
        {word('tc-grey')}
        <div className="tc-blue" ref={blue} style={{ clipPath: clip(...band) }}>{word('')}</div>
        <div className="tc-track" data-show={(on && still && cur === 'kern') || undefined}>
          <i className="tc-gap" ref={gapEl} style={{ left: gap[0], width: gap[1] - gap[0], top: y.x, height: y.base - y.x }} />
          <svg className="tc-lever" data-up ref={leverL} style={{ left: gap[0] - 12.5, top: y.x - 48 }} viewBox="0 0 13 48" width="13" height="48"><path d="M13 46.47c0 .85-.69 1.53-1.53 1.53H6.13A6.13 6.13 0 0 1 0 41.87v-8.74A6.13 6.13 0 0 1 6.13 27H13zM12 0h1v43h-1z" /></svg>
          <svg className="tc-lever" ref={leverR} style={{ left: gap[1] - 0.5, top: y.base }} viewBox="0 0 13 48" width="13" height="48"><path d="M0 46.47c0 .85.69 1.53 1.53 1.53h5.34A6.13 6.13 0 0 0 13 41.87v-8.74A6.13 6.13 0 0 0 6.87 27H0zM0 0h1v43H0z" /></svg>
        </div>
      </div>
      <b className="tc-tag" data-show={(still && told && !!cur) || undefined} style={{ transform: `translate(${Math.round(at[0])}px, ${Math.round(at[1] - 16)}px)`, '--pill': pill[0], '--pill-ink': pill[1] }}>
        {STOPS.map((x) => <span key={x.id} data-show={x.id === last.current.id || undefined}>{x.label}</span>)}
      </b>
      <i className="tc-rect" ref={rect} data-down={cur === 'desc' || undefined} data-show={(on && still && ['cap', 'x', 'desc'].includes(cur)) || undefined} />
      <svg className="tc-hand" ref={handEl} viewBox="0 0 26 26" width="30" height="30"><path d={grab ? HOLD : OPEN} /></svg>
      <svg className="tc-hand" ref={hand2} viewBox="0 0 26 26" width="30" height="30"><path d={grab ? HOLD : OPEN} /></svg>
    </div>
  );
}
