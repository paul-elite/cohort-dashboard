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
     - then (the user, 2026-12-05: "after kerning is done, scroll the august and lets start getting more terms, and making
       more shapes that match") the hand grabs the word and drags it left to show "gust", and draws three more
       markers in the same manner: the descender of the g, the tracking across u-s-t, the ascender of the t; each
       label writes itself in as the hand leaves, and each marker goes when the hand moves on. At the end the hand
       drags the word back and it goes round again. The letters' places and the t's and g's real heights are measured
       from the font once it has loaded.
   Pauses off screen; with reduced motion it rests on the first view, as drawn. */

const W = 1952, H = 1820;
const CAP = 216, XH = 416, BASE = 978, FOOT = 1260;   // the frame's guides
const FS = 1083.09;                                    // the word's size
const T = 21000;                                       // one loop, ms

const clamp = (v) => Math.max(0, Math.min(1, v));
const out3 = (u) => 1 - (1 - u) ** 3;
const inOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
// the word's drags feel physical (the user, 2026-12-05: "the scrolling should feel tactile and smooth, not linear"):
// a lightly damped spring that starts from rest, gathers speed, glides a little past its mark and settles back
const tact = (u) => 1 - Math.exp(-7 * u) * (Math.cos(9 * u) + (7 / 9) * Math.sin(9 * u));
// 0 → 1 between a and b (ms), eased
const seg = (t, a, b, e = inOut) => e(clamp((t - a) / (b - a)));

export default function TypeFigure() {
  const ref = useRef(null);
  useEffect(() => {
    const svg = ref.current;
    const q = (s) => svg.querySelector(s);
    const bar = q('[data-x="bar"]'), xCut = q('#tf-xbar path'), dCut = q('#tf-dbar path'), aCut = q('#tf-abar path'), xLabel = q('[data-x="label"]'), xClip = q('#tf-xclip path'), xNum = q('[data-x="num"]'), stripes = q('#tf-stripes');
    const kBox = q('[data-k="box"]'), kTop = q('[data-k="top"]'), kBot = q('[data-k="bottom"]'), kLabel = q('[data-k="label"]'), kNum = q('[data-k="num"]');
    const tails = [...svg.querySelectorAll('[data-tail]')], spreads = [...svg.querySelectorAll('[data-trl]')];

    const hand = q('[data-hand]'), squeeze = q('[data-press]'), grabHand = q('[data-grab]'), pointHand = q('[data-point]');
    const scroller = q('[data-scroll]');
    const dBar = q('[data-d="bar"]'), dLabel = q('[data-d="label"]'), dClip = q('#tf-dclip rect'), dNum = q('[data-d="num"]');
    const trPairs = [...svg.querySelectorAll('[data-tr="pair"]')], trLabel = q('[data-tr="label"]'), trClip = q('#tf-trclip rect');
    const dRect = q('#tf-drect rect'), aRect = q('#tf-arect rect'), aSelCut = q('#tf-asel path'), aSel = q('[data-a="sel"]'), kRect = q('#tf-krect rect');
    const pRects = [0, 1, 2].map((i) => q(`#tf-p${i} rect`));
    const blue = q('[data-blue]'), blueCut = q('#tf-blue rect'), trNum = q('[data-tr="num"]');
    const TRACK = 44;                                     // the most the hand opens each gap: +4% of the size
    const aBar = q('[data-a="bar"]'), aLabel = q('[data-a="label"]'), aClip = q('#tf-aclip rect'), aNum = q('[data-a="num"]');
    // the showcase's human hand runs it (the user, 2026-12-05: "let the hand from showcase control the animation")
    const REST = [1680, 760], X0 = [170, BASE - 6], X1 = [362, 420], K0 = [1790, 1126];   // x-height: corner to corner
    const travel = (p, q2, u) => {                       // a gently dipping curve, eased, as the showcase's cursors move
      const e = inOut(clamp(u)), d = Math.hypot(q2[0] - p[0], q2[1] - p[1]) * 0.16;
      const c = [(p[0] + q2[0]) / 2, (p[1] + q2[1]) / 2 + d];
      const m = 1 - e;
      return [m * m * p[0] + 2 * m * e * c[0] + e * e * q2[0], m * m * p[1] + 2 * m * e * c[1] + e * e * q2[1]];
    };
    const span = (t, a, b) => clamp((t - a) / (b - a));
    const pressAt = (t, a, b) => (t < a || t > b + 120 ? 0 : Math.min(1, (t - a) / 120, (b + 120 - t) / 120));
    // a block drawn on a diagonal (the user, 2026-12-05: "rectangular blocks like x-height, descender and more should be
    // drawn diagonally"): revealed behind a slanted edge, square to the drag, that follows the hand from one corner to
    // the opposite one. S and E are those corners, u how far along; the clip is the half-plane already passed.
    const diag = (pathEl, S, E, u) => {
      const dx = E[0] - S[0], dy = E[1] - S[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      const F = [S[0] + dx * u, S[1] + dy * u], B = 4000;
      const p = [[F[0] - uy * B, F[1] + ux * B], [F[0] + uy * B, F[1] - ux * B]];
      const q2 = [[p[1][0] - ux * B, p[1][1] - uy * B], [p[0][0] - ux * B, p[0][1] - uy * B]];
      pathEl.setAttribute('d', `M${p[0].map((v) => v.toFixed(1)).join(' ')}L${p[1].map((v) => v.toFixed(1)).join(' ')}L${q2[0].map((v) => v.toFixed(1)).join(' ')}L${q2[1].map((v) => v.toFixed(1)).join(' ')}Z`);
    };
    const KERN = 26;                                     // how far the letters after "Au" close up

    // where the letters are, measured from the font (word units, before the scroll, with the kerning closed)
    const G = { ready: false };
    const measure = () => {
      const ol = q('[data-outline]');
      for (const s2 of [...tails, ...spreads]) s2.setAttribute('dx', '0');
      const ext = [0, 1, 2, 3, 4, 5].map((i) => ol.getExtentOfChar(i));
      const c = document.createElement('canvas').getContext('2d');
      c.font = `${FS}px 'Hedvig Letters Serif'`;
      const tTop = BASE - c.measureText('t').actualBoundingBoxAscent;
      const gBot = BASE + c.measureText('g').actualBoundingBoxDescent;
      const x = (i) => ext[i].x - (i >= 2 ? KERN : 0), w = (i) => ext[i].width;
      G.g = [x(2), w(2)]; G.u = [x(3), w(3)]; G.s = [x(4), w(4)]; G.t = [x(5), w(5)];
      G.tTop = tTop; G.gBot = gBot;
      // the word travels the whole way across in two drags (the user, 2026-12-05: "the entire august should not just
      // scroll a little"): first until the g is whole at the left, then on until A, u and g have gone and "ust" fills
      // the frame
      G.S1 = Math.max(0, G.g[0] - 150);
      G.S2 = Math.max(G.S1, G.u[0] - 150);
      G.dX = G.g[0] + G.g[1] * 0.18; G.dW = G.g[1] * 0.64; G.dH = Math.min(gBot, FOOT - 6) - BASE;
      G.pairs = [G.u[0], G.s[0], G.t[0]];               // the gaps g|u, u|s, s|t
      G.trX = G.u[0] - 90; G.trW = G.t[0] + 90 - G.trX;
      G.aX = G.t[0] + G.t[1] * 0.2; G.aW = G.t[1] * 0.5; G.aH = XH - tTop;
      // place the three new markers and their labels
      for (const r of [...dBar.querySelectorAll(':scope > rect'), dRect]) { r.setAttribute('x', G.dX); r.setAttribute('y', BASE); r.setAttribute('width', G.dW); r.setAttribute('height', G.dH); }
      dLabel.setAttribute('transform', `translate(${(G.dX + G.dW + 24).toFixed(1)} ${FOOT - 104})`);
      dClip.setAttribute('x', -6); dClip.setAttribute('y', -6);   // in the label's own units (it is moved into place)
      dNum.textContent = `${Math.round((gBot - BASE) * 14 / (BASE - XH))}px`;
      trPairs.forEach((el, i) => { for (const r of el.querySelectorAll('rect')) r.setAttribute('x', (G.pairs[i] - 30).toFixed(1)); });
      trLabel.setAttribute('transform', `translate(${G.trX.toFixed(1)} ${BASE + 104})`);
      trClip.setAttribute('x', -6); trClip.setAttribute('y', -6);
      for (const r of aBar.querySelectorAll('rect')) { r.setAttribute('x', G.aX); r.setAttribute('y', tTop); r.setAttribute('width', G.aW); r.setAttribute('height', G.aH); }
      aLabel.setAttribute('transform', `translate(${(G.aX - 330).toFixed(1)} ${(tTop - 8).toFixed(1)})`);
      aClip.setAttribute('x', -6); aClip.setAttribute('y', -6);
      aNum.textContent = `${Math.round((XH - tTop) * 14 / (BASE - XH))}px`;
      G.ready = true;
    };

    const paint = (t, drift) => {
      // the kerning closes when the hand pulls the handle in, and opens again only when the hand pulls it back out at
      // the end (the user, 2026-12-05: "when the kerning increases, it should be the hand that increases it")
      const reopen = seg(t, 19000, 19700);
      const gone = seg(t, 2900, 3500);                   // x-height goes once the hand is on the kerning
      const close = seg(t, 2920, 3700) * (1 - reopen);
      const kOut = seg(t, 4300, 4800);                   // kerning goes once the hand heads for the word
      const g = G.ready ? G : null;
      const S1 = g ? g.S1 : 0, S2 = g ? g.S2 : 0;
      // how far the word has travelled: two drags left, two drags back
      const s1 = seg(t, 4850, 6200, tact), s2 = seg(t, 8700, 9800, tact), b1 = seg(t, 16000, 16900, tact), b2 = seg(t, 17350, 18250, tact);
      const cur = (S1 * s1 + (S2 - S1) * s2) * (1 - 0.5 * b1 - 0.5 * b2);
      const P = (pt) => [pt[0] - cur, pt[1]];            // word units to frame units, as scrolled now
      const GR = [1700, 720], GB = [160, 720];           // where the hand takes hold of the word
      const dIn = seg(t, 7000, 7900), dOut = seg(t, 8700, 9200);
      const trIn = seg(t, 10600, 11500), trOut = seg(t, 12400, 12900);
      const aIn = seg(t, 12400, 13300), aOut = seg(t, 15200, 15700);
      const D0 = g ? P([g.dX + 6, BASE + 6]) : REST, D1 = g ? P([g.dX + g.dW - 6, BASE + g.dH - 6]) : REST;
      const TR0 = g ? P([g.trX, BASE + 38]) : REST, TR1 = g ? [TR0[0] + g.trW, TR0[1]] : REST;
      const aOff = g ? 3 * TRACK * trIn * (1 - reopen) : 0;   // the t has moved over by three opened gaps
      const A0 = g ? P([g.aX + aOff + 6, XH - 6]) : REST, A1 = g ? P([g.aX + aOff + g.aW - 6, g.tTop + 6]) : REST;
      const AWAY2 = [900, 1150];
      const KH = [K0[0] - KERN, K0[1]];                  // the kerning handle, pulled in

      let at;
      if (t < 300) at = REST;
      else if (t < 1000) at = travel(REST, X0, span(t, 300, 1000));
      else if (t < 1900) { const u = seg(t, 1120, 1900); at = [X0[0] + (X1[0] - X0[0]) * u, X0[1] + (X1[1] - X0[1]) * u]; }
      else if (t < 2800) at = travel(X1, K0, span(t, 2000, 2800));
      else if (t < 3800) at = [K0[0] - KERN * close, K0[1]];
      else if (t < 4750) at = travel(KH, GR, span(t, 3900, 4750));
      else if (t < 6300) at = [GR[0] - S1 * s1, GR[1]];
      else if (t < 7000) at = travel([GR[0] - S1, GR[1]], D0, span(t, 6300, 7000));
      else if (t < 7950) at = [D0[0] + (D1[0] - D0[0]) * dIn, D0[1] + (D1[1] - D0[1]) * dIn];
      else if (t < 8650) at = travel(D1, GR, span(t, 7950, 8600));
      else if (t < 9850) at = [GR[0] - (S2 - S1) * s2, GR[1]];
      else if (t < 10600) at = travel([GR[0] - (S2 - S1), GR[1]], TR0, span(t, 9900, 10600));
      else if (t < 11550) at = [TR0[0] + (TR1[0] - TR0[0]) * trIn, TR0[1]];
      else if (t < 12400) at = travel(TR1, A0, span(t, 11600, 12400));
      else if (t < 13350) at = [A0[0] + (A1[0] - A0[0]) * aIn, A0[1] + (A1[1] - A0[1]) * aIn];
      else if (t < 15200) at = travel(A1, AWAY2, span(t, 13400, 14300));
      else if (t < 16000) at = travel(AWAY2, GB, span(t, 15200, 15900));
      else if (t < 16950) at = [GB[0] + (S2 / 2) * b1, GB[1]];
      else if (t < 17350) at = travel([GB[0] + S2 / 2, GB[1]], GB, span(t, 16950, 17300));
      else if (t < 18300) at = [GB[0] + (S2 / 2) * b2, GB[1]];
      else if (t < 19000) at = travel([GB[0] + S2 / 2, GB[1]], KH, span(t, 18300, 18950));
      else if (t < 19800) at = [KH[0] + KERN * reopen, KH[1]];
      else at = travel(K0, REST, span(t, 19800, 20800));
      // the closed hand while it holds something, the pointing finger to aim
      const holds = [[1000, 1900], [2800, 3700], [4750, 6200], [7000, 7900], [8650, 9800], [10600, 11500], [12400, 13300], [16000, 16900], [17350, 18250], [19000, 19700]];
      const grabbing = holds.some(([a2, b2_]) => t >= a2 && t < b2_ + 100);
      const p = Math.max(...holds.map(([a2, b2_]) => pressAt(t, a2, b2_)));
      grabHand.style.display = grabbing ? '' : 'none';
      pointHand.style.display = grabbing ? 'none' : '';
      hand.setAttribute('transform', `translate(${(at[0] - 27.5).toFixed(1)} ${(at[1] - 6.9).toFixed(1)})`);
      squeeze.setAttribute('transform', `translate(26.4 13.2) scale(${(1 - 0.14 * p).toFixed(3)}) translate(-26.4 -13.2)`);

      // the word and everything drawn on it scroll together
      scroller.setAttribute('transform', `translate(${(-cur).toFixed(1)} 0)`);
      const S = cur, sc = 1;
      // x-height: the bar follows the hand up; its label draws in behind the hand as it crosses the diagonal
      diag(xCut, [164, BASE], [368, 414.3], seg(t, 1120, 1900));
      bar.setAttribute('opacity', (1 - gone).toFixed(3));
      // the label's reveal edge is a slanted line through the hand, square to its diagonal path (the user,
      // 2026-12-05: the x-height label should draw "with the handle going across the diagonal")
      const front = (y) => (t < 2000 ? 300 : t < 2800 ? at[0] - 0.46 * (y - at[1]) : 2000);
      xClip.setAttribute('d', `M300 400 L${front(400).toFixed(1)} 400 L${front(510).toFixed(1)} 510 L300 510 Z`);
      const drawn = clamp((front(458) - 406) / 287);
      xLabel.setAttribute('opacity', (1 - seg(t, 3100, 3500)).toFixed(3));
      xNum.textContent = `${Math.round(14 * drawn)}px`;
      stripes.setAttribute('patternTransform', `rotate(-30) translate(${(drift % 31.3).toFixed(2)} 0)`);
      // kerning: brackets and box come up while the hand travels; the hand pulls the handle and the letters close up
      const br = seg(t, 2100, 2600, out3) * (1 - kOut);
      const brBack = seg(t, 18600, 18950, out3) * (1 - seg(t, 19800, 20200));   // the handle, back for the hand to pull
      kTop.setAttribute('transform', `translate(0 212) scale(1 ${br.toFixed(4)}) translate(0 -212)`);
      kBot.setAttribute('transform', `translate(${(-KERN * close).toFixed(2)} 1168) scale(1 ${Math.max(br, brBack).toFixed(4)}) translate(0 -1168)`);
      const box = seg(t, 2400, 2900, out3) * (1 - kOut);
      kBox.setAttribute('transform', `translate(1556 0) scale(${box.toFixed(4)} 1) translate(-1556 0)`);
      kRect.setAttribute('width', (208 * box).toFixed(1));
      for (const s2 of tails) s2.setAttribute('dx', (-KERN * close).toFixed(2));
      const kl = seg(t, 3750, 4250, out3) * (1 - kOut);
      kLabel.setAttribute('opacity', kl.toFixed(3));
      kLabel.setAttribute('transform', `translate(0 ${(20 * (1 - kl)).toFixed(1)})`);
      kNum.textContent = `${(-0.4 * close).toFixed(1).replace('-0.0', '0.0')}px`;
      if (!g) return;
      // descender: dragged down from the baseline to the bottom of the g
      diag(dCut, [g.dX, BASE], [g.dX + g.dW, BASE + g.dH], dIn);
      dBar.setAttribute('opacity', (1 - dOut).toFixed(3));
      dClip.setAttribute('width', (300 * seg(t, 7950, 8500)).toFixed(1));
      dLabel.setAttribute('opacity', (1 - dOut).toFixed(3));
      // tracking: drawn across u-s-t, its ticks landing at each letter's edge as the hand passes
      const handW = at[0] + S * sc;                      // the hand in word units
      // the hand pulls the tracking open as it drags across u-s-t: every gap widens by the same amount, and each gap's
      // box is that added space, growing in width and height with it (the user, 2026-12-05: "it should increase in width
      // and height according to the tracking"); the hand's last pull at the end of the loop closes it again
      const track = trIn * (1 - reopen), w = TRACK * track;
      for (const s2 of spreads) s2.setAttribute('dx', w.toFixed(2));
      const boxH = (BASE - XH) * track, boxY = (XH + BASE) / 2 - boxH / 2;
      trPairs.forEach((el, i) => {
        for (const r of el.querySelectorAll('rect')) {
          r.setAttribute('x', (g.pairs[i] + i * w).toFixed(1)); r.setAttribute('width', w.toFixed(1));
          r.setAttribute('y', boxY.toFixed(1)); r.setAttribute('height', boxH.toFixed(1));
        }
        const pr = pRects[i];
        pr.setAttribute('x', (g.pairs[i] + i * w).toFixed(1)); pr.setAttribute('width', w.toFixed(1));
        pr.setAttribute('y', boxY.toFixed(1)); pr.setAttribute('height', boxH.toFixed(1));
        el.setAttribute('opacity', (1 - trOut).toFixed(3));
      });
      trNum.textContent = `+${Math.round(4 * track)}%`;
      // the blue follows the hand across, then stays until the word is back at the start
      const bx = g.trX;
      const bw = t < 10600 ? 0 : t < 11550 ? Math.max(0, handW - bx) : g.t[0] + g.t[1] + 400 - bx;
      blueCut.setAttribute('x', bx.toFixed(1)); blueCut.setAttribute('width', bw.toFixed(1));
      blue.setAttribute('opacity', (1 - seg(t, 18300, 18800)).toFixed(3));
      trClip.setAttribute('width', (320 * seg(t, 11600, 12100)).toFixed(1));
      trLabel.setAttribute('opacity', (1 - trOut).toFixed(3));
      // ascender: dragged up from the x-height to the top of the t
      diag(aCut, [g.aX, XH], [g.aX + g.aW, g.tTop], aIn);
      aBar.setAttribute('opacity', (1 - aOut).toFixed(3));
      aBar.setAttribute('transform', `translate(${aOff.toFixed(1)} 0)`);
      aRect.setAttribute('x', (g.aX + aOff).toFixed(1)); aRect.setAttribute('y', g.tTop.toFixed(1));
      aRect.setAttribute('width', g.aW.toFixed(1)); aRect.setAttribute('height', (XH - g.tTop).toFixed(1));
      diag(aSelCut, [g.aX + aOff, XH], [g.aX + aOff + g.aW, g.tTop], aIn);
      aSel.setAttribute('opacity', (1 - aOut).toFixed(3));
      aLabel.setAttribute('transform', `translate(${(g.aX - 330 + aOff).toFixed(1)} ${(g.tTop - 8).toFixed(1)})`);
      aClip.setAttribute('width', (320 * seg(t, 13400, 13900)).toFixed(1));
      aLabel.setAttribute('opacity', (1 - aOut).toFixed(3));
    };

    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(measure));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { paint(4200, 0); hand.style.display = 'none'; return undefined; }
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
      <tspan>Au</tspan><tspan data-tail="">g</tspan><tspan data-trl="">u</tspan><tspan data-trl="">s</tspan><tspan data-trl="">t</tspan>
    </text>
  );
  return (
    <svg ref={ref} className="tf" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A hand marks up the word August: the x-height at 14px, the kerning between u and g tightened by 0.4px, then it scrolls the word along and marks the descender of the g, the tracking across u-s-t and the ascender of the t.">
      <defs>
        <clipPath id="tf-blue"><rect x="0" y="0" width="0" height="2000" /></clipPath>
        <clipPath id="tf-band"><rect x="-4000" y={XH + 1} width="12000" height={BASE - XH - 1} /></clipPath>
        <clipPath id="tf-dclip"><rect width="0" height="96" /></clipPath>
        <clipPath id="tf-trclip"><rect width="0" height="96" /></clipPath>
        <clipPath id="tf-aclip"><rect width="0" height="96" /></clipPath>
        <pattern id="tf-hstripes" width="40" height="28" patternUnits="userSpaceOnUse"><rect width="40" height="13" fill="#C9A2F5" /></pattern>
        <pattern id="tf-vstripes" width="28" height="40" patternUnits="userSpaceOnUse"><rect width="13" height="40" fill="#F9A98F" /></pattern>
        <pattern id="tf-trdots" width="24" height="30" patternUnits="userSpaceOnUse"><circle cx="12" cy="15" r="4" fill="#F08BD3" /></pattern>
        <clipPath id="tf-xbar"><path d="M0 0Z" /></clipPath>
        <clipPath id="tf-xrect"><rect x="164" y="414.3" width="204" height={BASE - 414.3} /></clipPath>
        <clipPath id="tf-drect"><rect width="0" height="0" /></clipPath>
        <clipPath id="tf-arect"><rect width="0" height="0" /></clipPath>
        <clipPath id="tf-asel"><path d="M0 0Z" /></clipPath>
        <clipPath id="tf-krect"><rect x="1556" y="416" width="0" height="560" /></clipPath>
        <clipPath id="tf-p0"><rect width="0" height="0" /></clipPath>
        <clipPath id="tf-p1"><rect width="0" height="0" /></clipPath>
        <clipPath id="tf-p2"><rect width="0" height="0" /></clipPath>
        <clipPath id="tf-dbar"><path d="M0 0Z" /></clipPath>
        <clipPath id="tf-abar"><path d="M0 0Z" /></clipPath>
        <clipPath id="tf-xclip"><path d="M0 0Z" /></clipPath>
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
        <g data-scroll="">
        {word({ fill: 'none', stroke: '#C5B5A0', strokeWidth: 4, strokeLinejoin: 'round', 'data-outline': '' })}
        {word({ fill: '#fff' })}
        {/* white by default; the blue fills the x-height band behind the hand as it draws the tracking (the user,
            2026-12-05: "by default the entire August is white, it's the drawing of the tracking that makes it blue") */}
        <g clipPath="url(#tf-band)" data-blue=""><g clipPath="url(#tf-blue)">{word({ fill: '#2A9EFD' })}</g></g>

        {/* descender (placed once the font is measured) */}
        <g data-d="bar" clipPath="url(#tf-dbar)" style={{ mixBlendMode: 'multiply' }}>
          <rect fill="#E1C2FC" fillOpacity="0.6" /><rect fill="url(#tf-hstripes)" />
          {/* the part of the letters under it, selected in the marker's colour */}
          <g clipPath="url(#tf-drect)">{word({ fill: '#9B6BE0' })}</g>
        </g>
        <g data-d="label" clipPath="url(#tf-dclip)" opacity="0">
          <rect width="300" height="81.8" rx="12" fill="#D9B8FB" />
          <text x="20.5" y="52.5" fontFamily="'Hedvig Letters Serif', Georgia, serif" fontSize="38.35"><tspan fill="#000">descender</tspan><tspan x="208" fill="#7D3FB0" data-d="num">7px</tspan></text>
        </g>
        {/* tracking */}
        {/* tracking, shown like kerning: a box in each gap between letters, dropping in as the hand passes it (the
            user, 2026-12-05: "tracking should show up like kerning in between the individual pairs") */}
        {[0, 1, 2].map((i) => (
          <g key={i} data-tr="pair" style={{ mixBlendMode: 'multiply' }}>
            <rect y={XH} width="60" height={BASE - XH} fill="#FBCBFE" />
            <rect y={XH} width="60" height={BASE - XH} fill="url(#tf-trdots)" />
            <rect y={XH} width="60" height={BASE - XH} fill="none" stroke="#E85AA8" strokeWidth="3" />
            <g clipPath={`url(#tf-p${i})`}>{word({ fill: '#E05AAE' })}</g>
          </g>
        ))}
        <g data-tr="label" clipPath="url(#tf-trclip)" opacity="0">
          <rect width="300" height="81.8" rx="12" fill="#F7B3E6" />
          <text x="20.5" y="52.5" fontFamily="'Hedvig Letters Serif', Georgia, serif" fontSize="38.35"><tspan fill="#000">tracking</tspan><tspan x="190" fill="#93245D" data-tr="num">+0%</tspan></text>
        </g>
        {/* ascender */}
        <g data-a="bar" clipPath="url(#tf-abar)" style={{ mixBlendMode: 'multiply' }}>
          <rect fill="#FEC2B5" fillOpacity="0.6" /><rect fill="url(#tf-vstripes)" />
        </g>
        <g data-a="sel" clipPath="url(#tf-asel)" style={{ mixBlendMode: 'multiply' }}><g clipPath="url(#tf-arect)">{word({ fill: '#EE7B4F' })}</g></g>
        <g data-a="label" clipPath="url(#tf-aclip)" opacity="0">
          <rect width="300" height="81.8" rx="12" fill="#FDB79F" />
          <text x="20.5" y="52.5" fontFamily="'Hedvig Letters Serif', Georgia, serif" fontSize="38.35"><tspan fill="#000">ascender</tspan><tspan x="196" fill="#B4521D" data-a="num">5px</tspan></text>
        </g>
        </g>

        {/* x-height */}
        <g data-x="bar" clipPath="url(#tf-xbar)" style={{ mixBlendMode: 'multiply' }}>
          <rect x="164" y="414.3" width="204" height={BASE - 414.3} fill="#A7F1CB" fillOpacity="0.55" />
          <rect x="164" y="414.3" width="204" height={BASE - 414.3} fill="url(#tf-stripes)" />
          {/* the part of the letters under it, selected in the marker's colour */}
          <g clipPath="url(#tf-xrect)">{word({ fill: '#3FBF7F' })}</g>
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
        <g data-k="sel" clipPath="url(#tf-krect)" style={{ mixBlendMode: 'multiply' }}>{word({ fill: '#E8B400' })}</g>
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
