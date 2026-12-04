import React, { useEffect, useRef } from 'react';
import {
  PenTool03Icon, AlignHorizontalCenterIcon, AlignVerticalCenterIcon, AlignLeftIcon, AlignSelectionIcon, Layers01Icon,
  CursorPointer01Icon, CropIcon, ColorPickerIcon, RulerIcon, TextFontIcon, ShapesIcon, DistributeHorizontalCenterIcon,
  PaintBrush01Icon, ArtboardIcon, MagicWand01Icon,
} from '@hugeicons/core-free-icons';

/* The dotted band before "A letter for your boss" (the user, 2026-12-04): "let the dotted pattern have some kind of
   an ascii motion pattern from time to time with breaks, and then triggered by motion, it should be a darker grey and
   then our saturated colors".
   At rest it is a grid of soft dots, 10px apart. Every few seconds an ASCII swell sweeps across in a darker grey,
   then the band rests again. Moving a pointer (or finger) over it sends ripples out from that spot in the logo's
   saturated colours. Drawn on a canvas; it only animates while something is moving and while it is on screen, and
   stays still for people who ask for reduced motion.
   Design tools from Hugeicons live in the band too (the user, 2026-12-04: "lets also have icons from huge icons that are
   design like alignment, the pen tool and others"): every few seconds one surfaces among the dots in grey, holds and
   fades; moving the pointer over the band brings them up beside it in the logo's colours.
   The ASCII is in the logo's colours both ways now, the automatic swell and the pointer ripples (2026-12-04). */

const STEP = 10;                         // grid spacing, as the CSS dots had
const RAMP = ' .:-=+*#';                 // light to heavy
const LOGO = ['#008FFF', '#009E85', '#00AC3A', '#9976F2', '#99C243', '#C472FC', '#FBA523', '#FE5722', '#FF4D8C'];
const REST = 'rgba(42, 41, 39, 0.22)';   // the dots at rest
const GREY = '#6f6b62';                  // the idle swell
const TOOLS = [PenTool03Icon, AlignHorizontalCenterIcon, AlignVerticalCenterIcon, AlignLeftIcon, AlignSelectionIcon, Layers01Icon,
  CursorPointer01Icon, CropIcon, ColorPickerIcon, RulerIcon, TextFontIcon, ShapesIcon, DistributeHorizontalCenterIcon,
  PaintBrush01Icon, ArtboardIcon, MagicWand01Icon];
const ICON = 18;                         // drawn size, px

// a Hugeicons icon (an array of [tag, attributes]) as canvas paths, in its 24-unit box
const toPaths = (icon) => icon.map(([tag, a]) => {
  const p = new Path2D();
  if (tag === 'path') p.addPath(new Path2D(a.d));
  else if (tag === 'circle') p.arc(+a.cx, +a.cy, +a.r, 0, Math.PI * 2);
  else if (tag === 'ellipse') p.ellipse(+a.cx, +a.cy, +a.rx, +a.ry, 0, 0, Math.PI * 2);
  else if (tag === 'rect') { if (p.roundRect) p.roundRect(+a.x, +a.y, +a.width, +a.height, +(a.rx || 0)); else p.rect(+a.x, +a.y, +a.width, +a.height); }
  else if (tag === 'line') { p.moveTo(+a.x1, +a.y1); p.lineTo(+a.x2, +a.y2); }
  return { p, fill: a.fill && a.fill !== 'none', stroke: a.stroke && a.stroke !== 'none', width: +(a.strokeWidth || 1.5) };
});
const SHAPES = TOOLS.map(toPaths);
const ease = (u) => 1 - Math.pow(1 - u, 3);

export default function DotBand() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, cols = 0, rows = 0, dpr = 1;
    let waves = [];                      // { x, y, t0, colour, sweep }
    let tools = [];                      // { x, y, k, t0, life, colour }
    let raf = 0, timer = 0, toolTimer = 0, visible = true, lastPoke = 0, lastTool = 0;

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.floor(w / STEP); rows = Math.floor(h / STEP);
      draw(performance.now());
    };

    // how strongly a wave lights the cell at (cx, cy) at time t: a ring (or, for the idle sweep, a vertical band)
    // that travels outward and fades as it goes
    const lit = (wv, cx, cy, t) => {
      const age = (t - wv.t0) / 1000;
      const front = wv.sweep ? -60 + age * 260 : age * 220;
      // the idle swell's edge rolls: each row leads or lags a little, and the roll drifts as it travels
      const roll = wv.sweep ? Math.sin(cy * 0.09 + age * 4 + wv.phase) * 34 + Math.sin(cx * 0.015 + age * 2) * 14 : 0;
      const d = wv.sweep ? cx - front - roll : Math.hypot(cx - wv.x, (cy - wv.y) * 1.4) - front;
      const band = wv.sweep ? 60 : 26;
      const life = wv.sweep ? 1 : Math.max(0, 1 - age / 1.6);
      return Math.exp(-(d * d) / (band * band)) * life;
    };
    // a tool's presence over its life: grows in (260ms), holds, fades out (320ms)
    const presence = (tl, t) => {
      const a = t - tl.t0;
      if (a < 0 || a > tl.life) return 0;
      if (a < 260) return ease(a / 260);
      if (a > tl.life - 320) return (tl.life - a) / 320;
      return 1;
    };
    const alive = (wv, t) => (wv.sweep ? (-60 + ((t - wv.t0) / 1000) * 260) < w + 160 : (t - wv.t0) < 1600);

    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      const ox = (w - (cols - 1) * STEP) / 2, oy = (h - (rows - 1) * STEP) / 2;
      ctx.font = `600 ${STEP + 1}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = ox + c * STEP, y = oy + r * STEP;
          let covered = false;
          for (const tl of tools) if (Math.abs(x - tl.x) < 12 && Math.abs(y - tl.y) < 12 && presence(tl, t) > 0.15) { covered = true; break; }
          if (covered) continue;
          let best = 0, colour = null;
          for (const wv of waves) {
            const v = lit(wv, x, y, t);
            if (v > best) { best = v; colour = wv.colour; }
          }
          const level = Math.min(RAMP.length - 1, Math.floor(best * RAMP.length));
          if (level < 1) {
            ctx.fillStyle = REST;
            ctx.beginPath(); ctx.arc(x, y, 1, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.fillStyle = colour === 'grey' ? GREY : LOGO[(c + r + colour) % LOGO.length];
            ctx.fillText(RAMP[level], x, y + 0.5);
          }
        }
      }
      for (const tl of tools) {
        const v = presence(tl, t);
        if (v <= 0) continue;
        const sc = (ICON / 24) * (0.8 + 0.2 * v);
        ctx.save();
        ctx.globalAlpha = v;
        ctx.translate(tl.x - 12 * sc, tl.y - 12 * sc);
        ctx.scale(sc, sc);
        ctx.strokeStyle = ctx.fillStyle = tl.colour;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (const part of SHAPES[tl.k]) {
          if (part.fill) ctx.fill(part.p);
          if (part.stroke || !part.fill) { ctx.lineWidth = part.width; ctx.stroke(part.p); }
        }
        ctx.restore();
      }
    }

    // place a tool on a grid point, clear of the others, its 12px clearing inside the band
    const place = (near, colour, life) => {
      const ox = (w - (cols - 1) * STEP) / 2, oy = (h - (rows - 1) * STEP) / 2;
      for (let tries = 0; tries < 8; tries++) {
        const want = near == null ? 20 + Math.random() * (w - 40) : near + (Math.random() - 0.5) * 120;
        const c = Math.max(2, Math.min(cols - 3, Math.round((want - ox) / STEP)));
        const x = ox + c * STEP, y = oy + Math.floor(rows / 2) * STEP;
        const t = performance.now();
        if (tools.some((tl) => presence(tl, t) > 0 && Math.abs(tl.x - x) < 44)) continue;
        tools.push({ x, y, k: Math.floor(Math.random() * SHAPES.length), t0: t, life, colour });
        if (tools.length > 8) tools.shift();
        return true;
      }
      return false;
    };

    const loop = (t) => {
      waves = waves.filter((wv) => alive(wv, t));
      tools = tools.filter((tl) => t - tl.t0 < tl.life);
      draw(t);
      raf = (waves.length || tools.length) && visible ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };

    // the idle swell, at irregular intervals, with rests between
    const idle = () => {
      timer = setTimeout(() => {
        if (visible && document.visibilityState === 'visible') { waves.push({ sweep: true, t0: performance.now(), colour: Math.floor(Math.random() * LOGO.length), phase: Math.random() * 6.3 }); kick(); }
        idle();
      }, 5000 + Math.random() * 4000);
    };

    // a grey tool now and then, with rests between
    const idleTools = () => {
      toolTimer = setTimeout(() => {
        if (visible && document.visibilityState === 'visible' && place(null, GREY, 2600)) kick();
        idleTools();
      }, 2200 + Math.random() * 1800);
    };

    // pointer or finger movement over the band: colourful ripples from that spot, at most every 140ms
    const poke = (e) => {
      const now = performance.now();
      if (now - lastPoke < 140) return;
      lastPoke = now;
      const b = canvas.getBoundingClientRect();
      const p = e.touches ? e.touches[0] : e;
      waves.push({ x: p.clientX - b.left, y: p.clientY - b.top, t0: now, colour: Math.floor(Math.random() * LOGO.length) });
      if (waves.length > 12) waves.shift();
      // and now and then a tool beside the pointer, in a logo colour
      if (now - lastTool > 450) { lastTool = now; place(p.clientX - b.left, LOGO[Math.floor(Math.random() * LOGO.length)], 1800); }
      kick();
    };

    size();
    if (still) return undefined;
    const ro = new ResizeObserver(size); ro.observe(canvas);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); }, { threshold: 0 });
    io.observe(canvas);
    canvas.addEventListener('pointermove', poke);
    canvas.addEventListener('touchmove', poke, { passive: true });
    idle();
    idleTools();
    // one swell soon after the band first comes into view, so the pattern shows itself
    const first = setTimeout(() => { waves.push({ sweep: true, t0: performance.now(), colour: Math.floor(Math.random() * LOGO.length), phase: Math.random() * 6.3 }); kick(); }, 1200);
    return () => {
      ro.disconnect(); io.disconnect(); clearTimeout(timer); clearTimeout(toolTimer); clearTimeout(first); cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', poke); canvas.removeEventListener('touchmove', poke);
    };
  }, []);
  return <canvas ref={ref} className="dt-dots" aria-hidden="true" />;
}
