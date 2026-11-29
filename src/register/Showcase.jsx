import React, { useEffect, useRef, useState } from 'react';
import './showcase.css';

/* The showcase over the headline (the user, 2026-11-28: "let our demo UI be more like this stage show here,
   various groups, highly detailed, well designed", benji.org/stageshow). One stage on grid paper, held close and
   cropped at its edges, with a dozen groups of interface on it, each drawn in full: tabs, a switch, a stepper,
   people, a publish button, search, a checklist, a frame being drawn, a slider and the shape it rounds, colours,
   a menu, a small chart and a prompt box. A scripted hand uses them one after another, then everything is put
   back and it goes round again.

   It is a picture: hidden from screen readers, deaf to the real pointer. It plays only while it is on screen;
   with reduced motion it stands still in its used state with no hand. Everything is sized in em off the stage's
   own width (65 across), so it scales as one piece; on a phone the stage shows the left part of the sheet, larger,
   and the hand keeps to what can be seen. */

const TABS = ['Design', 'Build', 'Automate', 'Earn'];
// each tab's share of the bar (the words differ in length), and where each one starts
const TAB_W = [1.05, 0.9, 1.4, 0.85];
const TAB_SUM = TAB_W.reduce((a, b) => a + b, 0);
const TAB_X = TAB_W.map((_, i) => TAB_W.slice(0, i).reduce((a, b) => a + b, 0));
const STEPS = ['Research', 'Design', 'Build', 'Ship'];
const MENU = ['Daily', 'Weekly', 'Monthly'];
const SWATCHES = ['#2b64f8', '#cb450c', '#16a34a']; // blue first since 2026-11-29: the page's accent
const PROMPT = 'Make the header sticky';
const REST = { tab: 0, on: false, gap: 24, frame: 0, radius: 18, colour: 0, open: false, menu: 1, checks: [true, true, false, false], typed: '', sent: false, live: false, focus: false };
const USED = { tab: 1, on: true, gap: 26, frame: 1, radius: 62, colour: 1, open: false, menu: 2, checks: [true, true, true, false], typed: '', sent: true, live: true, focus: false };
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const Tick = () => <svg viewBox="0 0 12 12" className="sw-tick"><path d="M2.4 6.3l2.4 2.4 4.8-5.3" /></svg>;

export default function Showcase() {
  const stage = useRef(null);
  const hand = useRef(null);
  const [s, setS] = useState(REST);
  const [kind, setKind] = useState('hand');
  const [pressed, setPressed] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = stage.current;
    const h = hand.current;
    if (!el || !h) return undefined;
    if (still()) { setS(USED); return undefined; }

    let alive = true;
    let visible = false;
    const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: 0.35 }) : null;
    if (io) io.observe(el); else visible = true;

    const Stop = {};
    const wait = (ms) => new Promise((ok, no) => setTimeout(() => (alive ? ok() : no(Stop)), ms));
    const onScreen = async () => { while (!visible || document.hidden) await wait(300); };
    let at = { x: 0, y: 0 };
    // a point inside one of the stage's parts, in the stage's own pixels; null if that part is cropped away
    const point = (sel, fx = 0.5, fy = 0.5) => {
      const a = el.getBoundingClientRect();
      const t = el.querySelector(sel);
      if (!t) return null;
      const r = t.getBoundingClientRect();
      const p = { x: r.left - a.left + r.width * fx, y: r.top - a.top + r.height * fy };
      return p.x > 6 && p.y > 6 && p.x < a.width - 6 && p.y < a.height - 6 ? p : null;
    };
    const place = (p, ms, ease = 'cubic-bezier(0.45, 0, 0.2, 1)') => {
      h.style.transition = ms ? `transform ${ms}ms ${ease}` : 'none';
      h.style.transform = `translate(${p.x}px, ${p.y}px)`;
      at = p;
    };
    const move = async (p) => {
      const ms = Math.round(Math.min(900, Math.max(340, Math.hypot(p.x - at.x, p.y - at.y) * 1.6)));
      place(p, ms);
      await wait(ms + 120);
    };
    // the hand presses on the middle of what it clicks; a part that is cropped away is passed over
    const click = async (sel, change, hold = 520, fx, fy) => {
      await onScreen();
      const p = point(sel, fx, fy);
      if (!p) return false;
      setKind('hand');
      await move(p);
      setPressed(true);
      await wait(110);
      if (change) setS(change);
      await wait(100);
      setPressed(false);
      await wait(hold);
      return true;
    };

    (async () => {
      try {
        for (;;) {
          await onScreen();
          setS(REST);
          setKind('hand');
          const home = { x: el.clientWidth * 0.5, y: el.clientHeight + 30 };
          place(home, 0);
          await wait(500);
          setShown(true);
          await wait(250);

          await click('[data-t="tab-1"]', (o) => ({ ...o, tab: 1 }));
          await click('[data-t="switch"]', (o) => ({ ...o, on: true }));
          if (await click('[data-t="plus"]', (o) => ({ ...o, gap: o.gap + 1 }), 160)) await click('[data-t="plus"]', (o) => ({ ...o, gap: o.gap + 1 }), 480);

          // the frame: a crosshair presses at one corner and pulls the dashed box out to the other
          const f0 = point('[data-t="frame"]', 0.04, 0.06);
          const f1 = point('[data-t="frame"]', 0.94, 0.9);
          if (f0 && f1) {
            await onScreen();
            await move(f0);
            setKind('cross');
            await wait(260);
            setPressed(true);
            place(f1, 900);
            setS((o) => ({ ...o, frame: 1 }));
            await wait(980);
            setPressed(false);
            await wait(420);
            setKind('hand');
          }

          // the slider: take the knob, pull it along, let go; the shape rounds as it goes
          const k = point('[data-t="knob"]');
          if (k) {
            await onScreen();
            await move(k);
            setPressed(true);
            await wait(150);
            const to = point('[data-t="track"]', USED.radius / 100, 0.5);
            place({ x: to ? to.x : k.x, y: k.y }, 820);
            setS((o) => ({ ...o, radius: USED.radius }));
            await wait(900);
            setPressed(false);
            await wait(420);
          }
          await click('[data-t="swatch-1"]', (o) => ({ ...o, colour: 1 }));

          // the menu: open it, then choose
          if (await click('[data-t="select"]', (o) => ({ ...o, open: true }), 380)) await click('[data-t="menu-2"]', (o) => ({ ...o, menu: 2, open: false }));

          await click('[data-t="check-2"]', (o) => ({ ...o, checks: [true, true, true, false] }));

          // the prompt: click into it, type, send
          if (await click('[data-t="prompt"]', (o) => ({ ...o, focus: true }), 260, 0.3, 0.5)) {
            for (let i = 1; i <= PROMPT.length; i++) { setS((o) => ({ ...o, typed: PROMPT.slice(0, i) })); await wait(46); }
            await wait(320);
            await click('[data-t="send"]', (o) => ({ ...o, typed: '', sent: true, focus: false }));
          }
          await click('[data-t="publish"]', (o) => ({ ...o, live: true }));

          await wait(1800);
          setKind('hand');
          await move(home);
          setShown(false);
          await wait(450);
        }
      } catch (e) {
        if (e !== Stop) throw e;
      }
    })();

    return () => { alive = false; if (io) io.disconnect(); };
  }, []);

  const accent = SWATCHES[s.colour];
  return (
    <div className="sw" ref={stage} aria-hidden="true" style={{ '--sw-accent': accent }}>
      <div className="sw-canvas">
        {/* tabs: the tinted chip slides to the chosen one */}
        <div className="sw-part sw-tabs" style={{ gridTemplateColumns: TAB_W.map((w) => `${w}fr`).join(' ') }}>
          <i className="sw-chip" style={{ left: `calc(0.4em + (100% - 0.8em) * ${(TAB_X[s.tab] / TAB_SUM).toFixed(4)})`, width: `calc((100% - 0.8em) * ${(TAB_W[s.tab] / TAB_SUM).toFixed(4)})` }} />
          {TABS.map((t, i) => <span key={t} data-t={`tab-${i}`} data-on={s.tab === i || undefined}>{t}</span>)}
        </div>

        <span className="sw-switch" data-t="switch" data-on={s.on || undefined}><i /></span>

        <div className="sw-part sw-stepper">
          <span className="sw-quiet">Gap</span>
          <span className="sw-step"><svg viewBox="0 0 12 12"><path d="M2.5 6h7" /></svg></span>
          <span className="sw-num" key={s.gap}>{s.gap}</span>
          <span className="sw-step" data-t="plus"><svg viewBox="0 0 12 12"><path d="M2.5 6h7M6 2.5v7" /></svg></span>
        </div>

        <div className="sw-people">
          <span style={{ '--c': '#f59e0b' }}>AO</span>
          <span style={{ '--c': '#3b82f6' }}>TK</span>
          <span style={{ '--c': '#10b981' }}>NE</span>
          <span className="sw-more">+9</span>
        </div>

        <span className="sw-publish" data-t="publish" data-on={s.live || undefined}>
          <span>Publish</span>
          <span><Tick /> Live</span>
        </span>

        <div className="sw-part sw-search">
          <svg viewBox="0 0 16 16" className="sw-glass"><circle cx="7" cy="7" r="4.6" /><path d="M10.6 10.6 14 14" /></svg>
          <span className="sw-quiet">Search</span>
          <kbd>⌘K</kbd>
        </div>

        <div className="sw-part sw-checks">
          {STEPS.map((c, i) => (
            <span key={c} className="sw-check" data-t={`check-${i}`} data-on={s.checks[i] || undefined}>
              <i><Tick /></i>
              {c}
            </span>
          ))}
        </div>

        {/* the frame being drawn, with its name and its size as a design tool labels them */}
        <span className="sw-frame-name"><span className="sw-mono">Frame</span></span>
        <div className="sw-frame" data-t="frame" data-on={s.frame ? '' : undefined}>
          <i />
          <span className="sw-mono">168 × 124</span>
        </div>

        <div className="sw-slider" style={{ '--v': s.radius }}>
          <span className="sw-row"><span className="sw-quiet">Radius</span><span className="sw-val">{Math.round(s.radius * 0.5)}px</span></span>
          <span className="sw-track" data-t="track"><i className="sw-fill" /><i className="sw-knob" data-t="knob" /></span>
        </div>
        <i className="sw-shape" style={{ '--v': s.radius }} />

        <div className="sw-swatches">
          {SWATCHES.map((c, i) => <span key={c} data-t={`swatch-${i}`} data-on={s.colour === i || undefined} style={{ '--c': c }} />)}
        </div>

        <div className="sw-part sw-select" data-t="select" data-open={s.open || undefined}>
          <span key={s.menu}>{MENU[s.menu]}</span>
          <svg viewBox="0 0 12 12"><path d="M3 4.6 6 7.6l3-3" /></svg>
        </div>
        <div className="sw-menu" data-open={s.open || undefined}>
          {MENU.map((m, i) => <span key={m} data-t={`menu-${i}`} data-on={s.menu === i || undefined}>{m}</span>)}
        </div>

        <div className="sw-part sw-chart">
          <span className="sw-quiet">Leads</span>
          <span className="sw-figure">128 <em>+18%</em></span>
          <svg viewBox="0 0 120 44" preserveAspectRatio="none">
            <path className="sw-area" d="M0 34 C12 30 18 36 30 28 S50 30 62 20 82 24 94 12 110 14 120 6 V44 H0z" />
            <path className="sw-line" d="M0 34 C12 30 18 36 30 28 S50 30 62 20 82 24 94 12 110 14 120 6" />
          </svg>
        </div>

        <div className="sw-part sw-prompt" data-t="prompt" data-focus={s.focus || undefined}>
          <span className="sw-typed">{s.typed || (s.sent ? <span className="sw-sent"><Tick /> Sent to the assistant</span> : <span className="sw-quiet">Ask AI to change something…</span>)}{s.focus && <i className="sw-caret" />}</span>
          <span className="sw-send" data-t="send" data-ready={s.typed ? '' : undefined}><svg viewBox="0 0 12 12"><path d="M6 9.6V2.6M2.8 5.6 6 2.4l3.2 3.2" /></svg></span>
        </div>
      </div>

      <span className="sw-hand" ref={hand} data-shown={shown || undefined} data-pressed={pressed || undefined} data-kind={kind}>
        <svg viewBox="0 0 24 24" className="sw-hand-hand"><path d="M8.6 13.2V4.4a1.8 1.8 0 0 1 3.6 0v6.1h.3V9.8a1.75 1.75 0 0 1 3.5 0v1.1h.3v-.5a1.75 1.75 0 0 1 3.5 0v1.3a1.65 1.65 0 0 1 2.4 1.5v3.1c0 3.7-3 6.7-6.7 6.7h-1.4a6.6 6.6 0 0 1-5.6-3.1l-2.8-4.3a1.8 1.8 0 0 1 2.9-2.1z" fill="#fff" stroke="#111" strokeWidth="1.3" strokeLinejoin="round" /></svg>
        <svg viewBox="0 0 24 24" className="sw-hand-cross"><path d="M12 3v18M3 12h18" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" /><path d="M12 3v18M3 12h18" stroke="#111" strokeWidth="1.4" strokeLinecap="round" /></svg>
      </span>
    </div>
  );
}
