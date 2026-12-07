import React, { useEffect, useRef } from 'react';

/* The "Design Better with AI" figure, live (the user, 2026-12-05: "lets try to animate the typography div … but lets
   animate the two elements there first of all"). Rebuilt from the Figma frame (AI for Designers cohort page, "Frame 197",
   node 220:9773) in its own units, 1952 × 1820, as one SVG over the article's still image, whose lower part (the two
   toolbars) shows through unchanged:
     - "August" in Hedvig Letters Serif on the frame's guides (cap line, x-height, baseline), white with a beige outline,
       blue inside the x-height band;
     - the x-height marker: the solid green bar rises from the baseline to the x-height line, its stripes drifting,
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
const T = 28000;                                       // one loop, ms

const clamp = (v) => Math.max(0, Math.min(1, v));
const out3 = (u) => 1 - (1 - u) ** 3;
const inOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
// the word's drags feel physical (the user, 2026-12-05: "the scrolling should feel tactile and smooth, not linear"):
// a lightly damped spring that starts from rest, gathers speed, glides a little past its mark and settles back
const tact = (u) => 1 - Math.exp(-7 * u) * (Math.cos(9 * u) + (7 / 9) * Math.sin(9 * u));
// 0 → 1 between a and b (ms), eased
const seg = (t, a, b, e = inOut) => e(clamp((t - a) / (b - a)));

// One letter drawn alone on a canvas, to find its parts: ink, enclosed counters (whatever a flood fill from the edge
// can't reach), and a map back to word units. penX is where the letter's pen sits in the word.
const GK = 0.5;
function glyphInfo(ch, penX, rgb = [40, 190, 176], hatch = null) {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  x.font = `${FS * GK}px 'Hedvig Letters Serif'`;
  const m = x.measureText(ch), pad = 24;
  const asc = Math.ceil(m.actualBoundingBoxAscent), desc = Math.ceil(m.actualBoundingBoxDescent);
  const ox = pad + m.actualBoundingBoxLeft, oy = pad + asc;
  c.width = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight + pad * 2); c.height = asc + desc + pad * 2;
  x.font = `${FS * GK}px 'Hedvig Letters Serif'`; x.fillStyle = '#000'; x.fillText(ch, ox, oy);
  const W2 = c.width, H2 = c.height, a = x.getImageData(0, 0, W2, H2).data;
  const ink = new Uint8Array(W2 * H2);
  for (let i = 0; i < W2 * H2; i++) ink[i] = a[i * 4 + 3] > 110 ? 1 : 0;
  const seen = new Uint8Array(W2 * H2), stack = [];
  for (let i = 0; i < W2; i++) { stack.push(i, (H2 - 1) * W2 + i); }
  for (let j = 0; j < H2; j++) { stack.push(j * W2, j * W2 + W2 - 1); }
  while (stack.length) { const i = stack.pop(); if (seen[i] || ink[i]) continue; seen[i] = 1; const px = i % W2, py = (i / W2) | 0;
    if (px > 0) stack.push(i - 1); if (px < W2 - 1) stack.push(i + 1); if (py > 0) stack.push(i - W2); if (py < H2 - 1) stack.push(i + W2); }
  // the counters: connected pockets the outside never reached
  const holes = [], lab = new Int32Array(W2 * H2).fill(-1);
  for (let i = 0; i < W2 * H2; i++) {
    if (ink[i] || seen[i] || lab[i] >= 0) continue;
    const h = { x0: 1e9, y0: 1e9, x1: -1, y1: -1, n: 0 }, k = holes.length, st = [i];
    while (st.length) { const j = st.pop(); if (ink[j] || seen[j] || lab[j] >= 0) continue; lab[j] = k; h.n++;
      const px = j % W2, py = (j / W2) | 0; h.x0 = Math.min(h.x0, px); h.x1 = Math.max(h.x1, px); h.y0 = Math.min(h.y0, py); h.y1 = Math.max(h.y1, py);
      if (px > 0) st.push(j - 1); if (px < W2 - 1) st.push(j + 1); if (py > 0) st.push(j - W2); if (py < H2 - 1) st.push(j + W2); }
    if (h.n > 40) holes.push(h);
  }
  const X = (px) => penX + (px - ox) / GK, Y = (py) => BASE + (py - oy) / GK;
  // the counters painted, for an overlay image
  const o = document.createElement('canvas'); o.width = W2; o.height = H2;
  const oc = o.getContext('2d'), od = oc.createImageData(W2, H2);
  // with `hatch`, a crosshatch of that colour over the fill (the g's counters: the bowl's own pattern, the user 2026-12-06)
  for (let i = 0; i < W2 * H2; i++) if (lab[i] >= 0 && holes[lab[i]]) { const px = i % W2, py = (i / W2) | 0, on = hatch && (px % 11 < 3 || py % 11 < 3), c2 = on ? hatch : rgb;
    od.data[i * 4] = c2[0]; od.data[i * 4 + 1] = c2[1]; od.data[i * 4 + 2] = c2[2]; od.data[i * 4 + 3] = 255; }
  oc.putImageData(od, 0, 0);
  return { ink, W2, H2, X, Y, holes, url: o.toDataURL(), box: [X(0), Y(0), W2 / GK, H2 / GK], ox, oy };
}

export default function TypeFigure() {
  const ref = useRef(null);
  useEffect(() => {
    const svg = ref.current;
    const q = (s) => svg.querySelector(s);
    const bar = q('[data-x="bar"]'), xCut = q('#tf-xbar path'), dCut = q('#tf-dbar path'), aCut = q('#tf-abar path'), xLabel = q('[data-x="label"]'), xClip = q('#tf-xclip path'), xNum = q('[data-x="num"]'), stripes = q('#tf-stripes'), lstripes = q('#tf-lstripes');
    const kBox = q('[data-k="box"]'), kTop = q('[data-k="top"]'), kBot = q('[data-k="bottom"]'), kLabel = q('[data-k="label"]'), kNum = q('[data-k="num"]');
    const tails = [...svg.querySelectorAll('[data-tail]')], spreads = [...svg.querySelectorAll('[data-trl]')];

    const hand = q('[data-hand]'), squeeze = q('[data-press]'), grabHand = q('[data-grab]'), pointHand = q('[data-point]');
    const scroller = q('[data-scroll]');
    const dBar = q('[data-d="bar"]'), dLabel = q('[data-d="label"]'), dClip = q('#tf-dclip rect'), dNum = q('[data-d="num"]');
    const trTop = q('[data-trh="top"]'), trBot = q('[data-trh="bottom"]');
    const trPairs = [...svg.querySelectorAll('[data-tr="pair"]')], trLabel = q('[data-tr="label"]'), trClip = q('#tf-trclip rect');
    const dRect = q('#tf-drect rect'), aRect = q('#tf-arect rect'), aSelCut = q('#tf-asel path'), aSel = q('[data-a="sel"]'), kRect = q('#tf-krect rect');
    const pRects = [0, 1, 2].map((i) => q(`#tf-p${i} rect`));
    const dBand = q('#tf-dband path'), aBand = q('#tf-aband rect');
    const dBandG = q('[data-band="d"]'), aBandG = q('[data-band="a"]');
    // the anatomy act (the user, 2026-12-05: "lets have more stuff like aperture, bowls, counters"): parts found on the
    // letters themselves
    const gShift = q('[data-gs]'), uShift = q('[data-us]'), cImgA = q('[data-cimg="A"]'), cImgG = q('[data-cimg="g"]'), gCut = q('#tf-gclip path');
    const bowlEl = q('[data-bowl]'), earEl = q('[data-ear]'), apEl = q('[data-ap]'), apexEl = q('[data-apex]');
    const apImg = q('[data-apimg]'), apCut = q('#tf-apclip path'), earImg = q('[data-earimg]'), earCut = q('#tf-earclip path');
    const labs = Object.fromEntries(['bowl', 'ear', 'ap', 'apex', 'counter'].map((k) => [k, { g: q(`[data-lab="${k}"]`), cut: q(`#tf-l-${k} rect`) }]));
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
      // the first drag stops with the s just cropped at the right edge (the user, 2026-12-05), not the t
      G.S1 = Math.max(0, G.s[0] + G.s[1] * 0.8 - W);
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
      // the anatomy: apex and counter of the A, bowl, counters and ear of the g, aperture of the u
      try {
        const gA = glyphInfo('A', ext[0].x), gG = glyphInfo('g', ext[2].x, [254, 226, 198], [248, 190, 130]), gU = glyphInfo('u', ext[3].x);
        // the descender box: the g's own ink below the baseline, edge to edge (the user, 2026-12-05: it should select
        // the whole lower part of the g), in the word's kerned units
        { let x0 = 1e9, x1 = -1, y1 = -1;
          for (let py = 0; py < gG.H2; py++) { if (gG.Y(py) < BASE + 8) continue;
            for (let px = 0; px < gG.W2; px++) if (gG.ink[py * gG.W2 + px]) { x0 = Math.min(x0, px); x1 = Math.max(x1, px); y1 = Math.max(y1, py); } }
          if (x1 > 0) {
            G.dX = gG.X(x0) - KERN - 10; G.dW = gG.X(x1) - gG.X(x0) + 20; G.dH = Math.min(gG.Y(y1) + 8, FOOT - 2) - BASE;
            for (const r of [...dBar.querySelectorAll(':scope > rect'), dRect]) { r.setAttribute('x', G.dX); r.setAttribute('y', BASE); r.setAttribute('width', G.dW); r.setAttribute('height', G.dH); }
            dLabel.setAttribute('transform', `translate(${(G.dX + G.dW + 24).toFixed(1)} ${FOOT - 104})`);
          } }
        // apex: the A's highest ink
        let ay = -1, axs = [];
        for (let py = 0; py < gA.H2 && ay < 0; py++) for (let px = 0; px < gA.W2; px++) if (gA.ink[py * gA.W2 + px]) { ay = py; axs.push(px); }
        G.apex = [gA.X(axs.reduce((p, v) => p + v, 0) / axs.length), gA.Y(ay)];
        const hA = gA.holes.sort((p, q2) => q2.n - p.n)[0];
        G.aCounter = hA ? [gA.X((hA.x0 + hA.x1) / 2), gA.Y((hA.y0 * 0.35 + hA.y1 * 0.65))] : G.apex;
        // the g: its upper counter is the bowl's inside; the bowl drawn round it, a stroke's width out
        const gh = gG.holes.sort((p, q2) => p.y0 - q2.y0);
        const up = gh[0];
        if (up) {
          G.bowl = [gG.X((up.x0 + up.x1) / 2), gG.Y((up.y0 + up.y1) / 2), (up.x1 - up.x0) / 2 / GK + 58, (up.y1 - up.y0) / 2 / GK + 52];
        }
        // ear: the g's rightmost ink near the x-height line
        let ex = -1, eyy = 0;
        for (let py = 0; py < gG.H2; py++) { const yy = gG.Y(py); if (yy < XH - 90 || yy > XH + 110) continue;
          for (let px = gG.W2 - 1; px > ex; px--) if (gG.ink[py * gG.W2 + px]) { ex = px; eyy = py; break; } }
        G.ear = [gG.X(ex) - 26, gG.Y(eyy)];
        // the ear filled whole (the user, 2026-12-06: "the ear selection should fill all the portion of the ear and not
        // just click a dot"): the g's ink beyond the bowl's outer right edge, above the bowl's middle, painted purple
        // with a diagonal stripe and drawn in diagonally like the other parts; the hand presses its middle
        if (up) {
          const W2 = gG.W2, H2 = gG.H2, yc = Math.round((up.y0 + up.y1) / 2);
          let xr = up.x1 + 1; while (xr < W2 - 1 && gG.ink[yc * W2 + xr]) xr++;          // the bowl's outer right edge
          const xc = Math.round((up.x0 + up.x1) / 2); let yt = up.y0 - 1; while (yt > 0 && gG.ink[yt * W2 + xc]) yt--;   // and top
          // the bowl's ring as an ellipse round the counter, as thick as its strokes; ink outside it, right of the
          // bowl's middle and above its centre, is the ear
          const cx = (up.x0 + up.x1) / 2, cy = (up.y0 + up.y1) / 2;
          const rx = (up.x1 - up.x0) / 2 + (xr - up.x1) * 1.15, ry = (up.y1 - up.y0) / 2 + (up.y0 - yt) * 1.15;
          const fill = new Uint8Array(W2 * H2); let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
          for (let py = 0; py < yc; py++) for (let px = Math.round(cx); px < W2; px++) {
            if (!gG.ink[py * W2 + px] || ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2 <= 1) continue;
            fill[py * W2 + px] = 1; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
          if (x1 > 0) {
            const o = document.createElement('canvas'); o.width = W2; o.height = H2;
            const oc = o.getContext('2d'), od = oc.createImageData(W2, H2);
            for (let i = 0; i < W2 * H2; i++) if (fill[i]) { const px = i % W2, py = (i / W2) | 0, on = ((px + py) % 12) < 5;
              const c2 = on ? [196, 150, 246] : [233, 214, 253]; od.data[i * 4] = c2[0]; od.data[i * 4 + 1] = c2[1]; od.data[i * 4 + 2] = c2[2]; od.data[i * 4 + 3] = 255; }
            oc.putImageData(od, 0, 0);
            earImg.setAttribute('href', o.toDataURL()); earImg.setAttribute('x', gG.X(0)); earImg.setAttribute('y', gG.Y(0));
            earImg.setAttribute('width', W2 / GK); earImg.setAttribute('height', H2 / GK);
            G.earBox = [gG.X(x0) - 4, gG.Y(y0) - 4, gG.X(x1 + 1) + 4, gG.Y(y1 + 1) + 4];
            G.ear = [(G.earBox[0] + G.earBox[2]) / 2, (G.earBox[1] + G.earBox[3]) / 2];
          }
        }
        // aperture: the gap between the u's arms just under the x-height line
        const rowY = Math.round(gU.oy - (BASE - (XH + 70)) * GK), runs = [];
        let inRun = false, st0 = 0;
        for (let px = 0; px < gU.W2; px++) { const v = gU.ink[rowY * gU.W2 + px]; if (v && !inRun) { inRun = true; st0 = px; } if (!v && inRun) { inRun = false; runs.push([st0, px]); } }
        if (runs.length >= 2) G.ap = [gU.X(runs[0][1]), gU.X(runs[runs.length - 1][0])];
        // the aperture's space: the open pocket between the arms, below the x-height line (flood from the middle of the
        // opening, never above the line), painted solid for the overlay that draws down into it (the user, 2026-12-05)
        if (runs.length >= 2) {
          const top = Math.max(0, Math.round(gU.oy - (BASE - XH) * GK)), W2 = gU.W2, H2 = gU.H2;
          const seed = rowY * W2 + Math.round((runs[0][1] + runs[runs.length - 1][0]) / 2);
          const fill = new Uint8Array(W2 * H2), st = [seed]; let y1 = rowY;
          while (st.length) { const j = st.pop(); if (fill[j] || gU.ink[j]) continue; const px = j % W2, py = (j / W2) | 0; if (py < top) continue;
            fill[j] = 1; y1 = Math.max(y1, py);
            if (px > 0) st.push(j - 1); if (px < W2 - 1) st.push(j + 1); if (py > top) st.push(j - W2); if (py < H2 - 1) st.push(j + W2); }
          const o = document.createElement('canvas'); o.width = W2; o.height = H2;
          const oc = o.getContext('2d'), od = oc.createImageData(W2, H2);
          // a pale blue block with darker diagonal stripes, like the other markers' patterns (the user, 2026-12-05)
          for (let i = 0; i < W2 * H2; i++) if (fill[i]) { const px = i % W2, py = (i / W2) | 0, on = ((px + py * 0.577) % 15.6) < 8;
            od.data[i * 4] = on ? 110 : 199; od.data[i * 4 + 1] = on ? 168 : 224; od.data[i * 4 + 2] = on ? 245 : 255; od.data[i * 4 + 3] = 255; }
          oc.putImageData(od, 0, 0);
          apImg.setAttribute('href', o.toDataURL()); apImg.setAttribute('x', gU.X(0)); apImg.setAttribute('y', gU.Y(0));
          apImg.setAttribute('width', W2 / GK); apImg.setAttribute('height', H2 / GK);
          G.apDepth = gU.Y(y1) - XH; G.apL = gU.X(runs[0][1]) - 4; G.apR = gU.X(runs[runs.length - 1][0]) + 4;
        }
        // the overlays: counters of the A and the g
        G.gBox = gG.box;
        for (const [el, gi] of [[cImgA, gA], [cImgG, gG]]) { el.setAttribute('href', gi.url); el.setAttribute('x', gi.box[0]); el.setAttribute('y', gi.box[1]); el.setAttribute('width', gi.box[2]); el.setAttribute('height', gi.box[3]); }
        // the bowl as a path from the top, clockwise: the hand rides this same path, so the line is drawn exactly under
        // it (the user, 2026-12-05: "the hand should track 1 to 1 with the circular drawing of the bowl")
        if (G.bowl) { const [bx, by, rx, ry] = G.bowl;
          bowlEl.setAttribute('d', `M${bx} ${by - ry}A${rx} ${ry} 0 1 1 ${bx} ${by + ry}A${rx} ${ry} 0 1 1 ${bx} ${by - ry}`);
          const circ = bowlEl.getTotalLength(); bowlEl.setAttribute('stroke-dasharray', `${circ} ${circ}`); G.bowlLen = circ; }
        earEl.setAttribute('cx', G.ear[0]); earEl.setAttribute('cy', G.ear[1]);
        if (G.ap) { const yA = XH - 46; apEl.setAttribute('d', `M${G.ap[0]} ${yA + 40}V${yA}H${G.ap[1]}V${yA + 40}`); G.apLen = 80 + (G.ap[1] - G.ap[0]); apEl.setAttribute('stroke-dasharray', `${G.apLen} ${G.apLen}`); }
        apexEl.setAttribute('transform', `translate(${G.apex[0]} ${G.apex[1]})`);
        const place = (k, x0, y0) => labs[k].g.setAttribute('transform', `translate(${x0.toFixed(1)} ${y0.toFixed(1)})`);
        if (G.bowl) place('bowl', G.bowl[0] - G.bowl[2] - 150, G.bowl[1] - 40);   // to the bowl's left, clear of the ear
        place('ear', G.ear[0] + 70, G.ear[1] - 150);
        if (G.ap) place('ap', G.ap[0] - 40, XH - 170);
        place('apex', G.apex[0] + 70, G.apex[1] - 10);
        place('counter', G.aCounter[0] + 120, G.aCounter[1] - 40);
        G.parts = true;
      } catch (e) { G.parts = false; }
      G.ready = true;
    };

    // the anatomy beats are slotted into the loop where the hand would otherwise move on: everything else waits
    const INS = [[7950, 2800], [13950, 1600], [18300, 2600]];
    const remap = (tn) => {
      let shift = 0;
      for (let k = 0; k < INS.length; k++) {
        const [at0, len] = INS[k], s0 = at0 + shift;
        if (tn < s0) return { t: tn - shift, ins: -1, local: 0 };
        if (tn < s0 + len) return { t: at0, ins: k, local: tn - s0 };
        shift += len;
      }
      return { t: tn - shift, ins: -1, local: 0 };
    };
    const I1 = 7950, I2 = 13950 + 2800, I3 = 18300 + 2800 + 1600;   // where each beat starts, in loop time

    const paint = (tn, drift) => {
      const { t, ins, local } = remap(tn);
      // the kerning closes when the hand pulls the handle in, and opens again only when the hand pulls it back out at
      // the end (the user, 2026-12-05: "when the kerning increases, it should be the hand that increases it")
      const reopen = seg(t, 19000, 19700);
      const gone = seg(t, 2450, 2850);                   // x-height goes as the hand clicks on the kerning
      const close = seg(t, 3050, 3700) * (1 - reopen);
      const kOut = seg(t, 4300, 4800);                   // kerning goes once the hand heads for the word
      const g = G.ready ? G : null;
      const S1 = g ? g.S1 : 0, S2 = g ? g.S2 : 0;
      // how far the word has travelled: two drags left, two drags back
      // each drag moves the word exactly as far as the hand moves, evenly eased over the whole drag, not flung by a spring
      // (the user, 2026-12-05: "not too sturdy, the distance scrolled should map with the distance travelled by the hand")
      const glide = (u) => 0.5 - 0.5 * Math.cos(Math.PI * u);
      const s1 = seg(t, 4850, 6200, glide), s2 = seg(t, 8700, 9800, glide), b1 = seg(t, 16000, 16900, glide), b2 = seg(t, 17350, 18250, glide);
      const cur = (S1 * s1 + (S2 - S1) * s2) * (1 - 0.5 * b1 - 0.5 * b2);
      const P = (pt) => [pt[0] - cur, pt[1]];            // word units to frame units, as scrolled now
      const GR = [1700, 720], GB = [160, 720];           // where the hand takes hold of the word
      const dIn = seg(t, 7000, 7900), dOut = seg(t, 8700, 9200);
      const trIn = seg(t, 10600, 11500), trOut = seg(t, 12400, 12900);
      const aIn = seg(t, 12400, 13300), aOut = seg(t, 15200, 15700);
      const D0 = g ? P([g.dX + 6, BASE + 6]) : REST, D1 = g ? P([g.dX + g.dW - 6, BASE + g.dH - 6]) : REST;
      // tracking is pulled by one gap's handle, the s|t gap as the control (the user, 2026-12-05): its right edge moves by
      // all three opened gaps, and the hand holds it
      const TR0 = g ? P([g.pairs[2] + 26, BASE + 150]) : REST, TR1 = g ? [TR0[0] + 3 * TRACK, TR0[1]] : REST;
      const aOff = g ? 3 * TRACK * trIn * (1 - reopen) : 0;   // the t has moved over by three opened gaps
      const A0 = g ? P([g.aX + aOff + 6, XH - 6]) : REST, A1 = g ? P([g.aX + aOff + g.aW - 6, g.tTop + 6]) : REST;
      const AWAY2 = [900, 1150];
      // where the anatomy beats hand the hand back to the rest of the loop
      const track0 = trIn * (1 - reopen), gsx0 = -KERN * close;
      const EARP = g && g.parts ? P([g.ear[0] + gsx0, g.ear[1]]) : D1;
      const APEND = g && g.parts && g.ap ? P([g.ap[1] + gsx0 + TRACK * track0, XH - 46]) : A1;
      const ACP = g && g.parts ? P(g.aCounter) : [GB[0] + S2 / 2, GB[1]];
      const KH = [K0[0] - KERN, K0[1]];                  // the kerning handle, pulled in

      let at;
      if (t < 300) at = REST;
      else if (t < 1000) at = travel(REST, X0, span(t, 300, 720));
      else if (t < 1900) { const u = seg(t, 1120, 1900); at = [X0[0] + (X1[0] - X0[0]) * u, X0[1] + (X1[1] - X0[1]) * u]; }
      else if (t < 2800) at = travel(X1, K0, span(t, 2000, 2400));
      else if (t < 3800) at = [K0[0] - KERN * close, K0[1]];
      else if (t < 4750) at = travel(KH, GR, span(t, 3900, 4450));
      else if (t < 6300) at = [GR[0] - S1 * s1, GR[1]];
      else if (t < 7000) at = travel([GR[0] - S1, GR[1]], D0, span(t, 6300, 6600));
      else if (t < 7950) at = [D0[0] + (D1[0] - D0[0]) * dIn, D0[1] + (D1[1] - D0[1]) * dIn];
      else if (t < 8650) at = travel(EARP, GR, span(t, 7950, 8300));
      else if (t < 9850) at = [GR[0] - (S2 - S1) * s2, GR[1]];
      else if (t < 10600) at = travel([GR[0] - (S2 - S1), GR[1]], TR0, span(t, 9900, 10200));
      else if (t < 11550) at = [TR0[0] + (TR1[0] - TR0[0]) * trIn, TR0[1]];
      else if (t < 12400) at = travel(TR1, A0, span(t, 11600, 12000));
      else if (t < 13350) at = [A0[0] + (A1[0] - A0[0]) * aIn, A0[1] + (A1[1] - A0[1]) * aIn];
      else if (t < 13950) at = A1;
      else if (t < 15200) at = travel(APEND, AWAY2, span(t, 13950, 14600));
      else if (t < 16000) at = travel(AWAY2, GB, span(t, 15200, 15550));
      else if (t < 16950) at = [GB[0] + (S2 / 2) * b1, GB[1]];
      else if (t < 17350) at = travel([GB[0] + S2 / 2, GB[1]], GB, span(t, 16950, 17100));
      else if (t < 18300) at = [GB[0] + (S2 / 2) * b2, GB[1]];
      else if (t < 19000) at = travel(ACP, KH, span(t, 18300, 18600));
      else if (t < 19800) at = [KH[0] + KERN * reopen, KH[1]];
      else at = travel(K0, REST, span(t, 19800, 20800));
      // the closed hand while it holds something, the pointing finger to aim
      // the anatomy beats: where the hand goes, and its taps and drags
      const gsx = -KERN * close, usx = gsx + TRACK * track0;
      let beatHold = null;
      if (ins >= 0 && g && g.parts) {
        const L = local;
        if (ins === 0) {
          const [bx, by, rx, ry] = g.bowl || [g.dX, BASE - 200, 80, 80];
          const B0 = P([bx + gsx, by - ry]), E = P([g.ear[0] + gsx, g.ear[1]]);
          if (L < 600) at = travel(D1, B0, Math.min(1, L / 400));
          else if (L < 1500) { const pt = bowlEl.getPointAtLength((g.bowlLen || 0) * seg(L, 700, 1500)); at = P([pt.x + gsx, pt.y]); }
          else if (L < 1700) at = B0;
          else if (L < 2300) at = travel(B0, E, (L - 1700) / 600);
          else at = E;
          beatHold = [[550, 1500], [2300, 2400]];
        } else if (ins === 1) {
          const ap = g.ap || [g.u[0] + 100, g.u[0] + 300];
          const A0p = P([ap[0] + usx, XH - 46]), A1p = P([ap[1] + usx, XH - 46]);
          if (L < 600) at = travel(A1, A0p, Math.min(1, L / 300));
          else if (L < 1200) at = [A0p[0] + (A1p[0] - A0p[0]) * seg(L, 600, 1200), A0p[1]];
          else at = A1p;
          beatHold = [[450, 1200]];
        } else {
          const AX = P(g.apex), AC = P(g.aCounter), from = [GB[0] + S2 / 2, GB[1]];
          if (L < 600) at = travel(from, AX, L / 600);
          else if (L < 1100) at = AX;
          else if (L < 1700) at = travel(AX, AC, (L - 1100) / 600);
          else at = AC;
          beatHold = [[600, 700], [1700, 1800]];
        }
      }
      // each drag: the hand arrives pointing, pauses, closes into the grab ~150ms before it pulls, then drags (the user,
      // 2026-12-05: "a slight pause, the transformation of the cursor and then the drag")
      const holds = [[970, 1900], [2900, 3700], [4700, 6200], [6850, 7900], [8550, 9800], [10450, 11500], [12250, 13300], [15850, 16900], [17200, 18250], [18850, 19700]];
      const tt = beatHold ? local : t, hl = beatHold || holds;
      const grabbing = hl.some(([a2, b2_]) => tt >= a2 && tt < b2_ + 100);
      const taps = beatHold ? [] : [[2420, 2500]];          // the click that brings up the kerning
      const p = Math.max(...hl.map(([a2, b2_]) => pressAt(tt, a2, b2_)), ...taps.map(([a2, b2_]) => pressAt(tt, a2, b2_)));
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
      xLabel.setAttribute('opacity', (1 - gone).toFixed(3));
      xNum.textContent = `${Math.round(14 * drawn)}px`;
      stripes.setAttribute('patternTransform', `rotate(-30) translate(${(drift % 31.3).toFixed(2)} 0)`);
      lstripes.setAttribute('patternTransform', `rotate(-30) translate(${(drift % 31.3).toFixed(2)} 0)`);
      // kerning: brackets and box come up while the hand travels; the hand pulls the handle and the letters close up
      // kerning is introduced by a click: the hand arrives at the gap, clicks, and only then do the handles and box come
      // up (the user, 2026-12-05); then it grabs and pulls
      const br = seg(t, 2560, 2860, out3) * (1 - kOut);
      const brBack = seg(t, 18600, 18950, out3) * (1 - seg(t, 19800, 20200));   // the handle, back for the hand to pull
      // the reopening at the end shows everything the first kerning did: both handles, the patterned box, the
      // selection and the label counting back to 0 (the user, 2026-12-05)
      kTop.setAttribute('transform', `translate(0 212) scale(1 ${Math.max(br, brBack).toFixed(4)}) translate(0 -212)`);
      kBot.setAttribute('transform', `translate(${(-KERN * close).toFixed(2)} 1168) scale(1 ${Math.max(br, brBack).toFixed(4)}) translate(0 -1168)`);
      const box = Math.max(seg(t, 2640, 2940, out3) * (1 - kOut), brBack);
      kBox.setAttribute('transform', `translate(1556 0) scale(${box.toFixed(4)} 1) translate(-1556 0)`);
      kRect.setAttribute('width', (208 * box).toFixed(1));
      for (const s2 of tails) s2.setAttribute('dx', (-KERN * close).toFixed(2));
      const kl = Math.max(seg(t, 3750, 4250, out3) * (1 - kOut), brBack);
      kLabel.setAttribute('opacity', kl.toFixed(3));
      kLabel.setAttribute('transform', `translate(0 ${(20 * (1 - kl)).toFixed(1)})`);
      kNum.textContent = `${(-0.4 * close).toFixed(1).replace('-0.0', '0.0')}px`;
      if (!g) return;
      // descender: dragged down from the baseline to the bottom of the g
      diag(dCut, [g.dX, BASE], [g.dX + g.dW, BASE + g.dH], dIn);
      // the descender finishes with its own drag (label written as the hand reaches the bottom) and goes before the
      // hand turns to the g's bowl, so it never mixes with the anatomy (the user, 2026-12-05)
      const dGone = Math.max(dOut, seg(tn, I1 + 500, I1 + 850));
      dBar.setAttribute('opacity', (1 - dGone).toFixed(3));
      dClip.setAttribute('width', (300 * seg(t, 7350, 7950)).toFixed(1));
      dLabel.setAttribute('opacity', (1 - dGone).toFixed(3));
      // the letters coloured under the same diagonal the box draws with
      dBand.setAttribute('d', dCut.getAttribute('d')); dBandG.setAttribute('opacity', (dIn > 0 ? 1 - dGone : 0).toFixed(3));
      // tracking: drawn across u-s-t, its ticks landing at each letter's edge as the hand passes
      const handW = at[0] + S * sc;                      // the hand in word units
      // the hand pulls the tracking open as it drags across u-s-t: every gap widens by the same amount, and each gap's
      // box is that added space, growing in width and height with it (the user, 2026-12-05: "it should increase in width
      // and height according to the tracking"); the hand's last pull at the end of the loop closes it again
      const track = trIn * (1 - reopen), w = TRACK * track;
      for (const s2 of spreads) s2.setAttribute('dx', w.toFixed(2));
      // opening works like closing: each gap's box is always the full x-height band and only widens as the hand pulls
      // the letters apart, the way the kerning box narrows as they close (the user, 2026-12-05)
      const boxH = BASE - XH, boxY = XH;
      // the control gap's handles, as on the kerning: up at its left edge, down at its right edge, rising in as the hand
      // comes over and going with the tracking
      const hIn = seg(t, 9900, 10300, out3) * (1 - trOut);
      const cL = g.pairs[2] + 2 * w, cR = cL + w;
      trTop.setAttribute('transform', `translate(${cL.toFixed(1)} 212) scale(1 ${hIn.toFixed(4)}) translate(0 -212)`);
      trBot.setAttribute('transform', `translate(${cR.toFixed(1)} ${BASE + 192}) scale(1 ${hIn.toFixed(4)}) translate(0 ${-(BASE + 192)})`);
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
      // the blue is drawn up by the x-height: as the hand drags the bar from the baseline to the x-height line, the band
      // fills across the whole word, rising with it (the user, 2026-12-05: "let the tracing of the x-height draw up the
      // blue we had")
      const up = seg(t, 1120, 1900);
      // "August" is one text element: the fill selects the whole word, never "Au" apart from "gust" (the user, 2026-12-05)
      blueCut.setAttribute('x', '-4000'); blueCut.setAttribute('width', '12000');
      // the block rises from the baseline to the x-height line with the bar
      blueCut.setAttribute('y', (BASE - (BASE - XH) * up).toFixed(1)); blueCut.setAttribute('height', ((BASE - XH) * up + 2).toFixed(1));
      blue.setAttribute('opacity', (1 - gone).toFixed(3));          // and goes with the x-height marker
      trClip.setAttribute('width', (320 * seg(t, 11600, 12100)).toFixed(1));
      trLabel.setAttribute('opacity', (1 - trOut).toFixed(3));
      // ascender: dragged up from the x-height to the top of the t
      diag(aCut, [g.aX, XH], [g.aX + g.aW, g.tTop], aIn);
      aBand.setAttribute('y', (XH - (XH - g.tTop) * aIn).toFixed(1)); aBand.setAttribute('height', ((XH - g.tTop) * aIn).toFixed(1));
      aBandG.setAttribute('opacity', (aIn > 0 ? 1 - aOut : 0).toFixed(3));
      aBar.setAttribute('opacity', (1 - aOut).toFixed(3));
      aBar.setAttribute('transform', `translate(${aOff.toFixed(1)} 0)`);
      aRect.setAttribute('x', (g.aX + aOff).toFixed(1)); aRect.setAttribute('y', g.tTop.toFixed(1));
      aRect.setAttribute('width', g.aW.toFixed(1)); aRect.setAttribute('height', (XH - g.tTop).toFixed(1));
      diag(aSelCut, [g.aX + aOff, XH], [g.aX + aOff + g.aW, g.tTop], aIn);
      aSel.setAttribute('opacity', (1 - aOut).toFixed(3));
      // the anatomy
      if (!g.parts) return;
      gShift.setAttribute('transform', `translate(${gsx.toFixed(1)} 0)`);
      uShift.setAttribute('transform', `translate(${usx.toFixed(1)} 0)`);
      const lab = (k, wipe, op) => { labs[k].cut.setAttribute('width', (330 * wipe).toFixed(1)); labs[k].g.setAttribute('opacity', op.toFixed(3)); };
      const fadeG = 1 - seg(t, 8700, 9200), fadeU = 1 - seg(t, 15200, 15700), fadeA = 1 - seg(t, 19800, 20200);
      const bowlDraw = seg(tn, I1 + 700, I1 + 1500);          // the same progress the hand rides
      bowlEl.setAttribute('stroke-dashoffset', ((g.bowlLen || 0) * (1 - bowlDraw)).toFixed(1));
      // no ring round the bowl (the user, 2026-12-06: "take out the outer circle on bowl"): the path stays, unseen, for the
      // hand to ride, and the counter fills in diagonally, corner to corner, as the hand goes round
      bowlEl.setAttribute('opacity', '0');
      if (g.gBox && g.bowl) diag(gCut, [g.bowl[0] - g.bowl[2], g.bowl[1] - g.bowl[3]], [g.gBox[0] + g.gBox[2], g.gBox[1] + g.gBox[3]], bowlDraw);
      cImgG.setAttribute('opacity', (bowlDraw > 0 ? 0.9 * fadeG : 0).toFixed(3));
      const earDraw = seg(tn, I1 + 2350, I1 + 2750);
      if (g.earBox) {                                         // the whole ear, drawn in corner to corner
        diag(earCut, [g.earBox[0], g.earBox[1]], [g.earBox[2], g.earBox[3]], earDraw);
        earImg.setAttribute('opacity', (earDraw > 0 ? fadeG : 0).toFixed(3));
        earEl.setAttribute('opacity', '0');
      } else {
        earEl.setAttribute('r', (46 * seg(tn, I1 + 2350, I1 + 2600, out3)).toFixed(1));
        earEl.setAttribute('opacity', fadeG.toFixed(3));
      }
      lab('bowl', seg(tn, I1 + 1500, I1 + 1900), fadeG);
      lab('ear', seg(tn, I1 + 2450, I1 + 2800), fadeG);
      const apDraw = seg(tn, I2 + 600, I2 + 1200, (u) => u);
      apEl.setAttribute('stroke-dashoffset', ((g.apLen || 0) * (1 - apDraw)).toFixed(1));
      apEl.setAttribute('opacity', (apDraw > 0 ? fadeU : 0).toFixed(3));
      if (g.apL != null) diag(apCut, [g.apL, XH - 2], [g.apR, XH + g.apDepth + 4], apDraw);   // drawn in diagonally
      apImg.setAttribute('opacity', (apDraw > 0 ? fadeU : 0).toFixed(3));
      lab('ap', seg(tn, I2 + 1200, I2 + 1600), fadeU);
      const apexPop = seg(tn, I3 + 650, I3 + 900, out3);
      apexEl.setAttribute('transform', `translate(${g.apex[0].toFixed(1)} ${g.apex[1].toFixed(1)}) scale(${apexPop.toFixed(3)})`);
      apexEl.setAttribute('opacity', fadeA.toFixed(3));
      lab('apex', seg(tn, I3 + 750, I3 + 1100), fadeA);
      cImgA.setAttribute('opacity', (0.55 * seg(tn, I3 + 1750, I3 + 2050) * fadeA).toFixed(3));
      lab('counter', seg(tn, I3 + 1850, I3 + 2250), fadeA);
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

  // a part's name, written in when its time comes (wiped through its clip)
  const label = (k, text, bg) => (
    <g data-lab={k} clipPath={`url(#tf-l-${k})`} opacity="0">
      <rect width={44 + text.length * 19.5} height="81.8" rx="12" fill={bg} />
      <text x="20.5" y="52.5" fontFamily="'Hedvig Letters Serif', Georgia, serif" fontSize="38.35" fill="#000">{text}</text>
    </g>
  );
  const word = (props) => (
    <text x="324" y={BASE} fontFamily="'Hedvig Letters Serif', Georgia, serif" fontSize={FS} letterSpacing={-0.04 * FS} {...props}>
      <tspan>Au</tspan><tspan data-tail="">g</tspan><tspan data-trl="">u</tspan><tspan data-trl="">s</tspan><tspan data-trl="">t</tspan>
    </text>
  );
  return (
    <svg ref={ref} className="tf" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A hand marks up the word August: the x-height at 14px, the kerning between u and g tightened by 0.4px, then it scrolls the word along and marks the descender of the g, the tracking across u-s-t and the ascender of the t.">
      <defs>
        <clipPath id="tf-blue"><rect x="0" y="0" width="0" height="2000" /></clipPath>
        <clipPath id="tf-apclip"><path d="M0 0Z" /></clipPath>
        <clipPath id="tf-earclip"><path d="M0 0Z" /></clipPath>
        <clipPath id="tf-gclip"><path d="M0 0Z" /></clipPath>
        <clipPath id="tf-dband"><path d="M0 0Z" /></clipPath>
        <clipPath id="tf-aband"><rect x="-4000" y={XH} width="12000" height="0" /></clipPath>
        <clipPath id="tf-band"><rect x="-4000" y={XH + 1} width="12000" height={BASE - XH - 1} /></clipPath>
        <clipPath id="tf-dclip"><rect width="0" height="96" /></clipPath>
        <clipPath id="tf-trclip"><rect width="0" height="96" /></clipPath>
        <clipPath id="tf-aclip"><rect width="0" height="96" /></clipPath>
        <pattern id="tf-hstripes" width="40" height="28" patternUnits="userSpaceOnUse"><rect width="40" height="13" fill="#C9A2F5" /></pattern>
        <pattern id="tf-vstripes" width="28" height="40" patternUnits="userSpaceOnUse"><rect width="13" height="40" fill="#F9A98F" /></pattern>
        <pattern id="tf-trdots" width="24" height="30" patternUnits="userSpaceOnUse"><circle cx="12" cy="15" r="4" fill="#F08BD3" /></pattern>
        <clipPath id="tf-xbar"><path d="M0 0Z" /></clipPath>
        {['bowl', 'ear', 'ap', 'apex', 'counter'].map((k) => <clipPath key={k} id={`tf-l-${k}`}><rect x="-6" y="-6" width="0" height="96" /></clipPath>)}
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
        <pattern id="tf-lstripes" width="31.3" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="16.26" height="40" fill="#6BDD9C" /></pattern>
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
        {/* the x-height band in the letters, in the x-height marker's own striped green (the user, 2026-12-05: "let the
            tracing colour carry the colour of the fill pattern") */}
        {/* a solid block in the marker's green, masked in the letters, only between the baseline and the x-height line
            (the user, 2026-12-05: solid, not striped; "x-height shouldn't occupy all the text, just the x-height") */}
        <g clipPath="url(#tf-band)" data-blue=""><g clipPath="url(#tf-blue)">{word({ fill: '#5FD394' })}</g></g>
        {/* the other markers the same way: each one's colour across the whole word, only in its own area (the user,
            2026-12-05): the descender below the baseline, the ascender above the x-height; tracking keeps to its gaps */}
        <g clipPath="url(#tf-drect)"><g data-band="d" clipPath="url(#tf-dband)" opacity="0">{word({ fill: '#9B6BE0' })}</g></g>
        <g data-band="a" clipPath="url(#tf-aband)" opacity="0">{word({ fill: '#EE7B4F' })}</g>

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
            {/* the space only, never the letters beside it (the user, 2026-12-05: "tracking should select the space and not the text") */}
          </g>
        ))}
        <g data-trh="top" fill="#E85AA8"><rect x="-52" y="212" width="52" height="96" rx="10" /><rect x="-4" y="244" width="4" height={XH - 244} /></g>
        <g data-trh="bottom" fill="#E85AA8"><rect x="0" y={BASE} width="4" height="172" /><rect x="0" y={BASE + 108} width="52" height="84" rx="10" /></g>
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
        {/* the anatomy: bowl, counters and ear of the g; aperture of the u; apex and counter of the A */}
        <g data-gs="">
          <image data-cimg="g" clipPath="url(#tf-gclip)" opacity="0" preserveAspectRatio="none" style={{ mixBlendMode: 'multiply' }} />
          <path data-bowl="" fill="none" stroke="#F08A24" strokeWidth="10" strokeLinecap="round" opacity="0" />
          <image data-earimg="" clipPath="url(#tf-earclip)" opacity="0" preserveAspectRatio="none" style={{ mixBlendMode: 'multiply' }} />
          <circle data-ear="" r="0" fill="#E1C2FC" fillOpacity="0.45" stroke="#7D3FB0" strokeWidth="8" opacity="0" />
          {label('bowl', 'bowl', '#FBD3A8')}
          {label('ear', 'ear', '#D9B8FB')}
        </g>
        <g data-us="">
          <image data-apimg="" clipPath="url(#tf-apclip)" opacity="0" preserveAspectRatio="none" />
          <path data-ap="" fill="none" stroke="#1F5FBF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" opacity="0" />
          {label('ap', 'aperture', '#B9D6FF')}
        </g>
        <image data-cimg="A" opacity="0" preserveAspectRatio="none" style={{ mixBlendMode: 'multiply' }} />
        <g data-apex="" opacity="0"><circle r="34" fill="#FEC2B5" fillOpacity="0.5" stroke="#E2431D" strokeWidth="8" /><circle r="8" fill="#E2431D" /></g>
        {label('apex', 'apex', '#FEC2B5')}
        {label('counter', 'counter', '#A8F0E6')}
        </g>

        {/* x-height */}
        <g data-x="bar" clipPath="url(#tf-xbar)" style={{ mixBlendMode: 'multiply' }}>
          {/* the drawn rectangles keep their pattern; only the letter masks are plain colour (the user, 2026-12-05) */}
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
      {/* the showcase's human hand, without its tag (the user, 2026-12-05: "no need for the human label") */}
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
      </g>
    </svg>
  );
}
