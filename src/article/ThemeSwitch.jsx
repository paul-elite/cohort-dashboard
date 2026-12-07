import React, { useEffect, useRef, useState } from 'react';

// light or dark (2026-12-04): a sun or moon in the header. Light is the default; a choice of dark is kept in
// localStorage ('cohort-theme', the key main.jsx reads at load).
export default function ThemeSwitch() {
  const read = () => document.documentElement.dataset.tone === 'neutral';
  const [dark, setDark] = useState(read);
  const wave = useRef(null);
  const hover = useRef({ on: false, amp: 0, t0: 0, raf: 0 });
  const flip = () => {
    const d = !read();
    document.documentElement.dataset.tone = d ? 'neutral' : 'tint';
    try { localStorage.setItem('cohort-theme', d ? 'dark' : 'light'); } catch { /* storage off */ }
    setDark(d);
  };
  // hovering makes the dividing line ripple like water (2026-12-04): a travelling sine whose height swells in while
  // the pointer is on the switch and settles back to a straight line when it leaves
  const edge = (amp, phase) => {
    let d = 'M2 2L2 12';
    for (let x = 2; x <= 22; x += 0.5) d += `L${x} ${(12 + amp * Math.sin((x / 20) * Math.PI * 2.4 + phase) * Math.sin(((x - 2) / 20) * Math.PI)).toFixed(2)}`;
    return d + 'L22 2Z';
  };
  const run = (now) => {
    const h = hover.current;
    if (!h.t0) h.t0 = now;
    h.amp += ((h.on ? 1.5 : 0) - h.amp) * 0.09;
    wave.current?.setAttribute('d', edge(h.amp, -(now - h.t0) / 170));
    if (!h.on && h.amp < 0.02) { wave.current?.setAttribute('d', edge(0, 0)); h.raf = 0; h.t0 = 0; return; }
    h.raf = requestAnimationFrame(run);
  };
  const enter = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const h = hover.current; h.on = true; if (!h.raf) h.raf = requestAnimationFrame(run);
  };
  const leave = () => { hover.current.on = false; };
  useEffect(() => () => cancelAnimationFrame(hover.current.raf), []);
  return (
    <button type="button" className={'dt-theme' + (dark ? ' is-dark' : '')} onClick={flip} onPointerEnter={enter} onPointerLeave={leave} onFocus={enter} onBlur={leave} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={dark}>
      {/* the half-filled circle (2026-12-04: "use the semi circle type not sun and moon"), turned a quarter so the
          halves sit side by side; it turns half a revolution when the mode changes, so the filled half flips sides */}
      <svg className="dt-theme-half" viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
        <defs><clipPath id="dt-theme-clip"><circle cx="12" cy="12" r="8.2" /></clipPath></defs>
        <path ref={wave} d={edge(0, 0)} fill="currentColor" clipPath="url(#dt-theme-clip)" />
        <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </button>
  );
}

