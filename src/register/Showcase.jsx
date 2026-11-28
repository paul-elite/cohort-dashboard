import React, { useEffect, useRef, useState } from 'react';

/* The showcase in the open space above the headline (the user, 2026-11-28: "various UI components then the hand
   would be going around them", like the Avatars animation on the portfolio). Five small working components and a
   scripted hand that uses each in turn, then everything resets and it goes round again. It's a picture, not a
   control: hidden from screen readers, and it ignores the real pointer. It plays only while it's on screen, and
   with reduced motion it stands still in its "used" state with no hand. */

const REST = { dark: false, tab: 0, radius: 22, checks: [true, false, false], saved: false };
const USED = { dark: true, tab: 1, radius: 72, checks: [true, true, false], saved: true };
const TABS = [['Day', '4'], ['Week', '28'], ['Month', '120']];
const CHECKS = ['Spacing', 'Type', 'Colour'];
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Showcase() {
  const stage = useRef(null);
  const hand = useRef(null);
  const [s, setS] = useState(REST);
  const [pressed, setPressed] = useState(false);
  const [shown, setShown] = useState(false); // the hand

  useEffect(() => {
    const el = stage.current;
    const h = hand.current;
    if (!el || !h) return undefined;
    if (still()) { setS(USED); return undefined; }

    let alive = true;
    let visible = false;
    const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: 0.2 }) : null;
    if (io) io.observe(el); else visible = true;

    const Stop = {};
    const wait = (ms) => new Promise((ok, no) => setTimeout(() => (alive ? ok() : no(Stop)), ms));
    const onScreen = async () => { while (!visible || document.hidden) await wait(300); };
    let at = { x: 0, y: 0 };
    // a point inside one of the stage's parts, in the stage's own pixels (fx, fy: how far across and down it)
    const point = (sel, fx = 0.5, fy = 0.5) => {
      const a = el.getBoundingClientRect();
      const r = el.querySelector(sel).getBoundingClientRect();
      return { x: r.left - a.left + r.width * fx, y: r.top - a.top + r.height * fy };
    };
    const place = (p, ms, ease = 'cubic-bezier(0.45, 0, 0.2, 1)') => {
      h.style.transition = ms ? `transform ${ms}ms ${ease}` : 'none';
      h.style.transform = `translate(${p.x}px, ${p.y}px)`;
      at = p;
    };
    const move = async (p) => {
      const ms = Math.round(Math.min(950, Math.max(380, Math.hypot(p.x - at.x, p.y - at.y) * 1.7)));
      place(p, ms);
      await wait(ms + 140);
    };
    // the hand presses on the middle of what it clicks
    const click = async (sel, change, fx, fy) => {
      await onScreen();
      await move(point(sel, fx, fy));
      setPressed(true);
      await wait(120);
      setS(change);
      await wait(100);
      setPressed(false);
      await wait(620);
    };

    (async () => {
      try {
        for (;;) {
          await onScreen();
          setS(REST);
          place(point('.sc-stage-end', 0.5, 0.5), 0);
          await wait(500);
          setShown(true);
          await wait(300);

          await click('.sc-switch', (o) => ({ ...o, dark: true }));
          await click('.sc-tab[data-i="1"]', (o) => ({ ...o, tab: 1 }));
          await click('.sc-tab[data-i="2"]', (o) => ({ ...o, tab: 2 }));

          // the slider: take the knob, pull it along, let go
          await onScreen();
          await move(point('.sc-knob'));
          setPressed(true);
          await wait(160);
          const to = point('.sc-track', USED.radius / 100, 0.5);
          place({ x: to.x, y: at.y }, 800, 'cubic-bezier(0.45, 0, 0.2, 1)');
          setS((o) => ({ ...o, radius: USED.radius }));
          await wait(880);
          setPressed(false);
          await wait(560);

          await click('.sc-check[data-i="1"] .sc-box', (o) => ({ ...o, checks: [true, true, false] }));
          await click('.sc-check[data-i="2"] .sc-box', (o) => ({ ...o, checks: [true, true, true] }));
          await click('.sc-save', (o) => ({ ...o, saved: true }));

          await wait(1500);
          await move(point('.sc-stage-end', 0.5, 0.5));
          setShown(false);
          await wait(500);
        }
      } catch (e) {
        if (e !== Stop) throw e;
      }
    })();

    return () => { alive = false; if (io) io.disconnect(); };
  }, []);

  return (
    <div className="sc" ref={stage} aria-hidden="true">
      <div className="sc-card sc-card-switch" data-dark={s.dark}>
        <span className="sc-label">Switch</span>
        <div className="sc-line">
          <span className="sc-name">Dark mode</span>
          <span className="sc-switch" data-on={s.dark}><i /></span>
        </div>
      </div>

      <div className="sc-card">
        <span className="sc-label">Tabs</span>
        <div className="sc-tabs" style={{ '--i': s.tab }}>
          <i className="sc-chip" />
          {TABS.map(([t], i) => <span key={t} className="sc-tab" data-i={i} data-on={s.tab === i}>{t}</span>)}
        </div>
        <div className="sc-count">
          {TABS.map(([t, n], i) => <b key={t} data-on={s.tab === i}>{n}</b>)}
          <span>sessions</span>
        </div>
      </div>

      <div className="sc-card">
        <span className="sc-label">Slider</span>
        <div className="sc-radius" style={{ '--v': s.radius }}>
          <i className="sc-shape" />
          <div className="sc-track"><i className="sc-fill" /><i className="sc-knob" /></div>
        </div>
      </div>

      <div className="sc-card">
        <span className="sc-label">Checklist</span>
        <ul className="sc-checks">
          {CHECKS.map((c, i) => (
            <li key={c} className="sc-check" data-i={i} data-on={s.checks[i]}>
              <span className="sc-box"><svg viewBox="0 0 12 12"><path d="M2.5 6.4l2.3 2.3 4.7-5.2" /></svg></span>
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="sc-card sc-card-save">
        <span className="sc-label">Button</span>
        <span className="sc-save" data-on={s.saved}>
          <span>Save changes</span>
          <span>Saved <svg viewBox="0 0 12 12"><path d="M2.5 6.4l2.3 2.3 4.7-5.2" /></svg></span>
        </span>
      </div>

      <i className="sc-stage-end" />
      <span className="sc-hand" ref={hand} data-shown={shown} data-pressed={pressed}>
        <svg viewBox="0 0 24 24"><path d="M8.6 13.2V4.4a1.8 1.8 0 0 1 3.6 0v6.1h.3V9.8a1.75 1.75 0 0 1 3.5 0v1.1h.3v-.5a1.75 1.75 0 0 1 3.5 0v1.3a1.65 1.65 0 0 1 2.4 1.5v3.1c0 3.7-3 6.7-6.7 6.7h-1.4a6.6 6.6 0 0 1-5.6-3.1l-2.8-4.3a1.8 1.8 0 0 1 2.9-2.1z" fill="#fff" stroke="#111" strokeWidth="1.3" strokeLinejoin="round" /></svg>
      </span>
    </div>
  );
}
