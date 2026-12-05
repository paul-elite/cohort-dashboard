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
const T = 7400;                                        // one loop, ms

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
    const bar = q('[data-x="bar"]'), xLabel = q('[data-x="label"]'), xClip = q('#tf-xclip rect'), xNum = q('[data-x="num"]'), stripes = q('#tf-stripes');
    const kBox = q('[data-k="box"]'), kTop = q('[data-k="top"]'), kBot = q('[data-k="bottom"]'), kLabel = q('[data-k="label"]'), kNum = q('[data-k="num"]');
    const tails = [...svg.querySelectorAll('[data-tail]')];

    const hand = q('[data-hand]'), squeeze = q('[data-press]'), grabHand = q('[data-grab]'), pointHand = q('[data-point]');
    // the showcase's human hand runs it (the user, 2026-12-05: "let the hand from showcase control the animation"):
    // it drags the x-height bar up from the baseline, then the kerning handle left, then wanders off while it all holds
    const REST = [1680, 760], X0 = [266, BASE - 6], X1 = [266, 418], K0 = [1790, 1126], AWAY = [1640, 640];
    const travel = (p, q2, u) => {                       // a gently dipping curve, eased, as the showcase's cursors move
      const e = inOut(clamp(u)), d = Math.hypot(q2[0] - p[0], q2[1] - p[1]) * 0.16;
      const c = [(p[0] + q2[0]) / 2, (p[1] + q2[1]) / 2 + d];
      const m = 1 - e;
      return [m * m * p[0] + 2 * m * e * c[0] + e * e * q2[0], m * m * p[1] + 2 * m * e * c[1] + e * e * q2[1]];
    };
    const span = (t, a, b) => clamp((t - a) / (b - a));
    const pressAt = (t, a, b) => (t < a || t > b + 120 ? 0 : Math.min(1, (t - a) / 120, (b + 120 - t) / 120));

    const paint = (t, drift) => {
      const back = seg(t, 5800, 6600);                   // everything lets go together
      // the hand's path and its two drags
      // once the hand is busy with the kerning, the x-height marker lets go: attention has moved on (the user,
      // 2026-12-05: "the first should go out like disappearing since attention is not there anymore")
      const gone = seg(t, 2900, 3500);
      const rise = seg(t, 1120, 1900) * (1 - back) * (1 - gone);
      const close = seg(t, 2920, 3700) * (1 - back);
      let at;
      if (t < 300) at = REST;
      else if (t < 1000) at = travel(REST, X0, span(t, 300, 1000));
      else if (t < 1900) at = [X0[0], BASE - 6 - (BASE - 6 - X1[1]) * seg(t, 1120, 1900)];
      else if (t < 2800) at = travel(X1, K0, span(t, 2000, 2800));
      else if (t < 3700) at = [K0[0] - 26 * close, K0[1]];
      else if (t < 4700) at = travel([K0[0] - 26, K0[1]], AWAY, span(t, 3900, 4700));
      else at = travel(AWAY, REST, span(t, 6200, 7100));
      const p = Math.max(pressAt(t, 1000, 1900), pressAt(t, 2800, 3700));
      // the pointing finger to aim, the closed hand while it holds and drags
      const grabbing = (t >= 1000 && t < 2000) || (t >= 2800 && t < 3800);
      grabHand.style.display = grabbing ? '' : 'none';
      pointHand.style.display = grabbing ? 'none' : '';
      hand.setAttribute('transform', `translate(${(at[0] - 27.5).toFixed(1)} ${(at[1] - 6.9).toFixed(1)})`);
      squeeze.setAttribute('transform', `translate(26.4 13.2) scale(${(1 - 0.14 * p).toFixed(3)}) translate(-26.4 -13.2)`);

      // x-height: the bar follows the hand up; its label comes in once it lets go
      bar.setAttribute('transform', `translate(0 ${BASE}) scale(1 ${rise.toFixed(4)}) translate(0 ${-BASE})`);
      const xl = (1 - back) * (1 - seg(t, 3100, 3500));
      // the label draws in behind the hand as it heads off across the diagonal to the kerning: wiped left to right
      // as the hand passes over it, its number counting with it
      const drawn = t < 2000 ? 0 : t < 2800 ? clamp((at[0] - 406) / 287) : 1;
      xClip.setAttribute('width', (287 * drawn).toFixed(1));
      xLabel.setAttribute('opacity', xl.toFixed(3));
      xNum.textContent = `${Math.round(14 * drawn)}px`;
      stripes.setAttribute('patternTransform', `rotate(-30) translate(${(drift % 31.3).toFixed(2)} 0)`);
      // kerning: the brackets and box come up while the hand travels; the hand pulls the handle and the letters close up
      const br = seg(t, 2100, 2600, out3) * (1 - back);
      kTop.setAttribute('transform', `translate(0 212) scale(1 ${br.toFixed(4)}) translate(0 -212)`);
      kBot.setAttribute('transform', `translate(${(-26 * close).toFixed(2)} 1168) scale(1 ${br.toFixed(4)}) translate(0 -1168)`);
      const box = seg(t, 2400, 2900, out3) * (1 - back);
      kBox.setAttribute('transform', `translate(1556 0) scale(${box.toFixed(4)} 1) translate(-1556 0)`);
      for (const s of tails) s.setAttribute('dx', (-26 * close).toFixed(2));
      const kl = seg(t, 3750, 4250, out3) * (1 - back);
      kLabel.setAttribute('opacity', kl.toFixed(3));
      kLabel.setAttribute('transform', `translate(0 ${(20 * (1 - kl)).toFixed(1)})`);
      kNum.textContent = `${(-0.4 * close).toFixed(1).replace('-0.0', '0.0')}px`;
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { paint(5000, 0); hand.style.display = 'none'; return undefined; }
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
        <clipPath id="tf-xclip"><rect x="406" y="410" width="0" height="96" /></clipPath>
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
        <g data-x="label" clipPath="url(#tf-xclip)">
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
      {/* the showcase's human hand, with its tag */}
      <g data-hand="" transform={`translate(${1680 - 27.5} ${760 - 6.9})`} style={{ filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.18))' }}>
        <g data-press="">
          {/* while it drags, the closed grabbing hand (Hugeicons hand-grab, filled white like the pointer), placed so
              its grip sits where the fingertip was */}
          <g data-grab="" transform="translate(-6.2 -15.1) scale(2.75)" style={{ display: 'none' }}>
            <path d="M7 12V6.75C7 5.78 7.78 5 8.75 5C9.5 5 10.1 5.4 10.4 6C10.6 4.9 11.3 4 12.25 4C13.1 4 13.8 4.6 13.95 5.4C14.3 5.1 14.9 5 15.75 5C16.72 5 17.5 5.78 17.5 6.75V8.75C17.5 7.78 18.28 7 19.25 7C20.22 7 21 7.78 21 8.75V12.8C21 16.78 17.78 20 13.8 20H10.06C6.16 20 3 16.84 3 12.94V12C3 10.9 3.9 10 5 10C6.1 10 7 10.9 7 12Z" fill="#fff" />
            <g fill="none" stroke="#2e2a23" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17.5 9.5V8.75C17.5 7.7835 18.2835 7 19.25 7C20.2165 7 21 7.7835 21 8.75V12.8C21 16.7765 17.7765 20 13.8 20H10.0588C6.16034 20 3 16.8397 3 12.9412V12C3 10.8954 3.89543 10 5 10C6.10457 10 7 10.8954 7 12V12.9412" />
              <path d="M17.5 9.5V6.75C17.5 5.7835 16.7165 5 15.75 5C14.7835 5 14 5.7835 14 6.75V8.5" />
              <path d="M14 8.5V5.75C14 4.7835 13.2165 4 12.25 4C11.2835 4 10.5 4.7835 10.5 5.75V8" />
              <path d="M10.5 8V6.75C10.5 5.7835 9.7165 5 8.75 5C7.7835 5 7 5.7835 7 6.75V12" />
            </g>
          </g>
          <g data-point="" transform="scale(2.75)">
            <path d="M11.4929 9V4C11.4929 3.17157 10.8213 2.5 9.99289 2.5C9.16446 2.5 8.49289 3.17157 8.49289 4V14L6.18518 11.8369C5.38668 11.238 4.24541 11.4616 3.73188 12.3174C3.40149 12.8681 3.41319 13.5587 3.76205 14.0979L6.32173 18.0095C7.39715 19.6529 7.93486 20.4746 8.74311 20.9492C9.83135 21.5 10.8133 21.5 12.7773 21.5H13.4925C16.3015 21.5 17.7059 21.5 18.7148 20.8259C19.1517 20.534 19.5267 20.1589 19.8186 19.7221C20.4926 18.7131 20.4925 17.3087 20.4924 14.4997L20.4923 13.6755C20.4923 13.0472 20.4923 12.733 20.4223 12.4754C20.2362 11.7908 19.7013 11.256 19.0167 11.07C18.7592 11 18.445 11 17.8166 11C17.6 10.5 16.8 10 15.6 10C15.2 9.4 14.4 9 13.4 9Z" fill="#fff" />
            <path d="M11.4929 9V11.4211M11.4929 9V4C11.4929 3.17157 10.8213 2.5 9.99289 2.5C9.16446 2.5 8.49289 3.17157 8.49289 4V14L6.18518 11.8369C5.38668 11.238 4.24541 11.4616 3.73188 12.3174C3.40149 12.8681 3.41319 13.5587 3.76205 14.0979L6.32173 18.0095C7.39715 19.6529 7.93486 20.4746 8.74311 20.9492C8.82434 20.9969 8.90722 21.0417 8.99161 21.0836C9.83135 21.5 10.8133 21.5 12.7773 21.5H13.4925C16.3015 21.5 17.7059 21.5 18.7148 20.8259C19.1517 20.534 19.5267 20.1589 19.8186 19.7221C20.4926 18.7131 20.4925 17.3087 20.4924 14.4997L20.4923 13.6755C20.4923 13.0472 20.4923 12.733 20.4223 12.4754C20.2362 11.7908 19.7013 11.256 19.0167 11.07C18.7592 11 18.445 11 17.8166 11M11.4929 9C12.4245 9 12.8904 9 13.2578 9.15218C13.7479 9.35512 14.1372 9.7444 14.3403 10.2344C14.4925 10.6019 14.4926 11.0677 14.4928 11.9993L14.4929 12.3546M17.4929 13L17.4928 12.7667C17.4927 12.053 17.4927 11.6962 17.4026 11.4063C17.2071 10.7776 16.7148 10.2854 16.0861 10.0901C15.7962 10 15.4394 10 14.7257 10" fill="none" stroke="#2e2a23" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
        <rect x="44" y="70" width="112" height="44" rx="22" fill="#00AC3A" />
        <text x="100" y="100" textAnchor="middle" fontFamily="'Hedvig Letters Sans', Inter, sans-serif" fontSize="29" fill="#fff">Human</text>
      </g>
    </svg>
  );
}
