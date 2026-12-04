import React, { useEffect, useRef } from 'react';

/* The dotted band before "A letter for your boss" (the user, 2026-12-04): "let the dotted pattern have some kind of
   an ascii motion pattern from time to time with breaks, and then triggered by motion, it should be a darker grey and
   then our saturated colors".
   At rest it is a grid of soft dots, 10px apart. Every few seconds an ASCII swell sweeps across in a darker grey,
   then the band rests again. Moving a pointer (or finger) over it sends ripples out from that spot in the logo's
   saturated colours. Drawn on a canvas; it only animates while something is moving and while it is on screen, and
   stays still for people who ask for reduced motion.
   The automatic swell is in the logo's colours too, like the pointer ripples (2026-12-04). Design-tool icons were
   tried in the band the same day and taken out again (the user). Design concepts are spelled into the grid instead:
   KERNING, HIERARCHY and the like, one small mono capital per dot, typed in, held, then given back to the dots. */

const STEP = 10;                         // grid spacing, as the CSS dots had
const RAMP = ' .:-=+*#';                 // light to heavy
// mostly warm greys with the logo's colours as accents (2026-12-04: "lets there be greys too … mid yellowish greys and a
// lighter one", then "more greys than color in the ascii"): ten greys to six colours, interleaved so colour lands
// scattered through the grey. #8C8571 is about 3.6:1 on the cream, #A39C86 about 2.7:1, #B8B09A about 2.1:1.
const G1 = '#8C8571', G2 = '#A39C86', G3 = '#B8B09A';
const LOGO = [G1, G3, '#008FFF', G2, G1, '#FBA523', G3, G2, '#00AC3A', G1, G3, '#FF4D8C', G2, G1, '#9976F2', G3, '#FE5722'];
const REST = 'rgba(42, 41, 39, 0.22)';   // the dots at rest
const GREY = '#6f6b62';                  // the idle swell
// design, development and AI terms spelled into the grid, one small mono capital per dot, each letter in a logo
// colour (2026-12-04). Three spawners run on their own random clocks, so at any moment there may be none, one, two or
// three words showing, each typing at its own speed and holding for its own time.
const WORDS = [
  'KERNING', 'HIERARCHY', 'CONTRAST', 'RHYTHM', 'ALIGNMENT', 'WHITESPACE', 'TYPOGRAPHY', 'BALANCE', 'LEADING', 'TRACKING',
  'AFFORDANCE', 'FEEDBACK', 'PROXIMITY', 'GRID', 'MOTION', 'EASING', 'COLOUR',
  'COMPONENT', 'PROPS', 'STATE', 'API', 'DEPLOY', 'COMMIT', 'BRANCH', 'MERGE', 'REFACTOR', 'TOKENS', 'BUILD', 'SHIP',
  'PROMPT', 'CONTEXT', 'AGENT', 'MCP', 'MODEL', 'INFERENCE', 'EMBEDDING', 'SKILLS', 'HARNESS', 'SDK',
];
const NOISE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#*+=/';
const SCRAMBLE = 160, UNTYPE = 40;

export default function DotBand() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, cols = 0, rows = 0, dpr = 1;
    let waves = [];                      // { x, y, t0, colour, sweep }
    let words = [];                      // { r, c0, text, t0, type, hold, hue }
    let raf = 0, timer = 0, visible = true, lastPoke = 0;
    const wordTimers = [];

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
      const front = wv.sweep ? -60 + age * wv.speed : age * 220;
      // the idle swell's edge rolls: each row leads or lags a little, and the roll drifts as it travels
      const roll = wv.sweep ? Math.sin(cy * 0.09 + age * 4 + wv.phase) * 34 + Math.sin(cx * 0.015 + age * 2) * 14 : 0;
      const d = wv.sweep ? (wv.dir > 0 ? cx : w - cx) - front - roll : Math.hypot(cx - wv.x, (cy - wv.y) * 1.4) - front;
      const band = wv.sweep ? 60 : 26;
      const life = wv.sweep ? 1 : Math.max(0, 1 - age / 1.6);
      return Math.exp(-(d * d) / (band * band)) * life;
    };
    const alive = (wv, t) => (wv.sweep ? (-60 + ((t - wv.t0) / 1000) * wv.speed) < w + 160 : (t - wv.t0) < 1600);

    // the letter a word puts on cell (r, c) at time t, or null: each letter types in after the one before, flickers
    // through a few random characters, settles, holds, then gives its dot back, first letter first
    const letterAt = (r, c, t) => {
      for (const wd of words) {
        if (wd.r !== r || c < wd.c0 || c >= wd.c0 + wd.text.length) continue;
        const i = c - wd.c0, n = wd.text.length;
        const on = wd.t0 + i * wd.type, off = wd.t0 + n * wd.type + wd.hold + i * UNTYPE;
        if (t < on || t > off) return null;
        const colour = LOGO[(wd.hue + i) % LOGO.length];
        if (t < on + SCRAMBLE || t > off - 90) return [NOISE[(Math.floor(t / 45) + i * 7) % NOISE.length], colour];
        return [wd.text[i], colour];
      }
      return null;
    };
    const wordDone = (wd, t) => t > wd.t0 + wd.text.length * (wd.type + UNTYPE) + wd.hold + 120;

    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      const ox = (w - (cols - 1) * STEP) / 2, oy = (h - (rows - 1) * STEP) / 2;
      ctx.font = `400 ${STEP + 1}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = ox + c * STEP, y = oy + r * STEP;
          let best = 0, colour = null;
          for (const wv of waves) {
            const v = lit(wv, x, y, t);
            if (v > best) { best = v; colour = wv.colour; }
          }
          const level = Math.min(RAMP.length - 1, Math.floor(best * RAMP.length));
          const ch = words.length ? letterAt(r, c, t) : null;
          if (ch) {
            ctx.font = `400 ${STEP - 1}px ui-monospace, SFMono-Regular, Menlo, monospace`;
            ctx.fillStyle = ch[1];
            ctx.fillText(ch[0], x, y + 0.5);
            ctx.font = `400 ${STEP + 1}px ui-monospace, SFMono-Regular, Menlo, monospace`;
            continue;
          }
          if (level < 1) {
            ctx.fillStyle = REST;
            ctx.beginPath(); ctx.arc(x, y, 1, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.fillStyle = colour === 'grey' ? GREY : LOGO[(c + r + colour) % LOGO.length];
            ctx.fillText(RAMP[level], x, y + 0.5);
          }
        }
      }
    }

    const loop = (t) => {
      waves = waves.filter((wv) => alive(wv, t));
      words = words.filter((wd) => !wordDone(wd, t));
      draw(t);
      raf = (waves.length || words.length) && visible ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };

    // a colour swell: from either side, at its own speed (2026-12-04: "a little more often, more randomly and more rapidly")
    const swell = () => ({ sweep: true, t0: performance.now(), colour: Math.floor(Math.random() * LOGO.length), phase: Math.random() * 6.3,
      dir: Math.random() < 0.5 ? 1 : -1, speed: 340 + Math.random() * 240 });

    // the idle swell, at irregular intervals, with rests between
    const idle = () => {
      timer = setTimeout(() => {
        if (visible && document.visibilityState === 'visible') { waves.push(swell()); if (Math.random() < 0.25) setTimeout(() => { waves.push(swell()); kick(); }, 250 + Math.random() * 600); kick(); }
        idle();
      }, Math.random() < 0.2 ? 5000 + Math.random() * 3000 : 1400 + Math.random() * 2800);
    };

    // a word now and then, on a random row where it fits, clear of any word still showing
    const spell = () => {
      if (cols < 14 || rows < 1) return false;
      const text = WORDS[Math.floor(Math.random() * WORDS.length)];
      if (text.length > cols - 4) return false;
      for (let tries = 0; tries < 6; tries++) {
        const r = Math.floor(Math.random() * rows);
        const c0 = 2 + Math.floor(Math.random() * (cols - text.length - 3));
        if (words.some((wd) => wd.r === r || Math.abs(wd.c0 - c0) < Math.max(wd.text.length, text.length) + 2)) continue;
        words.push({ r, c0, text, t0: performance.now(), type: 38 + Math.random() * 40, hold: 1200 + Math.random() * 2400, hue: Math.floor(Math.random() * LOGO.length) });
        return true;
      }
      return false;
    };
    // three spawners, each on its own random clock: mostly short waits, now and then a long quiet one
    const spawner = (k) => {
      const wait = Math.random() < 0.25 ? 6000 + Math.random() * 7000 : 900 + Math.random() * 4200;
      wordTimers[k] = setTimeout(() => {
        if (visible && document.visibilityState === 'visible' && Math.random() < 0.8 && spell()) kick();
        spawner(k);
      }, wait);
    };
    const idleWords = () => { for (let k = 0; k < 3; k++) spawner(k); };

    // pointer or finger movement over the band: colourful ripples from that spot, at most every 140ms
    const poke = (e) => {
      const now = performance.now();
      if (now - lastPoke < 140) return;
      lastPoke = now;
      const b = canvas.getBoundingClientRect();
      const p = e.touches ? e.touches[0] : e;
      waves.push({ x: p.clientX - b.left, y: p.clientY - b.top, t0: now, colour: Math.floor(Math.random() * LOGO.length) });
      if (waves.length > 12) waves.shift();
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
    idleWords();
    // one swell soon after the band first comes into view, so the pattern shows itself
    const first = setTimeout(() => { waves.push(swell()); kick(); }, 700);
    return () => {
      ro.disconnect(); io.disconnect(); clearTimeout(timer); wordTimers.forEach(clearTimeout); clearTimeout(first); cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', poke); canvas.removeEventListener('touchmove', poke);
    };
  }, []);
  return <canvas ref={ref} className="dt-dots" aria-hidden="true" />;
}
