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
     5. tracking: every gap between the letters is marked; the hand takes the end of the word and drags it, and
        every gap opens by the same amount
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


export default function TypeCard() {
  const box = useRef(null);
  const show = useRef(null);
  const handEl = useRef(null);
  const hand2 = useRef(null);
  const gapEl = useRef(null);
  const leverL = useRef(null);
  const leverR = useRef(null);
  const rect = useRef(null);
  const handAt = useRef(null); // where the hand is resting, in the card's px; null until it first comes in
  const lastShift = useRef(null);
  const tip = (p) => `translate(${p[0] - 11.3}px, ${p[1] - 2.8}px)`;
  // leave the hand standing where it is between animations
  const park = () => { const h = handEl.current; if (h && handAt.current) { h.style.transform = tip(handAt.current); h.style.opacity = '1'; } };
  const blue = useRef(null);
  const [m, setM] = useState(GUESS);
  const [w, setW] = useState(354);
  const [offs, setOffs] = useState(null); // each letter's left and width in the word, px
  const [on, setOn] = useState(false);
  const [step, setStep] = useState(-1);
  const [still, setStill] = useState(false); // the word has stopped at this step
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
    else go(was == null ? 600 : MOVE); // it was moving (or never started): glide on to the step; a first hover waits a moment (the user, 2026-11-30)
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

  // between ideas the word steps along; the hand follows the camera a beat behind and catches up with it (the user:
  // "following the camera, catching up with it when it should"), dipping as it goes
  useEffect(() => {
    const prev = lastShift.current;
    lastShift.current = shift;
    const h = handEl.current;
    if (!on || still || prev == null || !h || !handAt.current || prev === shift) return;
    const from = handAt.current;
    const to = [Math.min(w - 16, Math.max(16, from[0] + (shift - prev))), from[1]];
    handAt.current = to;
    const a = h.animate([
      { transform: tip(from), opacity: 1 },
      { transform: tip([(from[0] + to[0]) / 2, from[1] + 16]), opacity: 1, offset: 0.55 },
      { transform: tip(to), opacity: 1 },
    ], { duration: MOVE + 200, delay: 160, easing: 'cubic-bezier(0.45, 0, 0.2, 1)', fill: 'forwards' });
    a.onfinish = () => { park(); a.cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, on]);

  // the hand's demonstrations, once the word has stopped, moved as the cohort page's showcase moves its hand (the
  // user, 2026-11-30: "the hand should move fast and in dips, refer to showcase"): quick glides on the showcase's
  // curve, a press that dips the hand, a drag, a release, and away. The yellow squares in the Figma frames mark where
  // the hand is. A demonstration left half-way is paused with the pointer and carries on when it comes back.
  useEffect(() => {
    const h = handEl.current;
    if (!still || !h || !cur) return;
    const T = STOPS[step].hold;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let toldAt = 0.5; // when the idea has been shown (its pill), as a fraction of the hold
    // while the hand holds what it's drawing or pulling, it shows as a grabbing hand (the user, 2026-11-30: "when the
    // hand starts drawing till it finishes, it should be the grab state"): [element, from ms, to ms]
    let grips = [];
    const timeline = (anims) => {
      const done = anims[0]?.currentTime || 0;
      const at = (ms, fn) => setTimeout(fn, Math.max(0, ms - done));
      const timers = [at(T * toldAt, () => setTold(true))];
      for (const [el, a, b] of grips) {
        el.toggleAttribute('data-grab', done >= a && done < b);
        if (done < a) timers.push(at(a, () => el.setAttribute('data-grab', '')));
        if (done < b) timers.push(at(b, () => el.removeAttribute('data-grab')));
      }
      return timers;
    };
    const end = (anims, timers) => () => {
      timers.forEach(clearTimeout);
      if (!onRef.current) { anims.forEach((a) => a.pause()); paused.current = { id: cur, anims, grips }; return; } // left mid-way: hold it
      anims.forEach((a) => a.cancel()); setTold(false);
      for (const [el] of grips) el.removeAttribute('data-grab');
      park();
    };
    if (paused.current?.id === cur) {
      const { anims } = paused.current; grips = paused.current.grips; paused.current = null;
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
    const EASE = 'cubic-bezier(0.45, 0, 0.2, 1)'; // the showcase's hand curve
    const glideMs = (a, b) => Math.round(Math.min(700, Math.max(280, Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4)));
    const anims = [];
    // a hand's script: from a point below the card, glide to each stop; `press` dips it, `drag` glides while pressed.
    // Returns the times (ms) at which each step finished, so the things it moves can keep time with it.
    const script = (el, steps) => {
      // the hand stays on the card from one idea to the next (the user, 2026-11-30: "let the hand not disappear but
      // move from place to place in dips"): it starts where it is; only the very first time does it come in from below
      const from = handAt.current;
      let t = 0, at = from || [steps[0].to[0] + 20, y.base + 90], dip = 1;
      const frames = [{ t: 0, at, dip, op: from ? 1 : 0 }];
      const marks = [];
      for (const st of steps) {
        if (st.wait) t += st.wait;
        else if (st.press != null) { if (st.press) grips.push([el, t, T]); else grips.at(-1)[2] = t + 110; t += 110; dip = st.press ? 0.86 : 1; }
        else {
          const ms = st.ms ?? glideMs(at, st.to);
          // a free glide (not a drag) dips on its way, the way a hand arcs between two points
          if (dip === 1 && Math.hypot(st.to[0] - at[0], st.to[1] - at[1]) > 40) frames.push({ t: t + ms / 2, at: [(at[0] + st.to[0]) / 2, Math.max(at[1], st.to[1]) + 18], dip, op: 1 });
          t += ms; at = st.to;
        }
        frames.push({ t, at, dip, op: 1 });
        marks.push(t);
      }
      if (el === handEl.current) handAt.current = at;
      anims.push(el.animate(frames.map((f) => ({
        offset: Math.min(1, f.t / T), easing: EASE, opacity: f.op,
        transform: `translate(${f.at[0] - 11.3}px, ${f.at[1] - 2.8}px) scale(${f.dip})`,
      })), { duration: T, fill: 'forwards' }));
      return marks;
    };
    // a property moved in step with the hand: [ms, value] pairs
    const keep = (el, prop, pts) => anims.push(el.animate(pts.map(([t, v]) => ({ offset: Math.min(1, t / T), easing: EASE, [prop]: v })), { duration: T, fill: 'forwards' }));

    if (cur === 'cap' || cur === 'x' || cur === 'desc') {
      // Figma frames 93-97: the hand starts on the baseline at the left, presses, and drags a green box out to the
      // line, the way a rectangle is drawn in Figma; the dark fill rises (or, for the descender, drops) with it
      const to = { cap: y.cap, x: y.x, desc: y.desc }[cur];
      const down = cur === 'desc';
      const left = Math.round(w * 0.1), w1 = Math.round(w * 0.2), h1 = Math.abs(y.base - to);
      const [, pressAt, dragEnd] = script(h, [
        { to: [left, y.base] }, { press: true }, { to: [left + w1, to], ms: 900 }, { press: false }, { wait: 380 },
        { to: [left + w1 + 18, down ? to + 16 : to + 26] },
      ]);
      const box = (hh, ww) => ({ top: `${down ? y.base : y.base - hh}px`, height: `${hh}px`, width: `${ww}px` });
      const el = rect.current;
      el.style.left = `${left}px`;
      anims.push(el.animate([
        { ...box(0, 0), opacity: 0, offset: 0 }, { ...box(0, 0), opacity: 1, offset: pressAt / T },
        { ...box(h1, w1), opacity: 1, offset: dragEnd / T, easing: EASE }, { ...box(h1, w1), opacity: 1, offset: 0.9 }, { ...box(h1, w1), opacity: 0, offset: 1 },
      ].map((f, i, a) => ({ ...f, easing: i === 1 ? EASE : 'linear' })), { duration: T, fill: 'forwards' }));
      keep(blue.current, 'clipPath', [[0, clip(y.base, y.base)], [pressAt, clip(y.base, y.base)], [dragEnd, clip(...FINAL[cur])], [T, clip(...FINAL[cur])]]);
      toldAt = dragEnd / T;
    } else if (cur === 'kern') {
      // the s sits too far out: the hand takes the s's lever (below) and pulls it in; only that pair closes
      const dn = [shift + gap[1] + KERN + 6, y.base + 38];
      // one hand only (the user, 2026-11-30): the one that moves, on the s's lever
      const [, pressAt, pullEnd] = script(h, [{ to: dn }, { press: true }, { to: [dn[0] - KERN, dn[1]], ms: 750 }, { press: false }, { wait: 300 }, { to: [dn[0] - KERN + 18, dn[1] + 14] }]);
      const slide = (el) => keep(el, 'transform', [[0, `translateX(${KERN}px)`], [pressAt, `translateX(${KERN}px)`], [pullEnd, 'none'], [T, 'none']]);
      for (const n of [4, 5]) letters(n).forEach(slide);
      slide(leverR.current);
      const gw = gap[1] - gap[0];
      keep(gapEl.current, 'transform', [[0, `scaleX(${(gw + KERN) / gw})`], [pressAt, `scaleX(${(gw + KERN) / gw})`], [pullEnd, 'none'], [T, 'none']]);
      toldAt = pullEnd / T;
    } else {
      // the hand takes the end of the word and drags it: every gap is marked (the user: "since tracking is many places
      // changing, they should all be active"), and they all open by the same amount
      const a = [X(5) + o[5][1] - 14, (y.x + y.base) / 2];
      const [, pressAt, dragEnd] = script(h, [{ to: a }, { press: true }, { to: [a[0] + 2 * TRACK, a[1]], ms: 800 }, { press: false }, { wait: 400 }, { to: [a[0] + 2 * TRACK + 14, a[1] + 26] }]);
      // every letter moves from the u's place, so every gap opens by the same amount, and each gap's band with it
      for (let n = 0; n < WORD.length; n++) letters(n).forEach((el) => keep(el, 'transform', [[0, 'none'], [pressAt, 'none'], [dragEnd, `translateX(${(n - 3) * TRACK}px)`], [T, `translateX(${(n - 3) * TRACK}px)`]]));
      show.current.querySelectorAll('.tc-tgap').forEach((el, k) => {
        const gw = el.offsetWidth;
        keep(el, 'transform', [[0, 'none'], [pressAt, 'none'], [dragEnd, `translateX(${(k - 3) * TRACK}px) scaleX(${(gw + TRACK) / gw})`], [T, `translateX(${(k - 3) * TRACK}px) scaleX(${(gw + TRACK) / gw})`]]);
      });
      toldAt = dragEnd / T;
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
    <div className="ex-art tc" ref={box} data-on={on || undefined} aria-hidden="true" style={{ '--tc-step': (s || STOPS[0]).pill[0] }}>
      {['cap', 'x', 'base', 'desc'].map((k) => <i key={k} className="tc-line" data-lit={lit.includes(k) ? (['cap', 'x', 'desc'].includes(cur) ? 'mint' : 'blue') : undefined} style={{ top: Math.round(y[k]) }} />)}
      <div className="tc-show" ref={show} data-step={cur} style={{ transform: `translateX(${shift}px)` }}>
        {word('tc-grey')}
        <div className="tc-blue" ref={blue} style={{ clipPath: clip(...band) }}>{word('')}</div>
        <div className="tc-track" data-show={(on && still && cur === 'track') || undefined}>
          {o.slice(1).map(([l], k) => <i key={k} className="tc-gap tc-tgap" style={{ left: l - 0.06 * SIZE, width: 0.1 * SIZE, top: y.x, height: y.base - y.x }} />)}
        </div>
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
      <span className="tc-hand" ref={handEl}><svg className="tc-point" viewBox="0 0 24 24" width="26" height="26"><path d="M8.6 13.2V4.4a1.8 1.8 0 0 1 3.6 0v6.1h.3V9.8a1.75 1.75 0 0 1 3.5 0v1.1h.3v-.5a1.75 1.75 0 0 1 3.5 0v1.3a1.65 1.65 0 0 1 2.4 1.5v3.1c0 3.7-3 6.7-6.7 6.7h-1.4a6.6 6.6 0 0 1-5.6-3.1l-2.8-4.3a1.8 1.8 0 0 1 2.9-2.1z" /></svg><svg className="tc-grab" viewBox="0 0 24 24" width="26" height="26"><path d="M7.4 10.6a1.8 1.8 0 0 1 3.5-.4V9.6a1.75 1.75 0 0 1 3.5 0v.5a1.75 1.75 0 0 1 3.5.2v.6a1.65 1.65 0 0 1 2.9 1.1v4c0 3.7-3 6.7-6.7 6.7h-1.4a6.6 6.6 0 0 1-5.6-3.1L5 16.2a1.8 1.8 0 0 1 2.4-2.5z" /><path className="tc-k" d="M10.9 10.2v2.4M14.4 10.1v2.4M17.9 10.9v2.2" /></svg></span>
      <span className="tc-hand" ref={hand2}><svg className="tc-point" viewBox="0 0 24 24" width="26" height="26"><path d="M8.6 13.2V4.4a1.8 1.8 0 0 1 3.6 0v6.1h.3V9.8a1.75 1.75 0 0 1 3.5 0v1.1h.3v-.5a1.75 1.75 0 0 1 3.5 0v1.3a1.65 1.65 0 0 1 2.4 1.5v3.1c0 3.7-3 6.7-6.7 6.7h-1.4a6.6 6.6 0 0 1-5.6-3.1l-2.8-4.3a1.8 1.8 0 0 1 2.9-2.1z" /></svg><svg className="tc-grab" viewBox="0 0 24 24" width="26" height="26"><path d="M7.4 10.6a1.8 1.8 0 0 1 3.5-.4V9.6a1.75 1.75 0 0 1 3.5 0v.5a1.75 1.75 0 0 1 3.5.2v.6a1.65 1.65 0 0 1 2.9 1.1v4c0 3.7-3 6.7-6.7 6.7h-1.4a6.6 6.6 0 0 1-5.6-3.1L5 16.2a1.8 1.8 0 0 1 2.4-2.5z" /><path className="tc-k" d="M10.9 10.2v2.4M14.4 10.1v2.4M17.9 10.9v2.2" /></svg></span>
    </div>
  );
}
