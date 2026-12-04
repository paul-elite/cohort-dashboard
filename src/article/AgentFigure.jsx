import React, { useEffect, useRef, useState } from 'react';

/* The AI Literacy topic's figure, rebuilt to move the way the user sequenced it in Figma (AI for Designers cohort
   page → "Frame 139", node 52:314; the user, 2026-12-04: "see how this animates, not the styling, let the one on the
   landing page act like this too"). A 5.65s loop, with the frame's own keyframes and easings:
     - the four layers of the Design Agent stack start shut as one block (its side walls showing), part a little and
       settle back, then spring open into the exploded view, bob twice, and spring shut again;
     - the words behind (model, harness, SDK, context …) each rise into place letter by letter, hold, and leave
       upwards, each on its own slightly offset timing.
   The layers are the frame's own artwork (public/article/agent/layer-1…4.png); the words and the dot pattern are
   drawn live. Laid out in the frame's units (1970 × 1820) and scaled to fit. Pauses off screen; with reduced
   motion it rests in the open view with the words showing. */

const W = 1970, H = 1820, T = 5650;
const bez = (x1, y1, x2, y2) => {
  const f = (a, b, s) => 3 * a * s * (1 - s) * (1 - s) + 3 * b * s * s * (1 - s) + s * s * s;
  return (x) => { let lo = 0, hi = 1, s = x; for (let i = 0; i < 22; i++) { s = (lo + hi) / 2; if (f(x1, x2, s) < x) lo = s; else hi = s; } return f(y1, y2, s); };
};
const lin = (u) => u;
const inOut = bez(0.42, 0, 0.58, 1), outE = bez(0, 0, 0.58, 1), inE = bez(0.42, 0, 1, 1);
const spring = (a, b, c) => (t) => 1 - Math.exp(-t * a) * (Math.cos(t * b) + c * Math.sin(t * b));
function track(times, values, eases, t) {
  for (let i = 1; i < times.length; i++) {
    if (t <= times[i]) {
      const u = (t - times[i - 1]) / (times[i] - times[i - 1] || 1);
      return values[i - 1] + (values[i] - values[i - 1]) * eases[i - 1](Math.max(0, Math.min(1, u)));
    }
  }
  return values[values.length - 1];
}

// the stack, bottom to top: where each layer sits in the frame, and its keyframes (offsets from there)
const LT = [0, 0.0442, 0.1239, 0.1381, 0.1982, 0.2035, 0.3982, 0.531, 0.6637, 0.7965, 0.9381, 1];
const LAYERS = [
  { src: 'layer-1.png', x: 540, y: 1076, w: 896, h: 678, v: [-359, -359, -331, -331, -359, -359, 0, 32, 0, 32, -359, -359], o: 1.14, s: spring(7.8955, 4.6849, 1.6853) },
  { src: 'layer-2.png', x: 540, y: 765, w: 897, h: 552, v: [-79, -79, -69, -69, -79, -79, 0, 20, 0, 20, -79, -79], o: 1.2, s: spring(7.7551, 5.8163, 1.3333) },
  { src: 'layer-3.png', x: 540, y: 454, w: 895, h: 637, v: [115, 115, 105, 105, 115, 115, 0, -20, 0, -20, 115, 115], o: 1.24, s: spring(7.6822, 6.5695, 1.1694) },
  { src: 'layer-4.png', x: 536, y: 178, w: 896, h: 552, v: [360, 360, 332, 332, 360, 360, 0, -32, 0, -32, 360, 360], o: 1.32, s: spring(7.591, 7.7443, 0.9802) },
].map((l) => ({ ...l, e: [lin, bez(0.37, 0, 0.63, 1), lin, bez(0.45, 0, 0.55, 1), lin, bez(0.3, l.o, 0.45, 1), inOut, inOut, inOut, l.s, lin] }));

// the words: [text, x, y, width, in-start, in-end, out-start, out-end, letter duration, letter stagger] (ms for the last two)
const WX = -706, WY = 45;
const WORDS = [
  ['model', 713, -112, 915, 0.1912, 0.2973, 0.754, 0.8248, 272.7, 81.8],
  ['harness', 1689, -112, 1094, 0.1876, 0.2938, 0.7681, 0.8389, 214.3, 64.3],
  ['framework', 391, 214, 1580, 0.1947, 0.3009, 0.777, 0.8478, 176.5, 52.9],
  ['SDK', 2032, 214, 637, 0.1912, 0.2973, 0.7646, 0.8354, 375, 112.5],
  ['MCP', 614, 520, 690, 0.1947, 0.3009, 0.7735, 0.8442, 375, 112.5],
  ['context', 1651, 520, 1107, 0.1876, 0.2938, 0.7628, 0.8336, 214.3, 64.3],
  ['intelligence', 510, 816, 1718, 0.1947, 0.3009, 0.7558, 0.8265, 130.4, 39.1],
  ['super', 2270, 816, 806, 0.1965, 0.3027, 0.7664, 0.8372, 272.7, 81.8],
  ['token', 705, 1110, 835, 0.1858, 0.292, 0.7575, 0.8283, 272.7, 81.8],
  ['information', 1713, 1131, 1731, 0.1858, 0.292, 0.7575, 0.8283, 150, 45],
  ['training', 0, 1403, 1117, 0.1858, 0.292, 0.7664, 0.8372, 193.5, 58.1],
  ['skill', 1155, 1403, 570, 0.1858, 0.292, 0.7522, 0.823, 272.7, 81.8],
  ['prompt', 1785, 1403, 1101, 0.1912, 0.2973, 0.7735, 0.8442, 240, 72],
];
const wordIn = bez(0.3, 0.7, 0.4, 1), wordOut = bez(0.7, 0, 0.84, 0);
const CLOSED = { t: [0, 0.0442, 0.0531, 0.9274, 0.9381, 1], v: [1, 1, 0, 0, 1, 1], e: [lin, outE, lin, inE, lin] };

// dark mode (the user, 2026-12-04): the stack's shadow in black, darker than the ground it falls on, instead of the
// artwork's see-through brown that showed lighter than the dark page (layer-1-dark.png: the same file, shadow recoloured)
const isDark = () => document.documentElement.dataset.tone === 'neutral';

export default function AgentFigure() {
  const box = useRef(null);
  const [dark, setDark] = useState(isDark);
  useEffect(() => {
    const mo = new MutationObserver(() => setDark(isDark()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tone'] });
    return () => mo.disconnect();
  }, []);
  useEffect(() => {
    const root = box.current;
    const stage = root.querySelector('.ag-stage');
    const fit = () => stage.style.setProperty('--s', root.clientWidth / W);
    const ro = new ResizeObserver(fit); ro.observe(root); fit();
    const layers = [...root.querySelectorAll('.ag-layer')];
    const closed = root.querySelector('.ag-closed');
    const words = [...root.querySelectorAll('.ag-word')].map((el, i) => ({ el, d: WORDS[i], letters: [...el.querySelectorAll('i')] }));
    const paint = (t) => {
      layers.forEach((el, i) => { const l = LAYERS[i]; el.style.transform = `translateY(${track(LT, l.v, l.e, t).toFixed(1)}px)`; });
      closed.style.opacity = track(CLOSED.t, CLOSED.v, CLOSED.e, t).toFixed(3);
      for (const w of words) {
        const [, , , , a, b, c, d, dur, step] = w.d;
        w.el.style.transform = `translateY(${track([0, a, b, c, d, 1], [488, 488, 0, 0, -488, -488], [lin, wordIn, lin, wordOut, lin], t).toFixed(1)}px)`;
        const ms = t * T - a * T;
        w.letters.forEach((li, k) => {
          const u = Math.max(0, Math.min(1, (ms - k * step) / dur));
          li.style.transform = u >= 1 ? '' : `translateY(${(90 * (1 - wordIn(u))).toFixed(1)}px)`;
        });
      }
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { paint(0.45); return () => ro.disconnect(); }
    let raf = 0, start = 0, visible = false;
    const loop = (now) => { if (!start) start = now; paint(((now - start) % T) / T); raf = visible ? requestAnimationFrame(loop) : 0; };
    paint(0);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }, { threshold: 0.05 });
    io.observe(root);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="ag" ref={box} role="img" aria-label="A design agent drawn as four stacked layers, from compute at the bottom to the agent on top, opening and closing, with the words model, harness, framework, SDK, MCP, context, intelligence, token, information, training, skill and prompt rising behind it.">
      <div className="ag-stage" aria-hidden="true">
        <div className="ag-words">
          {WORDS.map(([text, x, y, w]) => (
            <span key={text} className="ag-facade" style={{ left: WX + x, top: WY + y, width: w }}>
              <span className="ag-word">{[...text].map((ch, k) => <i key={k}>{ch}</i>)}</span>
            </span>
          ))}
        </div>
        {LAYERS.map((l) => <img key={l.src} className="ag-layer" src={`/article/agent/${dark && l.src === 'layer-1.png' ? 'layer-1-dark.png' : l.src}`} alt="" width={l.w} height={l.h} style={{ left: l.x, top: l.y, width: l.w, height: l.h }} decoding="async" />)}
        <svg className="ag-closed" width={1952} height={1820} viewBox="0 0 1952 1820">
          <path d="M533.6 800.102L978.5 1055.5L982.5 1264.2L537.6 1012.1L533.6 800.102Z" fill="#E5E5E5" stroke="#B3AA95" strokeLinejoin="round" />
          <path d="M992 1055.5L1432.9 802.699L1436.9 1007.3L996 1264.2L992 1055.5Z" fill="#C8C5C5" stroke="#B3AA95" strokeLinejoin="round" />
          <path d="M978.5 1055.5C982.967 1058.23 987.467 1058.23 992 1055.5L996 1264.2C991.467 1267.33 986.967 1267.33 982.5 1264.2L978.5 1055.5Z" fill="#D6D3D3" stroke="#B3AA95" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
