import React, { useEffect, useRef } from 'react';

/* Better Cursors (2026-12-06): the little scenes on the "How a cursor should move in demos" cards. Each one is a
   scripted cursor that follows the rules the card describes: curved paths, ease-in-out, a settle before the press,
   a press on the target's middle, durations scaled by distance, and (2026-12-06, after The Ghost Paper's "Cursor Path
   Animation with Smooth Acceleration") a small lean into the direction of travel that grows with speed, and progress
   eased along the path rather than x and y on their own. Drawn in an SVG, moved on requestAnimationFrame,
   looping with a rest between runs; still (the end pose) for people who ask for reduced motion, and only running
   while on screen. */

const W = 600, H = 130;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);   // easeInOutCubic
const lin = (t) => t;
const sine = (t) => (1 - Math.cos(Math.PI * t)) / 2;                                // speed is a smooth bell: sin(πt)
const cubic = (a, c1, c2, b, t) => { const u = 1 - t; return [0, 1].map((i) => u * u * u * a[i] + 3 * u * u * t * c1[i] + 3 * u * t * t * c2[i] + t * t * t * b[i]); };
const quad = (a, c, b, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
// the arrow without a tail (2026-12-07), tip at 0,0
const ARROW = 'M0 0 L14.5 6.2 L7.9 8.6 L5.4 15.2 Z';
// (2026-12-07, the user: "let some of the examples be based on other cursors") the other cursors are the page's own
// files (public/cursors, Bibata Modern, 256 box) drawn 20 units wide; the numbers are each one's hotspot at that size
const ART = 20;
const HOT = { pointer: [8.8, 1.2], grab: [10, 10], grabbing: [10, 10], text: [10, 10], crosshair: [10, 10] };
// which cursor a scripted cursor shows at time t: a name, 'hover' (the arrow, turning into the hand over the
// scene's button, as a browser does), or 'drag' (an open hand at rest, closed while it carries something)
const kindAt = (c, t, scene, [x, y]) => {
  if (c.kind === 'hover') { const g = scene.target; return x > g.x && x < g.x + g.w && y > g.y && y < g.y + g.h ? 'pointer' : 'arrow'; }
  if (c.kind === 'drag') return t >= c.start && t <= c.start + c.dur ? 'grabbing' : 'grab';
  return c.kind || 'arrow';
};

// a scene: the cursors it moves, and what to draw under them
const SCENES = {
  // the curve against the ruler line it replaces
  // (2026-12-07, the user: the dip should tilt to one side, not sit dead centre) a wrist swings out early and
  // straightens towards the target, so the lowest point sits about a third of the way along; the cursor rides the
  // very curve that is drawn
  dip: {
    loop: 2600,
    cursors: [{ from: [50, 34], c1: [130, 112], c2: [330, 104], to: [550, 34], dur: 1100, start: 300, fn: ease }],
    under: () => (<>
      <path d="M50 34 L550 34" stroke="currentColor" strokeOpacity=".25" strokeWidth="1.5" strokeDasharray="4 6" fill="none" />
      <path d="M50 34 C130 112 330 104 550 34" stroke="#255AF6" strokeOpacity=".45" strokeWidth="2" fill="none" />
      <text x="300" y="24" textAnchor="middle" className="cp-lab">the ruler line</text>
      <text x="232" y="112" textAnchor="middle" className="cp-lab cp-blue">the dip a wrist makes</text>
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
    cursors: [{ from: [60, 100], ctrl: [250, 120], to: [470, 66], dur: 900, start: 250, fn: ease, press: 1350, kind: 'hover' }],
    target: { x: 410, y: 44, w: 120, h: 44, label: 'Continue' },
    under: (t) => (<>
      <text x="290" y="24" textAnchor="middle" className="cp-lab">{t > 1150 && t < 1350 ? 'settle…' : t >= 1350 && t < 1700 ? 'press' : ''}</text>
    </>),
  },
  // where the press lands: the rim (wrong) and the middle (right)
  middle: {
    loop: 2600,
    cursors: [{ from: [80, 108], ctrl: [220, 120], to: [300, 64], dur: 850, start: 250, fn: ease, press: 1300, kind: 'hover' }],
    target: { x: 230, y: 42, w: 140, h: 46, label: 'Save' },
    under: () => (<>
      <circle cx="300" cy="64" r="14" fill="none" stroke="#17891B" strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx="236" cy="45" r="9" fill="none" stroke="#D92D20" strokeWidth="1.5" strokeDasharray="3 3" />
      <text x="214" y="30" textAnchor="end" className="cp-lab cp-red">not the rim</text>
      <text x="392" y="70" className="cp-lab cp-green">the middle</text>
    </>),
  },
  // orientation: the cursor leans into the move, a few degrees at most, and only while it is fast; the faint poses
  // are where it was at equal moments, each with the lean it had then
  orient: {
    loop: 2600,
    cursors: [{ from: [60, 96], ctrl: [300, -24], to: [540, 96], dur: 1200, start: 300, fn: ease }],
    under: () => {
      const c = { from: [60, 96], ctrl: [300, -24], to: [540, 96], dur: 1200, start: 0, fn: ease };
      return (<>
        <path d="M60 96 Q300 -24 540 96" stroke="currentColor" strokeOpacity=".2" strokeWidth="1.5" strokeDasharray="4 6" fill="none" />
        {[0.15, 0.3, 0.5, 0.7, 0.85].map((f) => { const [x, y] = posAt(c, f * 1200), a = lean(c, f * 1200); return <path key={f} d={ARROW} transform={`translate(${x} ${y}) rotate(${a})`} fill="#255AF6" fillOpacity=".28" />; })}
        <text x="300" y="122" textAnchor="middle" className="cp-lab cp-blue">optional: faces forward, upright when it lands</text>
      </>);
    },
  },
  // acceleration: the path says where, the speed curve says how fast; the dot on the graph rides with the cursor,
  // here a hand dragging a card: open at rest, closed while it carries
  speed: {
    loop: 2600,
    cursors: [{ from: [60, 26], to: [540, 26], dur: 1200, start: 300, fn: sine, kind: 'drag', carry: true }],
    under: (t) => {
      const u = Math.min(1, Math.max(0, (t - 300) / 1200));
      const sp = (v) => Math.sin(Math.PI * v);   // the sine ease's speed: 0, up to a peak, back to 0
      const pts = Array.from({ length: 49 }, (_, i) => { const v = i / 48; return `${(60 + 480 * v).toFixed(1)} ${(116 - 52 * sp(v)).toFixed(1)}`; }).join(' L');
      return (<>
        <path d="M60 26 L540 26" stroke="currentColor" strokeOpacity=".2" strokeWidth="1.5" strokeDasharray="4 6" />
        <path d="M60 116 L540 116" stroke="currentColor" strokeOpacity=".2" strokeWidth="1" />
        <path d={`M${pts}`} stroke="#255AF6" strokeWidth="2" fill="none" />
        <circle cx={60 + 480 * u} cy={116 - 52 * sp(u)} r="4.5" fill="#255AF6" />
        <text x="56" y="112" textAnchor="end" className="cp-lab">slow</text>
        <text x="300" y="58" textAnchor="middle" className="cp-lab cp-blue">fast</text>
        <text x="544" y="112" className="cp-lab">slow</text>
      </>);
    },
  },
  // a short hop and a long trip, timed by distance
  distance: {
    loop: 2400,
    cursors: [
      { from: [60, 34], to: [170, 34], dur: 320, start: 300, fn: ease, kind: 'text' },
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

// the lean: up to 8 degrees, into the direction of travel, scaled by how fast the cursor is going against its own top
// speed, so it is upright at rest and when it lands
const LEAN = 8;
const lean = (c, t) => {
  const [x0, y0] = posAt(c, t - 8), [x1, y1] = posAt(c, t + 8);
  const v = Math.hypot(x1 - x0, y1 - y0) / 16, L = Math.hypot(c.to[0] - c.from[0], c.to[1] - c.from[1]);
  const top = (1.5 * L) / c.dur * 1.6 || 1;          // easeInOutCubic peaks near 1.5x the average speed; a little headroom
  const dir = Math.abs(x1 - x0) < 1e-6 ? 0 : Math.sign(x1 - x0);
  return dir * LEAN * Math.min(1, v / top);
};
const posAt = (c, t) => {
  const k = c.fn(Math.min(1, Math.max(0, (t - c.start) / c.dur)));
  return c.c1 ? cubic(c.from, c.c1, c.c2, c.to, k) : c.ctrl ? quad(c.from, c.ctrl, c.to, k) : [c.from[0] + (c.to[0] - c.from[0]) * k, c.from[1] + (c.to[1] - c.from[1]) * k];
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
        const k = kindAt(c, t, scene, [x, y]), hot = HOT[k];
        return (
          <g key={i}>
            {c.carry && <rect className="cp-card" x={x - 26} y={y - 13} width="52" height="26" rx="7" fill="#255AF6" fillOpacity=".14" stroke="#255AF6" strokeOpacity=".5" strokeWidth="1.5" />}
            <g transform={`translate(${x} ${y}) rotate(${lean(c, t).toFixed(2)}) scale(${down ? 0.86 : 1})`} opacity={c.ghost ? 0.4 : 1}>
              {hot
                ? <g className="cur-img" transform={`translate(${-hot[0]} ${-hot[1]})`}>
                    <image className="cur-l" href={`/cursors/${k}.svg?v=6`} width={ART} height={ART} />
                    <image className="cur-d" href={`/cursors/dark/${k}.svg?v=6`} width={ART} height={ART} />
                  </g>
                : <path className="cp-arrow" d={ARROW} fill="#000" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />}
            </g>
          </g>
        );
      })}
    </svg>
  );
}
