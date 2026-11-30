import React, { useEffect, useRef, useState } from 'react';
import './typecard.css';

/* The typography handbook's card drawing (the user, 2026-11-30, from Figma "AI for Designers cohort page" node 17:5970:
   "grey and no details by default, on hover it spells the name august, kinda scroll from the side, stops and shows
   typography concepts like kerning, tracking and all that").
   At rest: a large grey "August" in Hedvig Letters Serif, nothing else. On hover (or, on touch screens, when the card
   scrolls into view) the word scrolls in from the right, stops, and the card steps through six ideas: the band of the
   x-height filled blue between its two lines, cap height, descender, baseline, kerning (the A and u pulled together)
   and tracking (the whole word opened up), each named by a yellow tag. The lines come from the typeface's own measures,
   read once the font has loaded, so they sit on the letters. */
const SIZE = 210; // px
const WORD = 'August';
const STEPS = [
  { id: 'x', label: 'x-height' },
  { id: 'cap', label: 'cap height' },
  { id: 'desc', label: 'descender' },
  { id: 'base', label: 'baseline' },
  { id: 'kern', label: 'kerning' },
  { id: 'track', label: 'tracking' },
];
const ARRIVE = 900; // the scroll in
const HOLD = 1500; // each idea

// fallbacks until the font is measured (Hedvig Letters Serif, roughly)
const GUESS = { asc: 0.98, desc: 0.27, x: 0.49, cap: 0.7, dsc: 0.24 };

function measure() {
  const c = document.createElement('canvas').getContext('2d');
  c.font = `200px "Hedvig Letters Serif"`;
  const x = c.measureText('x'), H = c.measureText('H'), g = c.measureText('g');
  if (!x.fontBoundingBoxAscent) return GUESS;
  return { asc: x.fontBoundingBoxAscent / 200, desc: x.fontBoundingBoxDescent / 200, x: x.actualBoundingBoxAscent / 200, cap: H.actualBoundingBoxAscent / 200, dsc: g.actualBoundingBoxDescent / 200 };
}

export default function TypeCard() {
  const box = useRef(null);
  const [m, setM] = useState(GUESS);
  const [on, setOn] = useState(false);
  const [step, setStep] = useState(-1);

  useEffect(() => {
    document.fonts?.load(`${SIZE}px "Hedvig Letters Serif"`, WORD).then(() => setM(measure())).catch(() => {});
  }, []);

  // hovering or focusing the card's link plays it; a touch screen plays it once the card is in view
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

  useEffect(() => {
    if (!on) { setStep(-1); return; }
    let i = 0, t;
    const next = () => { setStep(i % STEPS.length); i += 1; t = setTimeout(next, HOLD); };
    t = setTimeout(next, ARRIVE);
    return () => clearTimeout(t);
  }, [on]);

  // where the lines are, in px from the top of the drawing
  const base = 164;
  const y = { cap: base - m.cap * SIZE, x: base - m.x * SIZE, base, desc: base + m.dsc * SIZE };
  const cur = STEPS[step]?.id;
  // the blue copy shows only a band of the word: [top, bottom] in px
  const band = { x: [y.x, y.base], cap: [y.cap, y.base], desc: [y.base, y.desc + 2], base: [y.base - 1, y.base + 1], kern: [0, 260], track: [0, 260] }[cur] || [y.base, y.base];
  const lit = { x: ['x', 'base'], cap: ['cap', 'base'], desc: ['base', 'desc'], base: ['base'] }[cur] || [];
  const tag = { x: [72, (y.x + y.base) / 2], cap: [12, (y.cap + y.base) / 2], desc: [150, y.desc - 14], base: [190, y.base + 22], kern: [96, y.base + 30], track: [170, y.base + 30] }[cur];
  const last = useRef(null);
  if (tag) last.current = tag;
  const at = tag || last.current;
  const top = base - m.asc * SIZE; // the line box's top, with line-height = ascent + descent

  const word = (
    <span className="tc-word" data-step={cur} style={{ top, lineHeight: `${m.asc + m.desc}em` }}>
      {[...WORD].map((ch, i) => <span key={i} data-ch={i}>{ch}</span>)}
    </span>
  );

  return (
    <div className="ex-art tc" ref={box} data-on={on || undefined} aria-hidden="true">
      {['cap', 'x', 'base', 'desc'].map((k) => <i key={k} className="tc-line" data-lit={lit.includes(k) || undefined} style={{ top: Math.round(y[k]) }} />)}
      <div className="tc-slide">
        {word}
        <div className="tc-blue" style={{ clipPath: `inset(${band[0]}px -40px calc(100% - ${band[1]}px) -40px)` }}>{word}</div>
      </div>
      <i className="tc-rule" style={{ left: 120, top: y.x, height: y.base - y.x }} data-show={cur === 'x' || undefined} />
      <b className="tc-tag" data-show={!!tag || undefined} style={at ? { transform: `translate(${at[0]}px, ${at[1] - 16}px)` } : undefined}>
        {STEPS.map((s) => <span key={s.id} data-show={s.id === cur || undefined}>{s.label}</span>)}
      </b>
    </div>
  );
}
