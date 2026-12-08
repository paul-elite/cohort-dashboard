import React, { useEffect, useRef } from 'react';

/* Better Cursors (2026-12-06): the little scenes on the "How a cursor should move in demos" cards. Each one is a
   scripted cursor that follows the rules the card describes: curved paths, ease-in-out, a settle before the press,
   a press on the target's middle, durations scaled by distance, and (2026-12-06, after The Ghost Paper's "Cursor Path
   Animation with Smooth Acceleration") a small lean into the direction of travel that grows with speed, and progress
   eased along the path rather than x and y on their own. Drawn in an SVG, moved on requestAnimationFrame,
   looping with a rest between runs; still (the end pose) for people who ask for reduced motion, and only running
   while on screen. */

const W = 600, H = 130;
// colours (2026-12-07, the user): faint helpers are grey, what should stand out is pink #FF4D8C, buttons stay yellow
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
// (2026-12-07, the user: "master the art of scaling cursors", after Benji Taylor's Stageshow) every cursor, the arrow
// too, is the same drawn set; it is part of the stage and scales with it; showcase size is 1.5x life, the text beam
// 1.15x because it marks a line of text; every scale pivots on the hotspot
// (2026-12-07, the user: "reduce the size … of the pointers by 0.9 on desktop and 0.75 on mobile") every drawn cursor
// in the examples is scaled by CUR_F, which the component sets from the screen width
let CUR_F = 0.9;
const SIZE = (k) => (k === 'text' ? 1.15 : 1.5) * CUR_F;
const FILE = (k) => (k === 'arrow' ? 'default' : k);
// the hands are Phinger's (light, 32px box; the user, 2026-12-07); hotspots from its own markers, scaled to ART
const HOT = { arrow: [4.4, 2.0], pointer: [7.8, 2.8], grab: [10.3, 12.2], grabbing: [10.3, 12.2], text: [10, 10], crosshair: [10, 10], 'not-allowed': [10, 10], 'col-resize': [10, 10] };
// which cursor a scripted cursor shows at time t: a name, 'hover' (the arrow, turning into the hand over the
// scene's button, as a browser does), or 'drag' (an open hand at rest, closed while it carries something)
const kindAt = (c, t, scene, [x, y]) => {
  if (scene.kindAt) return scene.kindAt(t, [x, y]);
  if (c.kind === 'hover') { const g = scene.target; return x > g.x && x < g.x + g.w && y > g.y && y < g.y + g.h ? 'pointer' : 'arrow'; }
  if (c.kind === 'drag') return t >= c.start && t <= c.start + c.dur ? 'grabbing' : 'grab';
  return c.kind || 'arrow';
};

// a scripted track for the component scenes: waits and eased moves, one after another; returns [x, y] at time t
const track = (start, steps) => (t) => {
  let p = start, tt = t;
  for (const s of steps) {
    if (s.wait != null) { if (tt < s.wait) return p; tt -= s.wait; continue; }
    if (tt < s.dur) { const k = (s.fn || ease)(tt / s.dur); return s.ctrl ? quad(p, s.ctrl, s.to, k) : [p[0] + (s.to[0] - p[0]) * k, p[1] + (s.to[1] - p[1]) * k]; }
    tt -= s.dur; p = s.to;
  }
  return p;
};
const inBox = ([x, y], b) => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h;
const PINK = '#FF4D8C';
// each example has its own accent from the brand set (the user, 2026-12-07: "not all the examples should be in pink");
// the render sets ACC before drawing a scene; small labels take a deeper shade of it (--acc-t)
let ACC = PINK;
const PALETTE = { pink: ['#FF4D8C', '#E0306F'], orange: ['#FE5722', '#D9480F'], green: ['#00AC3A', '#14853A'], blue: ['#008FFF', '#0070D0'], purple: ['#9976F2', '#7A55D9'] };
const ACCENT = { dip: 'pink', ease: 'orange', speed: 'blue', link: 'blue', field: 'purple', slider: 'orange', split: 'green', orient: 'purple', upright: 'green', spin: 'orange', disabled: 'pink', before: 'pink', after: 'pink', whole: 'orange' };
// the component scenes (2026-12-07, the user: "examples with the cursors interacting with actual components")
const LINK = { x: 348, y: 50, w: 178, h: 30 };   // the components are centred in the 600 x 130 frame (the user, 2026-12-07)
const FIELD = { x: 155, y: 52, w: 290, h: 48 };
const TYPED = 'paul@designtales.co';
// the field's words are Hedvig Letters Serif, its label Hedvig Letters Sans, both 15px (the user, 2026-12-07); the caret
// sits at the measured end of what has been typed
const FIELD_FONT = "15px 'Hedvig Letters Serif', Georgia, serif";
let measureCtx = null;
const typedWidth = (text, font = FIELD_FONT) => {
  if (typeof document === 'undefined') return text.length * 7.6;
  measureCtx = measureCtx || document.createElement('canvas').getContext('2d');
  measureCtx.font = font;
  return measureCtx.measureText(text).width;
};
const linkAt = track([100, 112], [{ wait: 300 }, { to: [430, 68], ctrl: [240, 122], dur: 900 }]);
const fieldAt = track([70, 120], [{ wait: 300 }, { to: [265, 78], ctrl: [150, 126], dur: 850 }]);
// (2026-12-07, the user: "the slider should be slid front and slide back") one grab: forward, a beat, back again
const sliderAt = track([60, 124], [{ wait: 300 }, { to: [170, 82], ctrl: [100, 126], dur: 800 }, { wait: 250 }, { to: [430, 82], dur: 900 }, { wait: 300 }, { to: [170, 82], dur: 900 }]);
const splitAt = track([150, 112], [{ wait: 300 }, { to: [300, 66], ctrl: [220, 118], dur: 800 }, { wait: 250 }, { to: [400, 66], dur: 700 }]);
// the publish sequence's beats, in ms: arrive on the disabled button, the tooltip after a 300ms hover, a refused try,
// back to the field, click, type, success, back to the button, a press that works
const OFFT = { tipFrom: 1450, try1: 1750, click: 3200, type: 3350, typed: 4150, try2: 5300 };
const OFF_TITLE = 'My first post';
const offAt = track([70, 122], [{ wait: 300 }, { to: [425, 80], ctrl: [230, 126], dur: 850 }, { wait: 1300 }, { to: [235, 80], ctrl: [330, 118], dur: 750 }, { wait: 1950 }, { to: [425, 80], ctrl: [330, 116], dur: 700 }]);
// (2026-12-07, the user: a better slider, much wider, with a vertical rounded-rectangle handle) a thick 20px track and a
// tall pill handle
const SL = { x0: 80, x1: 520, y: 82, h: 40, from: 170, to: 430, down: 1350, drag: [1350, 3450], up: 3650 };
const SP = { x: 300, down: 1350, drag: [1350, 2050], up: 2300 };
const OFF_FIELD = { x: 128, y: 58, w: 220, h: 44 }, OFF = { x: 360, y: 58, w: 130, h: 44 };   // the field right beside its button

// before and after (2026-12-07, the user: "a before and after at the top showing an example of a sequence with and
// then without the skill"): the same little form, click the field, type, press Continue. Without the skill: straight
// lines at one speed, the arrow never changes, clicks land on the edge the moment it arrives, nothing answers. With
// it: curved eased moves, the beam over the field, the hand over the button, a settle, a press in the middle, and the
// field and button answer.
const SQ_FIELD = { x: 70, y: 43, w: 260, h: 44 }, SQ_BTN = { x: 360, y: 43, w: 150, h: 44 };
const SQ_TYPED = 'paul@designtales.co';
const SEQ = {
  good: { at: track([40, 120], [{ wait: 300 }, { to: [200, 66], ctrl: [90, 118], dur: 850 }, { wait: 1350 }, { to: [435, 66], ctrl: [320, 108], dur: 800 }]),
    press1: 1350, typeFrom: 1500, hide: [1500, 2450], press2: 3400 },
  bad: { at: track([40, 120], [{ wait: 300 }, { to: [74, 46], dur: 600, fn: lin }, { wait: 1300 }, { to: [363, 46], dur: 600, fn: lin }]),
    press1: 900, typeFrom: 1000, hide: null, press2: 2800 },
};
const seqScene = (mode) => {
  const q = SEQ[mode], good = mode === 'good';
  return {
    loop: 4600,
    cursors: [{ at: q.at, turn: 'none', press: good ? q.press1 : undefined, press2: good ? q.press2 : undefined, hideWhen: good ? q.hide : null }],
    kindAt: (t, p) => (!good ? 'arrow' : inBox(p, SQ_FIELD) ? 'text' : inBox(p, SQ_BTN) ? 'pointer' : 'arrow'),
    under: (t) => {
      // the form looks and answers the same in both (the user, 2026-12-07: "both of them should have exactly the same
      // styling since we are talking about cursors here"); only the cursor differs
      const focus = t >= q.press1 + 50 && t < q.press2;
      const n = Math.max(0, Math.min(SQ_TYPED.length, Math.floor((t - q.typeFrom) / 45)));
      const p = q.at(t), hover = inBox(p, SQ_BTN), down = t >= q.press2 && t < q.press2 + 120;
      const done = t >= q.press2 + 120;
      const caret = focus && (n < SQ_TYPED.length || Math.floor(t / 450) % 2 === 0);
      const cx = SQ_BTN.x + SQ_BTN.w / 2, cy = SQ_BTN.y + SQ_BTN.h / 2;
      return (<>
        <rect className={focus ? 'cp-field-on' : undefined} x={SQ_FIELD.x} y={SQ_FIELD.y} width={SQ_FIELD.w} height={SQ_FIELD.h} rx="10" fill={focus ? '#fff' : 'currentColor'} fillOpacity={focus ? 1 : 0.04} stroke={focus ? ACC : 'currentColor'} strokeOpacity={focus ? 1 : 0.25} strokeWidth={focus ? 2 : 1.5} />
        {n === 0 ? <text x={SQ_FIELD.x + 14} y={SQ_FIELD.y + 28} className="cp-field-text" fillOpacity=".35">you@example.com</text>
          : <text x={SQ_FIELD.x + 14} y={SQ_FIELD.y + 28} className="cp-field-text">{SQ_TYPED.slice(0, n)}</text>}
        {caret && <line x1={SQ_FIELD.x + 14 + typedWidth(SQ_TYPED.slice(0, n)) + 1.5} x2={SQ_FIELD.x + 14 + typedWidth(SQ_TYPED.slice(0, n)) + 1.5} y1={SQ_FIELD.y + 12} y2={SQ_FIELD.y + 33} stroke={ACC} strokeWidth="1.6" />}
        <g transform={down ? `translate(${cx} ${cy}) scale(.96) translate(${-cx} ${-cy})` : undefined} style={{ filter: hover && !down ? 'brightness(1.05)' : undefined }}>
          <SiteButton {...SQ_BTN} label={done ? 'Sent ✓' : 'Continue'} look="pay" gid={'cp-pay-seq-' + mode} />
        </g>
      </>);
    },
  };
};

// a stand-in input field beside a button: a light grey box with a faint bar for its placeholder
function FieldBlock({ x, y, w, h }) {
  return (<>
    <rect x={x} y={y} width={w} height={h} rx="10" fill="currentColor" fillOpacity=".06" />
    <rect x={x + 16} y={y + h / 2 - 3} width={Math.round(w * 0.42)} height="6" rx="3" fill="currentColor" fillOpacity=".12" />
  </>);
}
// a zigzag (2026-12-07, the user: "let this set of examples be a zigzag to sell the effect"): a Catmull-Rom curve
// through the turning points, sampled, and travelled by eased distance along it, so the three orientations show
// their difference at every turn
// (the user, 2026-12-07: "give them more space from the illustrations") the zigzag sits higher and a little
// flatter, so its low turns clear the caption underneath
const ZIG_PTS = [[60, 84], [180, 22], [300, 84], [420, 22], [540, 84]];   // turning points of the zigzag
const zigSamples = (() => {
  const R = 12, out = [ZIG_PTS[0]];
  const lerp = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  for (let i = 1; i < ZIG_PTS.length - 1; i++) {
    const [a, c, b] = [ZIG_PTS[i - 1], ZIG_PTS[i], ZIG_PTS[i + 1]];
    const la = Math.hypot(c[0] - a[0], c[1] - a[1]), lb = Math.hypot(b[0] - c[0], b[1] - c[1]);
    const p0 = lerp(c, a, R / la), p1 = lerp(c, b, R / lb);   // the corner, cut back R on each side and bent with a quadratic
    for (let j = 0; j <= 12; j++) { const u = j / 12; out.push([0, 1].map((k) => (1 - u) * (1 - u) * p0[k] + 2 * (1 - u) * u * c[k] + u * u * p1[k])); }
  }
  out.push(ZIG_PTS[ZIG_PTS.length - 1]);
  const pts = [out[0]];   // straight runs sampled too, so speed is even along them
  for (let i = 1; i < out.length; i++) { const n = Math.max(1, Math.ceil(Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]) / 6)); for (let j = 1; j <= n; j++) pts.push(lerp(out[i - 1], out[i], j / n)); }
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, acc, len: acc[acc.length - 1] };
})();
const zigAtDist = (d) => {
  const { pts, acc } = zigSamples; let i = 1;
  while (i < acc.length - 1 && acc[i] < d) i++;
  const f = (d - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1);
  return { p: [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f], d: [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]] };
};
const zig = (start, dur) => {
  const k = (t) => ease(Math.min(1, Math.max(0, (t - start) / dur)));
  return { at: (t) => zigAtDist(k(t) * zigSamples.len).p, dir: (t) => zigAtDist(Math.max(0.01, k(t) * zigSamples.len)).d, len: zigSamples.len, dur, start };
};
const ZIG_D = 'M' + zigSamples.pts.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join(' L');
const ZIG_F = [0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.92];   // fractions of the distance, so the poses are evenly spaced
// the moment (in a 2000ms move starting at 0) when the eased cursor has covered fraction f of the way
const whenDist = (f) => { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (ease(m) < f) lo = m; else hi = m; } return lo * 2000; };
const zigScene = (turn, label, land, hidePath) => {
  const live = { ...zig(300, 2000), turn }, still = { ...zig(0, 2000), turn };
  return {
    loop: 3400,
    cursors: [live],
    under: (t) => (<>
      {!hidePath && <path d={ZIG_D} stroke="currentColor" strokeOpacity=".2" strokeWidth="1.5" strokeDasharray="4 6" fill="none" />}
      {ZIG_F.map((f) => { const t = whenDist(f); const [x, y] = still.at(t); return <Ghost key={f} x={x} y={y} a={turnAt(still, t)} />; })}
      {/* where it lands (the user, 2026-12-07: "find a way to highlight where it lands"): a pink ring at the end of the
          path, and a ripple from the tip the moment it arrives, upright */}
      {land && (() => {
        const [lx, ly] = ZIG_PTS[ZIG_PTS.length - 1], arrive = 300 + 2000, d = t - arrive;
        const r = d >= 0 && d < 600 ? 10 + 22 * (1 - Math.pow(1 - d / 600, 3)) : 0;
        return (<>
          <circle cx={lx} cy={ly} r="11" fill={ACC} fillOpacity={d >= 0 ? 0.16 : 0.08} stroke={ACC} strokeWidth="1.5" strokeDasharray={d >= 0 ? undefined : '3 3'} />
          {r > 0 && <circle cx={lx} cy={ly} r={r} fill="none" stroke={ACC} strokeWidth="2" strokeOpacity={1 - d / 600} />}
        </>);
      })()}
      {/* captions are grey, like the other labels on the page (the user, 2026-12-07) */}
      <text x="300" y="125" textAnchor="middle" className="cp-lab">{label}</text>
    </>),
  };
};

// the eight-beat field (scene 'whole'): its box, the clear button's middle, the phrase and a person's typing gaps (ms)
// the field is the Figma one (Better Cursors · OG image, the user, 2026-12-07: "let the article example use the same
// field as figma"), scaled by 380/574: 49 tall, 13px corners (Figma's 20), a 0.5px-style hairline at rest, Hedvig Letters Sans
// 18.5px in #34383F, placeholder #C6C0B9, an orange caret and a 1px orange border when focused, the clear button 22px
// in from the right
const W8 = { x: 110, y: 41, w: 380, h: 49 };
const W8_X = [W8.x + W8.w - 22, W8.y + W8.h / 2];
const W8_FONT = "18.5px 'Hedvig Letters Sans', system-ui, sans-serif";
const W8_IN = 14;   // text inset
const W8_TEXT = 'How many is too many?';
const W8_GAPS = [0, 110, 90, 140, 190, 80, 100, 70, 200, 100, 130, 360, 120, 90, 110, 170, 70, 60, 80, 90, 240];
const W8T = (() => {
  const typeT = []; let t = 1750; W8_GAPS.forEach((g) => { t += g; typeT.push(t); });
  const end = typeT[typeT.length - 1], wake = end + 700, at2 = wake + 551, press2 = at2 + 200;   // settle 200ms on the ×
  const leave = press2 + 450;
  return { arrive: 1250, press1: 1450, focus: 1530, hide: 1600, typeT, end, wake, at2, press2, clear: press2 + 110, leave, loop: leave + 850 + 700 };
})();
const W8_START = [520, 100];
let w8track = null;
// in on a dip, wait out the typing hidden, come back just past the caret, over to the ×, then dip back out to the start;
// the pick-up point is measured, so it waits for the field font before caching
const w8At = (t) => {
  if (!w8track || !w8track.ready) {
    const ex = W8.x + W8_IN + typedWidth(W8_TEXT, W8_FONT) + 12;
    w8track = track(W8_START, [{ wait: 400 }, { to: [180, 66], ctrl: [400, 140], dur: 850 }, { wait: W8T.wake - 1250 }, { to: [ex, 66], dur: 1 },
      { to: W8_X, ctrl: [(ex + W8_X[0]) / 2, 74], dur: 550 }, { wait: W8T.leave - W8T.at2 }, { to: W8_START, ctrl: [W8_X[0] + 20, 128], dur: 850 }]);
    w8track.ready = typeof document !== 'undefined' && document.fonts && document.fonts.status === 'loaded';
  }
  return w8track(t);
};

const restAt = track([300, 40], [{ wait: 400 }, { to: [530, 108], ctrl: [460, 40], dur: 750 }]);
const SMALL = { x: 284, y: 49, w: 32, h: 32 };   // centred (the user, 2026-12-07)
const correctAt = track([60, 116], [{ wait: 300 }, { to: [307, 61], ctrl: [160, 126], dur: 900 }, { to: [300, 66], dur: 180 }]);
// Save and its notice centred as a pair (the user, 2026-12-07)
// the button alone in the middle; the notice pops in like a toast at the top (the user, 2026-12-07)
const eyeAt = track([90, 122], [{ wait: 300 }, { to: [300, 76], ctrl: [170, 124], dur: 800 }, { wait: 1050 }, { to: [412, 30], ctrl: [380, 70], dur: 650 }]);

// a scene: the cursors it moves, and what to draw under them
const SCENES = {
  before: seqScene('bad'),
  after: seqScene('good'),
  // the curve against the ruler line it replaces
  // (2026-12-07, the user: the dip should tilt to one side, not sit dead centre) a wrist swings out early and
  // straightens towards the target, so the lowest point sits about a third of the way along; the cursor rides the
  // very curve that is drawn
  dip: {
    loop: 2600,
    cursors: [{ from: [50, 34], c1: [130, 112], c2: [330, 104], to: [550, 34], dur: 1100, start: 300, fn: ease }],
    under: () => (<>
      <path d="M50 34 L550 34" stroke="currentColor" strokeOpacity=".25" strokeWidth="1.5" strokeDasharray="4 6" fill="none" />
      <path d="M50 34 C130 112 330 104 550 34" stroke={ACC} strokeWidth="2" fill="none" />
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
      {Array.from({ length: 11 }, (_, i) => <circle key={'e' + i} cx={60 + 480 * ease(i / 10)} cy={88} r="3" fill={ACC} />)}
      <text x="560" y="34" className="cp-lab">linear</text>
      <text x="560" y="92" className="cp-lab cp-blue">eased</text>
    </>),
  },
  // arrive, hold, press
  settle: {
    loop: 2800,
    // (2026-12-07, the user) a grey field-like block on the button's left, the pair centred in the frame
    cursors: [{ from: [80, 112], ctrl: [250, 124], to: [421, 66], dur: 900, start: 250, fn: ease, press: 1350, kind: 'hover' }],
    target: { x: 361, y: 44, w: 120, h: 44, label: 'Continue', look: 'pay' },
    under: (t) => (<>
      <FieldBlock x={119} y={44} w={230} h={44} />
      <text x="300" y="24" textAnchor="middle" className="cp-lab">{t > 1150 && t < 1350 ? 'settle…' : t >= 1350 && t < 1700 ? 'press' : ''}</text>
    </>),
  },
  // between the moves (2026-12-07, the user: "this should be normal writings with depictions")
  // rest: it leaves the headline and parks off to the side while the text writes itself in
  rest: {
    loop: 4200,
    cursors: [{ at: restAt, turn: 'none' }],
    under: (t) => {
      const grow = (from, w) => Math.max(0, Math.min(w, ((t - from) / 700) * w));
      return (<>
        {/* a document in a white frame, its title darker than the body (the user, 2026-12-07) */}
        <rect className="cp-panel" x="118" y="12" width="330" height="108" rx="12" fill="#fff" stroke="currentColor" strokeOpacity=".08" />
        <text x="140" y="44" className="cp-field-text cp-head cp-doc-title">Quarterly report</text>
        {[[1400, 286, 58], [1900, 256, 78], [2400, 180, 98]].map(([from, w, y]) => <rect key={y} x="140" y={y} width={grow(from, w)} height="12" rx="6" fill="currentColor" fillOpacity=".1" />)}
        <text x="516" y="118" textAnchor="end" className="cp-lab">{t > 1250 ? 'parked' : ''}</text>
      </>);
    },
  },
  // still: one cursor drifts with a fake "alive" wobble, the other is dead still
  still: {
    loop: 4000,
    cursors: [{ at: (t) => [196 + 2.2 * Math.sin(t / 260), 58 + 1.8 * Math.sin(t / 340 + 1)], turn: 'none' }, { at: () => [406, 58], turn: 'none' }],
    under: () => (<>
      <text x="200" y="112" textAnchor="middle" className="cp-lab">drifting</text>
      <text x="410" y="112" textAnchor="middle" className="cp-lab">dead still</text>
    </>),
  },
  // correction: a long move to a small target goes a few pixels past, comes back, settles, presses
  correct: {
    loop: 3200,
    cursors: [{ at: correctAt, turn: 'none', press: 1700 }],
    kindAt: (t, p) => (inBox(p, SMALL) ? 'pointer' : 'arrow'),
    under: (t) => {
      const cx = SMALL.x + SMALL.w / 2, cy = SMALL.y + SMALL.h / 2, down = t >= 1700 && t < 1820;
      return (<>
        <g transform={down ? `translate(${cx} ${cy}) scale(.92) translate(${-cx} ${-cy})` : undefined}>
          <rect className="cp-ink" x={SMALL.x} y={SMALL.y} width={SMALL.w} height={SMALL.h} rx="9" fill="#111" />
          <path d={`M${cx} ${cy - 7}v14M${cx - 7} ${cy}h14`} stroke="#fff" className="cp-ink-t-stroke" strokeWidth="2" strokeLinecap="round" />
        </g>
        <text x={cx} y={SMALL.y - 14} textAnchor="middle" className="cp-lab">{t > 1150 && t < 1650 ? 'a few pixels past, then back' : ''}</text>
      </>);
    },
  },
  // follow the eye: press Save, the notice appears across the screen, the cursor waits for the eye, then follows it
  eye: {
    loop: 4600,
    cursors: [{ at: eyeAt, turn: 'none', press: 1350 }],
    target: { x: 235, y: 54, w: 130, h: 44, label: 'Save', look: 'ink' },
    kindAt: (t, p) => (inBox(p, { x: 235, y: 54, w: 130, h: 44 }) ? 'pointer' : 'arrow'),
    under: (t) => {
      // in at 1500 (220ms, out of the top), away by itself at 3700 (160ms)
      const inK = Math.min(1, Math.max(0, (t - 1500) / 220)), outK = Math.min(1, Math.max(0, (t - 3700) / 160));
      const e = 1 - Math.pow(1 - inK, 3), o = e * (1 - outK);
      const dy = (1 - e) * -14 - outK * 6, sc = 0.96 + 0.04 * e;
      return (<>
        {o > 0 && (
          <g opacity={o} transform={`translate(300 ${24 + dy}) scale(${sc}) translate(-300 -24)`}>
            <rect className="cp-toast" x="208" y="8" width="184" height="32" rx="16" fill="#2A2927" />
            <circle cx="228" cy="24" r="8" fill="#00AC3A" /><path d="M224.4 24.2l2.4 2.4 4.4-4.8" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <text x="244" y="28.5" className="cp-ui cp-toast-t" fill="#FEFCF5">Changes saved</text>
          </g>
        )}
        <text x="300" y="124" textAnchor="middle" className="cp-lab">{t > 1550 && t < 2200 ? 'pause: the eye goes first' : ''}</text>
      </>);
    },
  },

  // depth on the click (2026-12-07, the user: the House of Mation video's 2D-to-3D step, "the perspective distort for
  // click to sell the effect"): as it presses, the cursor tips back as if pushed into the screen and its shadow tightens
  depth: {
    loop: 2800,
    cursors: [{ from: [100, 116], ctrl: [240, 126], to: [300, 66], dur: 900, start: 250, fn: ease, press: 1350, kind: 'hover', depth: true }],
    target: { x: 240, y: 44, w: 120, h: 44, label: 'Upgrade', look: 'pay' },
    under: () => null,
  },
  // where the press lands: the rim (wrong) and the middle (right)
  middle: {
    loop: 2600,
    cursors: [{ from: [100, 116], ctrl: [260, 124], to: [406, 65], dur: 850, start: 250, fn: ease, press: 1300, kind: 'hover' }],
    target: { x: 336, y: 42, w: 140, h: 46, label: 'Save', look: 'ink' },
    under: () => (<>
      <FieldBlock x={124} y={42} w={200} h={46} />
      {/* (2026-12-07, the user) rounded overlays instead of circles: green on the middle, red on the rim */}
      <rect className="cp-zone-ok" x={371} y={52} width={70} height={26} rx="8" fill="#00AC3A" fillOpacity=".32" stroke="#00AC3A" strokeWidth="1.5" />
      {/* the rim all the way round, every edge and corner (the user, 2026-12-07) */}
      <rect className="cp-zone-no" x={340} y={46} width={132} height={38} rx="7" fill="none" stroke="#D92D20" strokeOpacity=".38" strokeWidth="8" />
      <rect x={336.75} y={42.75} width={138.5} height={44.5} rx="9.5" fill="none" stroke="#D92D20" strokeWidth="1.5" />
      <text x="330" y="28" textAnchor="end" className="cp-lab cp-red">not the rim</text>
      <text x="488" y="70" className="cp-lab cp-green">the middle</text>
    </>),
  },
  // orientation: the cursor leans into the move, a few degrees at most, and only while it is fast; the faint poses
  // are where it was at equal moments, each with the lean it had then
  orient: zigScene(undefined, 'optional: faces forward, upright when it lands', true),

  // (2026-12-07, the user: a section on orientation, one cursor upright all through and one literally turning to the
  // direction of travel, with the movement) the same arc as orient, so the three read side by side
  upright: zigScene('none', 'upright the whole way'),

  spin: zigScene('path', 'turned to the path, tip first all the way', false, true),   // no line through the turned poses (the user, 2026-12-07)

  // a link: the arrow becomes the hand as it crosses onto the words, the link answers, then the press
  link: {
    loop: 2800,
    cursors: [{ at: linkAt, turn: 'none', press: 1500 }],
    kindAt: (t, p) => (inBox(p, LINK) ? 'pointer' : 'arrow'),
    under: (t) => {
      const on = inBox(linkAt(t), LINK);
      return (<>
        <text x="90" y="70" className="cp-ui" fillOpacity=".55">Need the details?</text>
        <text x={LINK.x} y="70" className="cp-ui" fill={on ? ACC : 'currentColor'}>Read the full guide →</text>
        <line x1={LINK.x} x2={LINK.x + 162} y1="75" y2="75" stroke={on ? ACC : 'currentColor'} strokeOpacity={on ? 1 : 0.3} strokeWidth="1.5" />
      </>);
    },
  },
  // a text field: the I-beam over the box, a click, the focus ring, then the words arrive
  field: {
    loop: 4200,
    cursors: [{ at: fieldAt, turn: 'none', press: 1400, hideFrom: 1650 }],   // hidden while typing, as computers do
    kindAt: (t, p) => (inBox(p, FIELD) ? 'text' : 'arrow'),
    under: (t) => {
      const focus = t >= 1450, n = Math.max(0, Math.min(TYPED.length, Math.floor((t - 1650) / 70)));
      const caret = focus && (n < TYPED.length || Math.floor(t / 450) % 2 === 0);
      return (<>
        <rect className={focus ? 'cp-field-on' : undefined} x={FIELD.x} y={FIELD.y} width={FIELD.w} height={FIELD.h} rx="10" fill={focus ? '#fff' : 'currentColor'} fillOpacity={focus ? 1 : 0.04} stroke={focus ? ACC : 'currentColor'} strokeOpacity={focus ? 1 : 0.25} strokeWidth={focus ? 2 : 1.5} />
        <text x={FIELD.x + 14} y={FIELD.y - 12} className="cp-ui cp-field-label" fillOpacity=".6">Email</text>
        {n === 0 && <text x={FIELD.x + 14} y={FIELD.y + 30} className="cp-field-text" fillOpacity=".35">you@example.com</text>}
        {n > 0 && <text x={FIELD.x + 14} y={FIELD.y + 30} className="cp-field-text">{TYPED.slice(0, n)}</text>}
        {caret && <line x1={FIELD.x + 14 + typedWidth(TYPED.slice(0, n)) + 1.5} x2={FIELD.x + 14 + typedWidth(TYPED.slice(0, n)) + 1.5} y1={FIELD.y + 14} y2={FIELD.y + 35} stroke={ACC} strokeWidth="1.6" />}
      </>);
    },
  },
  // one interaction, eight beats (the user, 2026-12-07, from the Better Cursors field animation in Figma): intent,
  // contact, interest, action, then input, reach, clear, return. The text beam arrives full size, shrinks as it
  // clicks and stays small; the typing has a person's rhythm; the cursor comes back past the caret, becomes the hand
  // over the clear button, clicks by the rules, and dips back out to where it began, so the loop never cuts
  whole: {
    loop: W8T.loop,
    cursors: [{ at: (t) => w8At(t), turn: 'none', press2: W8T.press2, shrink: { at: W8T.press1, to: 0.8 }, shadow: true, hideWhen: [W8T.hide, W8T.wake] }],
    kindAt: (t, p) => (t >= W8T.wake && Math.hypot(p[0] - W8_X[0], p[1] - W8_X[1]) < 13 ? 'pointer' : inBox(p, W8) ? 'text' : 'arrow'),
    under: (t) => {
      const T = W8T;
      const lifted = t >= T.arrive && t < T.leave + 150;
      const focus = t >= T.focus && t < T.leave + 100;
      const down1 = t >= T.press1 && t < T.focus;
      const n = t >= T.clear ? 0 : T.typeT.filter((x) => x <= t).length;
      const typing = n > 0 && n < W8_TEXT.length;
      const caret = focus && (typing || (n === 0 && t < T.typeT[0]) || Math.floor(t / 450) % 2 === 0);
      // a small zoom with a little spring: up 1.5% on contact, a dip on the press, 1% while focused
      const zoom = down1 ? 0.995 : focus ? 1.01 : lifted ? 1.015 : 1;
      // the page's own elevation: a hairline and a short soft drop, tinted with the accent when focused
      const shadow = focus ? `drop-shadow(0 1px 2px ${ACC}1a) drop-shadow(0 4px 12px ${ACC}24)`
        : lifted ? 'drop-shadow(0 1px 2px rgba(0,0,0,.06)) drop-shadow(0 4px 12px rgba(0,0,0,.05))' : 'drop-shadow(0 1px 2px rgba(0,0,0,.04))';
      const xOn = n > 0, xs = pressAt(t, T.press2), pressing = t >= T.press2 && t < T.press2 + 370;
      const cx = W8.x + W8_IN + typedWidth(W8_TEXT.slice(0, n), W8_FONT) + 1;
      const ring = focus ? 1 : down1 || (t >= T.press1 && t < T.focus + 300) ? 0.5 : 0.15;
      const spring = 'cubic-bezier(.34,1.45,.64,1)';
      return (
        <g style={{ transform: `scale(${zoom})`, transformBox: 'fill-box', transformOrigin: 'center', transition: `transform .45s ${spring}` }}>
          {/* the outline blends from grey to the accent instead of snapping */}
          <rect className="cp-field-on" x={W8.x} y={W8.y} width={W8.w} height={W8.h} rx="13.2" fill="#fff"
            style={{ stroke: focus ? ACC : '#000', strokeOpacity: ring, strokeWidth: 1, filter: shadow, transition: 'stroke .5s ease-in-out, stroke-opacity .5s ease-in-out, filter .4s ease' }} />
          <text x={W8.x + W8_IN} y={W8.y + W8.h / 2 + 6.5} style={{ font: W8_FONT }} fill={n === 0 ? '#C6C0B9' : '#34383F'}>{n === 0 ? 'Enter your unique phrase' : W8_TEXT.slice(0, n)}</text>
          {caret && <line x1={cx} x2={cx} y1={W8.y + 13} y2={W8.y + W8.h - 13} stroke={ACC} strokeWidth="1.5" />}
          {/* the clear button: in with the first letter, down on the same frame as the hand, gone once the text is */}
          <g style={{ transform: `scale(${xOn ? xs : 0.6})`, transformBox: 'fill-box', transformOrigin: 'center', opacity: xOn ? 1 : 0, transition: pressing ? 'none' : `opacity .2s ease-out, transform .35s ${spring}` }}>
            <circle cx={W8_X[0]} cy={W8_X[1]} r="10" fill={ACC} />
            <path d={`M${W8_X[0] - 3.2} ${W8_X[1] - 3.2} L${W8_X[0] + 3.2} ${W8_X[1] + 3.2} M${W8_X[0] + 3.2} ${W8_X[1] - 3.2} L${W8_X[0] - 3.2} ${W8_X[1] + 3.2}`} stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        </g>
      );
    },
  },
  // a slider: an open hand over the thumb, closed while it drags, open again when it lets go; the fill follows
  slider: {
    loop: 4600,
    cursors: [{ at: sliderAt, turn: 'none' }],
    kindAt: (t, p) => (t >= SL.down && t < SL.up ? 'grabbing' : Math.abs(p[0] - SL.from) < 16 && Math.abs(p[1] - SL.y) < 16 ? 'grab' : 'arrow'),
    under: (t) => {
      const x = t < SL.drag[0] || t >= SL.drag[1] ? SL.from : sliderAt(t)[0];
      const held = t >= SL.down && t < SL.up;
      const v = Math.round(((x - SL.x0) / (SL.x1 - SL.x0)) * 100);
      return (<>
        {/* after the reference the user sent (2026-12-07): a tall rounded track, a light handle sitting inside it, the
            filled part a soft tint, the value in a small mono chip beside the label */}
        <text x={SL.x0} y={SL.y - 34} className="cp-ui cp-field-label">Volume</text>
        <rect className="cp-chip" x={SL.x1 - 46} y={SL.y - 54} width="46" height="26" rx="7" fill={held ? ACC : 'currentColor'} fillOpacity={held ? 1 : 0.07} />
        <text x={SL.x1 - 23} y={SL.y - 36} textAnchor="middle" className="cp-mono cp-small" fill={held ? '#fff' : undefined}>{v}%</text>
        <defs>
          <pattern id="cp-sl-dots" x={SL.x0} y={SL.y - SL.h / 2} width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1" fill="currentColor" fillOpacity=".18" /></pattern>
          <clipPath id="cp-sl-track"><rect x={SL.x0} y={SL.y - SL.h / 2} width={SL.x1 - SL.x0} height={SL.h} rx="12" /></clipPath>
        </defs>
        <g clipPath="url(#cp-sl-track)">
          <rect x={SL.x0} y={SL.y - SL.h / 2} width={SL.x1 - SL.x0} height={SL.h} fill="currentColor" fillOpacity=".08" />
          <rect x={x + 19} y={SL.y - SL.h / 2} width={Math.max(0, SL.x1 - x - 19)} height={SL.h} fill="url(#cp-sl-dots)" />   {/* dots only on the empty part */}
          {/* the filled part is the example's saturated colour and runs past the handle, so the handle sits inside it (the user) */}
          <rect x={SL.x0} y={SL.y - SL.h / 2} width={Math.max(0, x - SL.x0 + 19)} height={SL.h} rx="12" fill={ACC} />
        </g>
        {/* held: the track takes an outline in the colour (the selected state) */}
        <rect x={SL.x0 - (held ? 2 : 0) + 0.5} y={SL.y - SL.h / 2 - (held ? 2 : 0) + 0.5} width={SL.x1 - SL.x0 + (held ? 4 : 0) - 1} height={SL.h + (held ? 4 : 0) - 1} rx={held ? 13.5 : 11.5} fill="none" stroke={held ? ACC : 'currentColor'} strokeOpacity={held ? 0.55 : 0.08} strokeWidth={held ? 1.5 : 1} />
        <rect className="cp-knob" x={x - (held ? 15 : 13)} y={SL.y - (held ? 17 : 15)} width={held ? 30 : 26} height={held ? 34 : 30} rx="8" fill="#fff" filter={held ? 'drop-shadow(0 2px 5px rgba(0,0,0,.28))' : 'drop-shadow(0 1px 2px rgba(0,0,0,.2))'} />
      </>);
    },
  },
  // a split view: the column-resize cursor on the divider, which takes the colour while it is dragged
  split: {
    loop: 3200,
    cursors: [{ at: splitAt, turn: 'none' }],
    kindAt: (t, p) => (t >= SP.down && t < SP.up) || Math.abs(p[0] - (t < SP.down ? SP.x : 400)) < 8 ? 'col-resize' : 'arrow',
    under: (t) => {
      const x = t < SP.drag[0] ? SP.x : t >= SP.drag[1] ? 400 : splitAt(t)[0];
      const p = splitAt(t), hot = (t >= SP.down && t < SP.up) || (Math.abs(p[0] - x) < 8);
      return (<>
        {/* more room either side of the divider (the user, 2026-12-07) */}
        <rect className="cp-panel" x="40" y="18" width={x - 52} height="96" rx="10" fill="#fff" />
        <rect className="cp-panel" x={x + 12} y="18" width={560 - x - 12} height="96" rx="10" fill="#fff" />
        {[0, 1, 2].map((i) => <rect key={i} x="56" y={34 + i * 18} width={Math.max(20, (x - 88) * (i === 2 ? 0.55 : 0.85))} height="8" rx="4" fill="currentColor" fillOpacity=".14" />)}
        {[0, 1, 2].map((i) => <rect key={'r' + i} x={x + 28} y={34 + i * 18} width={Math.max(20, (540 - x - 28) * (i === 1 ? 0.6 : 0.85))} height="8" rx="4" fill="currentColor" fillOpacity=".14" />)}
        <line x1={x} x2={x} y1="24" y2="108" stroke={hot ? ACC : 'currentColor'} strokeOpacity={hot ? 1 : 0.2} strokeWidth={hot ? 3 : 1.5} strokeLinecap="round" />
      </>);
    },
  },
  // a disabled button: the not-allowed cursor, and the reason appears beside it
  // (2026-12-07, the user) the title sits beside its button; the cursor tries Publish and is refused, with the reason
  // in a tooltip pointing at the button; it goes back, types a title, the field turns to success, and the second try
  // works
  disabled: {
    loop: 7200,
    cursors: [{ at: offAt, turn: 'none', press: OFFT.try1, press2: OFFT.try2, hideWhen: [OFFT.type, OFFT.typed + 150] }],
    kindAt: (t, p) => (inBox(p, OFF) ? (t >= OFFT.typed ? 'pointer' : 'not-allowed') : inBox(p, OFF_FIELD) ? 'text' : 'arrow'),
    under: (t) => {
      const p = offAt(t), onBtn = inBox(p, OFF);
      const n = Math.max(0, Math.min(OFF_TITLE.length, Math.floor((t - OFFT.type) / 55)));
      const ready = n > 0, ok = t >= OFFT.typed, focus = t >= OFFT.click && t < OFFT.try2;
      const tip = onBtn && !ready && t >= OFFT.tipFrom;
      const down = t >= OFFT.try2 && t < OFFT.try2 + 120, done = t >= OFFT.try2 + 120;
      const caret = focus && !ok && (Math.floor(t / 450) % 2 === 0 || n < OFF_TITLE.length);
      const cx = OFF.x + OFF.w / 2, cy = OFF.y + OFF.h / 2, tw = 136;
      const ring = ok ? '#00AC3A' : focus ? ACC : 'currentColor';
      return (<>
        <rect className={focus ? 'cp-field-on' : undefined} x={OFF_FIELD.x} y={OFF_FIELD.y} width={OFF_FIELD.w} height={OFF_FIELD.h} rx="10" fill={focus ? '#fff' : 'currentColor'} fillOpacity={focus ? 1 : 0.04} stroke={ring} strokeOpacity={ok || focus ? 1 : 0.22} strokeWidth={ok || focus ? 2 : 1.5} />
        {n === 0 ? <text x={OFF_FIELD.x + 14} y={OFF_FIELD.y + 28} className="cp-field-text" fillOpacity=".35">Untitled post</text>
          : <text x={OFF_FIELD.x + 14} y={OFF_FIELD.y + 28} className="cp-field-text">{OFF_TITLE.slice(0, n)}</text>}
        {caret && <line x1={OFF_FIELD.x + 14 + typedWidth(OFF_TITLE.slice(0, n)) + 1.5} x2={OFF_FIELD.x + 14 + typedWidth(OFF_TITLE.slice(0, n)) + 1.5} y1={OFF_FIELD.y + 12} y2={OFF_FIELD.y + 33} stroke={ACC} strokeWidth="1.6" />}
        {ok && <g transform={`translate(${OFF_FIELD.x + OFF_FIELD.w - 30} ${OFF_FIELD.y + 12})`}><circle cx="10" cy="10" r="10" fill="#00AC3A" /><path d="M5.5 10.3l3 3 6-6.6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></g>}
        <g opacity={ready ? 1 : 0.35} transform={down ? `translate(${cx} ${cy}) scale(.96) translate(${-cx} ${-cy})` : undefined}>
          <SiteButton {...OFF} look="ink" label={done ? 'Published ✓' : 'Publish'} />
        </g>
        {tip && (
          <g className="cp-tip">
            <rect x={cx - tw / 2} y={OFF.y - 44} width={tw} height="30" rx="8" fill="#2A2927" />
            <path d={`M${cx - 6} ${OFF.y - 14.5} L${cx} ${OFF.y - 8} L${cx + 6} ${OFF.y - 14.5} Z`} fill="#2A2927" />
            <text x={cx} y={OFF.y - 24} textAnchor="middle" className="cp-tip-t">Add a title first</text>
          </g>
        )}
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
        {/* the travelled part fills in behind the card while it is dragged */}
        <line x1="60" x2={60 + 480 * u} y1="26" y2="26" stroke={ACC} strokeWidth="2.5" strokeLinecap="round" strokeOpacity={t >= 300 && t <= 1500 ? 0.9 : 0.35} />
        <path d="M60 116 L540 116" stroke="currentColor" strokeOpacity=".2" strokeWidth="1" />
        <path d={`M${pts}`} stroke={ACC} strokeWidth="2" fill="none" />
        <circle cx={60 + 480 * u} cy={116 - 52 * sp(u)} r="4.5" fill={ACC} />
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
  const v = Math.hypot(x1 - x0, y1 - y0) / 16, L = c.len || Math.hypot(c.to[0] - c.from[0], c.to[1] - c.from[1]);
  const top = (1.5 * L) / c.dur * 1.6 || 1;          // easeInOutCubic peaks near 1.5x the average speed; a little headroom
  const dir = Math.abs(x1 - x0) < 1e-6 ? 0 : Math.sign(x1 - x0);
  return dir * LEAN * Math.min(1, v / top);
};
// how far the cursor is turned at time t: 'none' keeps it upright, 'path' points its tip along the direction of travel
// (the arrow's own tip points up and to the left, along the line from its notch at 7.9,8.6 to the tip at 0,0, which
// is -132.6 degrees), anything else is the small speed lean
const TIP = -115.5;   // the drawn arrow points up and to the left, 115.5 degrees from the x axis (measured from its picture)
const turnAt = (c, t) => {
  if (c.turn === 'none') return 0;
  if (c.turn === 'path') {
    if (c.dir) { const d = c.dir(t); return (Math.atan2(d[1], d[0]) * 180) / Math.PI - TIP; }
    const k = c.fn(Math.min(1, Math.max(0, (t - c.start) / c.dur)));
    const d = c.ctrl ? [0, 1].map((i) => 2 * (1 - k) * (c.ctrl[i] - c.from[i]) + 2 * k * (c.to[i] - c.ctrl[i])) : [c.to[0] - c.from[0], c.to[1] - c.from[1]];
    return (Math.atan2(d[1], d[0]) * 180) / Math.PI - TIP;
  }
  return lean(c, t);
};
const posAt = (c, t) => {
  if (c.at) return c.at(t);
  const k = c.fn(Math.min(1, Math.max(0, (t - c.start) / c.dur)));
  return c.c1 ? cubic(c.from, c.c1, c.c2, c.to, k) : c.ctrl ? quad(c.from, c.ctrl, c.to, k) : [c.from[0] + (c.to[0] - c.from[0]) * k, c.from[1] + (c.to[1] - c.from[1]) * k];
};

// the site's own buttons (2026-12-07, the user: "let the buttons in the example still have the button examples from
// our website"): 'pay' is the yellow Continue to payment button (src/join/join.css .jn-pay), 'ink' the black Join the
// cohort button (sitetop.css .dt-join), both with 10px corners
function SiteButton({ x, y, w, h, label, look, gid }) {
  if (look === 'pay') return (<>
    {/* plain: one flat yellow, no gradient, edge or highlight (the user, 2026-12-07: "let the yellow buttons be plain") */}
    <rect x={x} y={y} width={w} height={h} rx="10" fill="#FBA523" />
    <text x={x + w / 2} y={y + h / 2 + 5.5} textAnchor="middle" className="cp-btn cp-btn-pay">{label}</text>
  </>);
  return (<>
    <rect className="cp-ink" x={x} y={y} width={w} height={h} rx="10" fill="#111" />
    <text x={x + w / 2} y={y + h / 2 + 5.5} textAnchor="middle" className="cp-btn cp-btn-ink">{label}</text>
  </>);
}

// a faint pose of the arrow, for the orientation scenes
const Ghost = ({ x, y, a }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${SIZE('arrow')})`} opacity=".22">
    <image href="/cursors/default.svg?v=7" width={ART} height={ART} transform={`translate(${-HOT.arrow[0]} ${-HOT.arrow[1]})`} />
  </g>
);
// the press, as Stageshow does it: down to 90% in 80ms, a beat, then let go softly over about a quarter second
const outQuint = (u) => 1 - Math.pow(1 - u, 5);
const pressAt = (t, p) => {
  if (p == null || t < p) return 1;
  const d = t - p;
  if (d < 80) return 1 - 0.1 * (1 - Math.pow(1 - d / 80, 2));
  if (d < 110) return 0.9;
  if (d < 370) return 0.9 + 0.1 * outQuint((d - 110) / 260);
  return 1;
};
// depth on the click, faked in 2D: rotateX in perspective, pivoting on the hotspot, flattens the cursor's height and
// narrows it a touch; k runs 0 to 1 with the press
const depthK = (press) => Math.min(1, Math.max(0, (1 - press) / 0.1));
const tilt = (press) => { const k = depthK(press); return ` scale(${(1 - 0.05 * k).toFixed(3)} ${(1 - 0.22 * k).toFixed(3)}) skewX(${(-5 * k).toFixed(2)})`; };
const shade = (press) => { const k = depthK(press); return `drop-shadow(0 ${(3 - 2.2 * k).toFixed(2)}px ${(3.5 - 2.5 * k).toFixed(2)}px rgba(0,0,0,${(0.22 + 0.1 * k).toFixed(2)}))`; };
// when the cursor changes shape: the new one grows in from the hotspot over 200ms, the old one leaves in 100ms
const changeAt = (c, t, scene, k) => {
  for (let d = 16; d <= 208; d += 16) {
    const before = kindAt(c, t - d, scene, posAt(c, t - d));
    if (before !== k) return { d, prev: before };
  }
  return null;
};
function Glyph({ k, scale, opacity }) {
  const hot = HOT[k] || [10, 10];
  return (
    <g transform={`scale(${scale})`} opacity={opacity}>
      <g className="cur-img" transform={`translate(${-hot[0]} ${-hot[1]})`}>
        <image className="cur-l" href={`/cursors/${FILE(k)}.svg?v=7`} width={ART} height={ART} />
        <image className="cur-d" href={`/cursors/dark/${FILE(k)}.svg?v=7`} width={ART} height={ART} />
      </g>
    </g>
  );
}

const PHONE = '(max-width: 640px)';
export default function CursorPath({ kind }) {
  const scene = SCENES[kind];
  const [phone, setPhone] = React.useState(() => typeof window !== 'undefined' && window.matchMedia(PHONE).matches);
  useEffect(() => { const m = window.matchMedia(PHONE); const on = () => setPhone(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on); }, []);
  CUR_F = phone ? 0.75 : 0.9;
  const [accFill, accText] = PALETTE[ACCENT[kind] || 'pink'];
  ACC = accFill;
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
  const gid = 'cp-pay-' + kind;
  const pressed = scene.cursors.some((c) => c.press && t >= c.press && t < c.press + 110);
  return (
    <svg ref={svg} className="cp" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A scripted cursor showing: ${kind}`} style={{ '--acc': accFill, '--acc-t': accText }}>
      {tg && (
        <g transform={pressed ? `translate(${tg.x + tg.w / 2} ${tg.y + tg.h / 2}) scale(.96) translate(${-tg.x - tg.w / 2} ${-tg.y - tg.h / 2})` : undefined}>
          <SiteButton {...tg} gid={gid} />
        </g>
      )}
      {scene.under(t)}
      {scene.cursors.map((c, i) => {
        const [x, y] = posAt(c, t);
        const press = Math.min(pressAt(t, c.press), pressAt(t, c.press2));
        const k = kindAt(c, t, scene, [x, y]);
        const ch = changeAt(c, t, scene, k), u = ch ? Math.min(1, ch.d / 200) : 1;
        const grow = 0.5 + 0.5 * (1 - Math.pow(1 - u, 3));
        // c.shrink: a text beam that arrives full size, shrinks as it clicks and stays that size (the user, 2026-12-07)
        const shr = c.shrink && k === 'text' && t >= c.shrink.at ? 1 - (1 - c.shrink.to) * (1 - Math.pow(1 - Math.min(1, (t - c.shrink.at) / 80), 2)) : 1;
        const sc = press * shr;
        return (
          <g key={i}>
            {c.carry && (() => {
              // dragging state (the user, 2026-12-07: "have a scroll state"): tinted, outlined in the accent, a touch bigger
              const on = t >= c.start && t <= c.start + c.dur, g = on ? 3 : 0;
              return <rect className="cp-card" x={x - 26 - g} y={y - 13 - g / 2} width={52 + g * 2} height={26 + g} rx="8" fill={on ? ACC : 'currentColor'} fillOpacity={on ? 0.16 : 0.07} stroke={on ? ACC : 'currentColor'} strokeOpacity={on ? 1 : 0.3} strokeWidth="1.5" />;
            })()}
            <g transform={`translate(${x} ${y}) rotate(${turnAt(c, t).toFixed(2)}) scale(${sc.toFixed(3)})${c.depth ? tilt(press) : ''}`} style={c.depth || c.shadow ? { filter: shade(press) } : undefined} opacity={(c.hideFrom && t >= c.hideFrom) || (c.hideWhen && t >= c.hideWhen[0] && t < c.hideWhen[1]) ? 0 : c.ghost ? 0.4 : 1}>
              {ch && ch.d < 100 && <Glyph k={ch.prev} scale={SIZE(ch.prev) * (1 - 0.4 * (ch.d / 100))} opacity={1 - ch.d / 100} />}
              <Glyph k={k} scale={SIZE(k) * (ch ? grow : 1)} opacity={ch ? Math.min(1, u * 1.6) : 1} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
