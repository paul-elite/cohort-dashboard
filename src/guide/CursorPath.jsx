import React, { useEffect, useRef } from 'react';

/* Better Cursors (2026-12-06): the little scenes on the "How a cursor should move in demos" cards. Each one is a
   scripted cursor that follows the rules the card describes: curved paths, ease-in-out, a settle before the press,
   a press on the target's middle, durations scaled by distance. Drawn in an SVG, moved on requestAnimationFrame,
   looping with a rest between runs; still (the end pose) for people who ask for reduced motion, and only running
   while on screen. */

const W = 600, H = 130;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);   // easeInOutCubic
const lin = (t) => t;
const quad = (a, c, b, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
const ARROW = 'M0 0 L0 18 L4.6 13.6 L7.6 20.4 L10.4 19.2 L7.4 12.6 L13.2 12.6 Z';

// a scene: the cursors it moves, and what to draw under them
const SCENES = {
  // the curve against the ruler line it replaces
  dip: {
    loop: 2600,
    cursors: [{ from: [50, 34], ctrl: [300, 112], to: [550, 34], dur: 1100, start: 300, fn: ease }],
    under: () => (<>
      <path d="M50 34 L550 34" stroke="currentColor" strokeOpacity=".25" strokeWidth="1.5" strokeDasharray="4 6" fill="none" />
      <path d="M50 34 Q300 112 550 34" stroke="#255AF6" strokeOpacity=".45" strokeWidth="2" fill="none" />
      <text x="300" y="24" textAnchor="middle" className="cp-lab">the ruler line</text>
      <text x="300" y="98" textAnchor="middle" className="cp-lab cp-blue">the dip a wrist makes</text>
    </>),
  },
  // linear on top, eased below; the dots are where each cursor is at equal moments in time
  ease: {
    loop: 2600,
    cursors: [
      { from: [60, 30], to: [540, 30], dur: 1100, start: 300, fn: lin, ghost: true },
      { from: [60, 88], to: [540, 88], dur: 1100, start: 300, fn: ease },
    ],
    under: () => (<>
      {Array.from({ length: 11 }, (_, i) => <circle key={'l' + i} cx={60 + 480 * (i / 10)} cy={30} r="3" fill="currentColor" fillOpacity=".25" />)}
      {Array.from({ length: 11 }, (_, i) => <circle key={'e' + i} cx={60 + 480 * ease(i / 10)} cy={88} r="3" fill="#255AF6" fillOpacity=".6" />)}
      <text x="560" y="34" className="cp-lab">linear</text>
      <text x="560" y="92" className="cp-lab cp-blue">eased</text>
    </>),
  },
  // arrive, hold, press
  settle: {
    loop: 2800,
    cursors: [{ from: [60, 100], ctrl: [250, 120], to: [470, 66], dur: 900, start: 250, fn: ease, press: 1350 }],
    target: { x: 410, y: 44, w: 120, h: 44, label: 'Continue' },
    under: (t) => (<>
      <text x="290" y="24" textAnchor="middle" className="cp-lab">{t > 1150 && t < 1350 ? 'settle…' : t >= 1350 && t < 1700 ? 'press' : ''}</text>
    </>),
  },
  // where the press lands: the rim (wrong) and the middle (right)
  middle: {
    loop: 2600,
    cursors: [{ from: [80, 108], ctrl: [220, 120], to: [300, 64], dur: 850, start: 250, fn: ease, press: 1300 }],
    target: { x: 230, y: 42, w: 140, h: 46, label: 'Save' },
    under: () => (<>
      <circle cx="300" cy="64" r="14" fill="none" stroke="#17891B" strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx="236" cy="45" r="9" fill="none" stroke="#D92D20" strokeWidth="1.5" strokeDasharray="3 3" />
      <text x="214" y="30" textAnchor="end" className="cp-lab cp-red">not the rim</text>
      <text x="392" y="70" className="cp-lab cp-green">the middle</text>
    </>),
  },
  // a short hop and a long trip, timed by distance
  distance: {
    loop: 2400,
    cursors: [
      { from: [60, 34], to: [170, 34], dur: 320, start: 300, fn: ease },
      { from: [60, 92], ctrl: [300, 112], to: [540, 92], dur: 800, start: 300, fn: ease },
    ],
    under: () => (<>
      <path d="M60 34 L170 34" stroke="currentColor" strokeOpacity=".25" strokeWidth="1.5" strokeDasharray="4 6" />
      <path d="M60 92 Q300 112 540 92" stroke="currentColor" strokeOpacity=".25" strokeWidth="1.5" strokeDasharray="4 6" fill="none" />
      <text x="186" y="38" className="cp-lab">short hop · 320ms</text>
      <text x="300" y="80" textAnchor="middle" className="cp-lab">across the screen · 800ms</text>
    </>),
  },
};

const posAt = (c, t) => {
  const k = c.fn(Math.min(1, Math.max(0, (t - c.start) / c.dur)));
  return c.ctrl ? quad(c.from, c.ctrl, c.to, k) : [c.from[0] + (c.to[0] - c.from[0]) * k, c.from[1] + (c.to[1] - c.from[1]) * k];
};

export default function CursorPath({ kind }) {
  const scene = SCENES[kind];
  const svg = useRef(null);
  const [t, setT] = React.useState(scene ? scene.loop - 1 : 0);
  useEffect(() => {
    if (!scene) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let raf = 0, t0 = 0, on = true;
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) { t0 = 0; raf = requestAnimationFrame(tick); } });
    const tick = (now) => {
      if (!t0) t0 = now;
      setT((now - t0) % scene.loop);
      raf = on ? requestAnimationFrame(tick) : 0;
    };
    io.observe(svg.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [scene]);
  if (!scene) return null;
  const tg = scene.target;
  const pressed = scene.cursors.some((c) => c.press && t >= c.press && t < c.press + 110);
  return (
    <svg ref={svg} className="cp" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A scripted cursor showing: ${kind}`}>
      {tg && (
        <g transform={pressed ? `translate(${tg.x + tg.w / 2} ${tg.y + tg.h / 2}) scale(.96) translate(${-tg.x - tg.w / 2} ${-tg.y - tg.h / 2})` : undefined}>
          <rect x={tg.x} y={tg.y} width={tg.w} height={tg.h} rx="10" fill="#255AF6" />
          <text x={tg.x + tg.w / 2} y={tg.y + tg.h / 2 + 5} textAnchor="middle" className="cp-btn">{tg.label}</text>
        </g>
      )}
      {scene.under(t)}
      {scene.cursors.map((c, i) => {
        const [x, y] = posAt(c, t);
        const down = c.press && t >= c.press && t < c.press + 110;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${down ? 0.86 : 1})`} opacity={c.ghost ? 0.4 : 1}>
            <path d={ARROW} fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
          </g>
        );
      })}
    </svg>
  );
}
