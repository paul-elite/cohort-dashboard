import React, { useEffect, useRef } from 'react';

/* The "Design Better with AI" figure, live (the user, 2026-12-05: "lets try to animate the typography div … but lets
   animate the two elements there first of all"). Rebuilt from the Figma frame (AI for Designers cohort page, "Frame 197",
   node 220:9773) in its own units, 1952 × 1820, as one SVG over the article's still image, whose lower part (the two
   toolbars) shows through unchanged:
     - "August" in Hedvig Letters Serif on the frame's guides (cap line, x-height, baseline), white with a beige outline,
       blue inside the x-height band;
     - the x-height marker: the striped green bar rises from the baseline to the x-height line, its stripes drifting,
       and its label slides in, counting up to 14px;
     - the kerning marker: its two brackets draw in from top and bottom, the yellow box opens between u and g, and the
       letters after it close up as the value counts to -0.4px;
     - both hold, then let go, and it goes round again.
   Pauses off screen; with reduced motion it rests as drawn. Next (the user): "August" in full, scrolling past more
   typographic details. */

const W = 1952, H = 1820;
const CAP = 216, XH = 416, BASE = 978, FOOT = 1260;   // the frame's guides
const FS = 1083.09;                                    // the word's size
const T = 6400;                                        // one loop, ms

const clamp = (v) => Math.max(0, Math.min(1, v));
const out3 = (u) => 1 - (1 - u) ** 3;
const inOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
// 0 → 1 between a and b (ms), eased
const seg = (t, a, b, e = inOut) => e(clamp((t - a) / (b - a)));
// in over [a, b], out over [c, d]
const wave = (t, a, b, c, d, e = out3) => (t < c ? seg(t, a, b, e) : 1 - seg(t, c, d, inOut));

export default function TypeFigure() {
  const ref = useRef(null);
  useEffect(() => {
    const svg = ref.current;
    const q = (s) => svg.querySelector(s);
    const bar = q('[data-x="bar"]'), xLabel = q('[data-x="label"]'), xNum = q('[data-x="num"]'), stripes = q('#tf-stripes');
    const kBox = q('[data-k="box"]'), kTop = q('[data-k="top"]'), kBot = q('[data-k="bottom"]'), kLabel = q('[data-k="label"]'), kNum = q('[data-k="num"]');
    const tails = [...svg.querySelectorAll('[data-tail]')];

    const paint = (t, drift) => {
      // x-height: rises 300–1000, label 800–1300, out 4900–5600
      const rise = wave(t, 300, 1000, 4900, 5500);
      bar.setAttribute('transform', `translate(0 ${BASE}) scale(1 ${rise.toFixed(4)}) translate(0 ${-BASE})`);
      const xl = wave(t, 800, 1300, 4700, 5200);
      xLabel.setAttribute('opacity', xl.toFixed(3));
      xLabel.setAttribute('transform', `translate(${(-24 * (1 - xl)).toFixed(1)} 0)`);
      xNum.textContent = `${Math.round(14 * seg(t, 850, 1500, out3))}px`;
      stripes.setAttribute('patternTransform', `rotate(-30) translate(${(drift % 31.3).toFixed(2)} 0)`);
      // kerning: brackets 1400–2000, box 1800–2500, letters close 1900–2600, out 4600–5500
      const br = wave(t, 1400, 2000, 4800, 5400);
      kTop.setAttribute('transform', `translate(0 212) scale(1 ${br.toFixed(4)}) translate(0 -212)`);
      kBot.setAttribute('transform', `translate(0 1168) scale(1 ${br.toFixed(4)}) translate(0 -1168)`);
      const box = wave(t, 1800, 2500, 4600, 5200);
      kBox.setAttribute('transform', `translate(1556 0) scale(${box.toFixed(4)} 1) translate(-1556 0)`);
      const close = wave(t, 1900, 2700, 4600, 5300, inOut);
      for (const s of tails) s.setAttribute('dx', (-26 * close).toFixed(2));
      const kl = wave(t, 2200, 2700, 4500, 5000);
      kLabel.setAttribute('opacity', kl.toFixed(3));
      kLabel.setAttribute('transform', `translate(0 ${(20 * (1 - kl)).toFixed(1)})`);
      kNum.textContent = `${(-0.4 * seg(t, 2000, 2700)).toFixed(1).replace('-0.0', '0.0')}px`;
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { paint(3000, 0); return undefined; }
    let raf = 0, last = 0, clock = 0, visible = false;
    const loop = (now) => {
      clock += last ? Math.min(64, now - last) : 16; last = now;
      paint(clock % T, clock * 0.012);
      raf = visible ? requestAnimationFrame(loop) : 0;
      if (!raf) last = 0;
    };
    paint(0, 0);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }, { threshold: 0.05 });
    io.observe(svg);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  const word = (props) => (
    <text x="324" y={BASE} fontFamily="'Hedvig Letters Serif', Georgia, serif" fontSize={FS} letterSpacing={-0.04 * FS} {...props}>
      <tspan>Au</tspan><tspan data-tail="">gust</tspan>
    </text>
  );
  return (
    <svg ref={ref} className="tf" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="The word August on its type guides, with the x-height measured at 14px and the kerning between u and g tightened by 0.4px.">
      <defs>
        <clipPath id="tf-band"><rect x="0" y={XH + 1} width={W} height={BASE - XH - 1} /></clipPath>
        <clipPath id="tf-top"><rect x="0" y="0" width={W} height={FOOT} /></clipPath>
        <pattern id="tf-stripes" width="31.3" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="16.26" height="40" fill="#A7F1CB" /></pattern>
        <pattern id="tf-kdots" x="8" y="8" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="16" cy="16" r="5" fill="#E9C24A" fillOpacity="0.75" /></pattern>
      </defs>
      {/* the article's still image: its lower part (the toolbars) stays as it was */}
      <image href="/article/topic-6.webp" x="0" y="0" width={W} height={H} preserveAspectRatio="none" />
      <g clipPath="url(#tf-top)">
        <rect width={W} height={FOOT} fill="#FCF4E4" />
        {[CAP, XH, BASE, FOOT].map((y) => <line key={y} x1="0" x2={W} y1={y} y2={y} stroke="#CCCCCC" strokeWidth="2" strokeDasharray="32 32" />)}
        {/* the outline underneath, twice as wide, so the white letters on top hide every line where two letters
            overlap: only the word's outer edge shows (the user, 2026-12-05: "no stroke overlap on the August text") */}
        {word({ fill: 'none', stroke: '#C5B5A0', strokeWidth: 4, strokeLinejoin: 'round' })}
        {word({ fill: '#fff' })}
        <g clipPath="url(#tf-band)">{word({ fill: '#2A9EFD' })}</g>

        {/* x-height */}
        <g data-x="bar" style={{ mixBlendMode: 'multiply' }}>
          <rect x="164" y="414.3" width="204" height={BASE - 414.3} fill="#A7F1CB" fillOpacity="0.55" />
          <rect x="164" y="414.3" width="204" height={BASE - 414.3} fill="url(#tf-stripes)" />
        </g>
        <g data-x="label">
          <rect x="406" y="417.5" width="286.4" height="81.8" rx="12" fill="#6BDD9C" />
          <text x="426.5" y="470" fontFamily="'Hedvig Letters Serif', Georgia, serif" fontSize="38.35"><tspan fill="#000">x-height</tspan><tspan x="593" fill="#3E8E60" data-x="num">14px</tspan></text>
        </g>

        {/* kerning */}
        <g data-k="box" style={{ mixBlendMode: 'multiply' }}>
          <rect x="1556" y="416" width="208" height="560" fill="#FEED9A" />
          <rect x="1556" y="416" width="208" height="560" fill="url(#tf-kdots)" />
          <rect x="1554.5" y="414.5" width="211" height="563" fill="none" stroke="#FDC705" strokeWidth="3" />
        </g>
        <g data-k="top" fill="#FDC705"><rect x="1504" y="212" width="52" height="96" rx="10" /><rect x="1552" y="244" width="4" height="172" /></g>
        <g data-k="bottom" fill="#FDC705"><rect x="1764" y="976" width="4" height="172" /><rect x="1764" y="1084" width="52" height="84" rx="10" /></g>
      </g>
      <g data-k="label">
        <rect x="1441" y="1086.5" width="305.4" height="81.8" rx="12" fill="#FDC705" />
        <text x="1461.5" y="1139" fontFamily="'Hedvig Letters Serif', Georgia, serif" fontSize="38.35"><tspan fill="#000">kerning</tspan><tspan x="1618" fill="#976236" data-k="num">-0.4px</tspan></text>
      </g>
    </svg>
  );
}
