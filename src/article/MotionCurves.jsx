import React, { useEffect, useRef } from 'react';

/* "Motion is the transfer of visual energy over time": the UI Motion topic's figure, rebuilt from the user's Figma
   frame (AI for Designers cohort page → "Building is making · selection loop", node 177:6411) so it moves
   (the user, 2026-12-04: "lets start by making the motion component animate").
   Drawn in the frame's own units (3904 × 3904) as one SVG. The timeline is the one sequenced on the Linear card in
   Figma, a 4.2s loop, run on all nine cards with each card's dot following its own easing curve:
     - the yellow dot rests at the start (bottom left), turns orange and runs up its curve,
     - the grey ghost dots fade out as it passes them,
     - it rests yellow at the end (top right), then returns down the curve as a grey dot while the ghosts come back.
   Stops when off screen; with reduced motion it stays still, as the frame is drawn in Figma. */

const W = 3904;
const CARD = 972, GAP = 100, GX = 395, GY = 1078;
const BOX = { x0: 166, y0: 154, x1: 804, y1: 791 };   // the plot inside a card
const R = 42;                                           // dot radius
const CURVES = [
  ['Linear', [0, 0, 1, 1]],
  ['Ease', [0.25, 0.1, 0.25, 1]],
  ['Ease-in', [0.42, 0, 1, 1]],
  ['Ease-out', [0, 0, 0.58, 1]],
  ['Ease-in-out', [0.42, 0, 0.58, 1]],
  ['Ease-out expo', [0.16, 1, 0.3, 1]],
  ['Ease-in-out cubic', [0.65, 0, 0.35, 1]],
  ['Ease-in back', [0.36, 0, 0.66, -0.56]],
  ['Ease-out back', [0.34, 1.56, 0.64, 1]],
];
const GHOSTS = [0.25, 0.5, 0.75];

// a CSS cubic-bezier as a function of x (progress across the card) giving y
const bez = (a, b, s) => 3 * a * s * (1 - s) * (1 - s) + 3 * b * s * s * (1 - s) + s * s * s;
function easing([x1, y1, x2, y2]) {
  return (x) => {
    let lo = 0, hi = 1, s = x;
    for (let i = 0; i < 24; i++) { s = (lo + hi) / 2; if (bez(x1, x2, s) < x) lo = s; else hi = s; }
    return bez(y1, y2, s);
  };
}
const px = (f) => BOX.x0 + (BOX.x1 - BOX.x0) * f;
const py = (v) => BOX.y1 - (BOX.y1 - BOX.y0) * v;
const pathOf = (c) => {
  let d = '';
  for (let i = 0; i <= 64; i++) { const s = i / 64; d += `${i ? 'L' : 'M'}${px(bez(c[0], c[2], s)).toFixed(1)} ${py(bez(c[1], c[3], s)).toFixed(1)}`; }
  return d;
};

// the Figma timeline: [time 0..1, value] keys; opacities ease in and out between keys, position is linear
const MOVE = [[0, 0], [0.0952, 0], [0.381, 1], [0.7143, 1], [0.9048, 0], [1, 0]];
const ORANGE = [[0, 0], [0.0714, 0], [0.1548, 1], [0.3452, 1], [0.4524, 0], [1, 0]];
const RETURN = [[0, 0], [0.6905, 0], [0.7619, 1], [0.869, 1], [0.9643, 0], [1, 0]];
const REST = [[0, 1], [0.0714, 1], [0.1548, 0], [0.3452, 0], [0.4524, 1], [0.6905, 1], [0.7619, 0], [0.869, 0], [0.9643, 1], [1, 1]];
const GHOST_KEYS = [
  [[0, 1], [0.1548, 1], [0.1786, 0], [0.8452, 0], [0.869, 1], [1, 1]],
  [[0, 1], [0.2262, 1], [0.25, 0], [0.7976, 0], [0.8214, 1], [1, 1]],
  [[0, 1], [0.2976, 1], [0.3214, 0], [0.75, 0], [0.7738, 1], [1, 1]],
];
const smooth = (u) => u * u * (3 - 2 * u);
function at(keys, t, linear) {
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      const u = t1 > t0 ? (t - t0) / (t1 - t0) : 1;
      return v0 + (v1 - v0) * (linear ? u : smooth(u));
    }
  }
  return keys[keys.length - 1][1];
}

const DUR = 4200;

export default function MotionCurves() {
  const ref = useRef(null);
  useEffect(() => {
    const svg = ref.current;
    const cards = [...svg.querySelectorAll('[data-card]')].map((g, i) => ({
      ease: easing(CURVES[i][1]),
      rest: g.querySelector('[data-dot="rest"]'), orange: g.querySelector('[data-dot="orange"]'), back: g.querySelector('[data-dot="return"]'),
      ghosts: [...g.querySelectorAll('[data-ghost]')],
    }));
    // the dots stay a 14px grid of 1.6px dots on screen, like every dotted ground on the site, whatever the figure's size
    const pat = svg.querySelector('#mc-dots'), dot = pat.querySelector('circle');
    const fitDots = () => {
      const k = W / (svg.clientWidth || W);
      const step = 14 * k;
      pat.setAttribute('width', step.toFixed(2)); pat.setAttribute('height', step.toFixed(2));
      dot.setAttribute('cx', (step / 2).toFixed(2)); dot.setAttribute('cy', (step / 2).toFixed(2)); dot.setAttribute('r', (1.75 * k).toFixed(2));
    };
    const ro = new ResizeObserver(fitDots); ro.observe(svg); fitDots();
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const paint = (t) => {
      const f = at(MOVE, t, true);
      for (const c of cards) {
        const x = px(f), y = py(c.ease(f));
        for (const [el, keys] of [[c.rest, REST], [c.orange, ORANGE], [c.back, RETURN]]) {
          el.setAttribute('cx', x.toFixed(1)); el.setAttribute('cy', y.toFixed(1));
          el.setAttribute('opacity', at(keys, t).toFixed(3));
        }
        c.ghosts.forEach((g, k) => g.setAttribute('opacity', at(GHOST_KEYS[k], t).toFixed(3)));
      }
    };
    if (still) {   // as drawn in Figma: the dot resting at the end of its curve, ghosts showing
      paint(0.55); return () => ro.disconnect();
    }
    let raf = 0, start = 0, visible = false;
    const loop = (now) => {
      if (!start) start = now;
      paint(((now - start) % DUR) / DUR);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    paint(0);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    }, { threshold: 0.05 });
    io.observe(svg);
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return (
    <svg ref={ref} className="mc" viewBox={`0 0 ${W} ${W}`} role="img" aria-label="Motion is the transfer of visual energy over time: nine easing curves, from linear to ease-out back, each with a dot travelling along it.">
      <defs>
        <clipPath id="mc-clip"><rect width={W} height={W} rx="128" /></clipPath>
        <pattern id="mc-dots" x="0" y="0" width="87" height="87" patternUnits="userSpaceOnUse"><circle className="mc-dot" cx="43.5" cy="43.5" r="10" fill="#d6c4a8" fillOpacity="0.6" /></pattern>
        <linearGradient id="mc-fade" x1="0" y1="0" x2="0" y2="1"><stop className="mc-stop" offset="0" stopColor="#fcf4e4" stopOpacity="0" /><stop className="mc-stop" offset="0.75" stopColor="#fcf4e4" stopOpacity="0.92" /><stop className="mc-stop" offset="1" stopColor="#fcf4e4" /></linearGradient>
        <mask id="mc-off-cards">
          <rect width={W} height={W} fill="#fff" />
          {CURVES.map((_, i) => <rect key={i} x={GX + (i % 3) * (CARD + GAP)} y={GY + Math.floor(i / 3) * (CARD + GAP)} width={CARD} height={CARD} rx="48" fill="#000" />)}
        </mask>
      </defs>
      <g clipPath="url(#mc-clip)">
        <rect className="mc-bg" width={W} height={W} fill="#fcf4e4" />
        <rect width={W} height={W} fill="url(#mc-dots)" />
        {CURVES.map(([name, c], i) => (
          <g key={name} data-card transform={`translate(${GX + (i % 3) * (CARD + GAP)} ${GY + Math.floor(i / 3) * (CARD + GAP)})`}>
            <rect className="mc-card" width={CARD} height={CARD} rx="48" fill="#fff" stroke="#fd0202" strokeOpacity="0.22" strokeWidth="2" />
            <path className="mc-axis" d={`M${BOX.x0} ${BOX.y0} V${BOX.y1} H${BOX.x1}`} fill="none" stroke="#BDBAB4" strokeWidth="3.2" />
            <path className="mc-guide" d={`M${BOX.x0} ${BOX.y0} H${BOX.x1} V${BOX.y1}`} fill="none" stroke="#E6E4E0" strokeWidth="3.2" strokeDasharray="19.2 12.8" />
            <path d={pathOf(c)} fill="none" stroke="#a09682" strokeOpacity="0.55" strokeWidth="4.8" />
            {GHOSTS.map((g) => <circle key={g} data-ghost cx={px(g)} cy={py(easing(c)(g))} r={R} fill="#a09682" fillOpacity="0.18" />)}
            <circle data-dot="orange" cx={px(1)} cy={py(1)} r={R} fill="#fda605" opacity="0" />
            <circle data-dot="return" cx={px(1)} cy={py(1)} r={R} fill="#ccc7bd" opacity="0" />
            <circle data-dot="rest" cx={px(1)} cy={py(1)} r={R} fill="#fdc705" />
            <text x={CARD / 2} y="892" textAnchor="middle" fontFamily="'Hedvig Letters Sans', sans-serif" fontSize="60" fill="#a09e9b">{name}</text>
          </g>
        ))}
        {/* the bottom fades out, with the dot pattern still showing between the cards */}
        <rect y="2719" width={W} height={W - 2719} fill="url(#mc-fade)" />
        <rect y="2719" width={W} height={W - 2719} fill="url(#mc-dots)" mask="url(#mc-off-cards)" />
        {/* the title band */}
        <rect className="mc-band" width={W} height="953" fill="#FFFDF9" />
        <text fontFamily="'Hedvig Letters Serif', Georgia, serif" fontSize="240" letterSpacing="-7" fill="#3a3426" className="mc-title">
          <tspan x="124" y="474">Motion is <tspan className="mc-title-dim" fill="#aba597">the transfer of</tspan></tspan>
          <tspan x="124" y="710">visual energy over time</tspan>
        </text>
      </g>
    </svg>
  );
}
