import React, { useEffect, useRef, useState } from 'react';

/* The Design Systems topic's figure as a showcase (the user, 2026-12-04: "i want this to be animated using the
   showcase", after the stage-show demo on the old programme page and benji.org/stageshow). The still frame from Figma
   ("Design Systems", node 173:1076 in AI for Designers cohort page) rebuilt in its own units (1600 × 1492): a browser
   window with a sidebar and an "Admin Staff" list inside a pink frame selection.
   The story is the paragraph's: an agent working from a design system fills the list row by row, and every row comes
   out the same. A pink "Agent" cursor goes to each placeholder row and clicks; the row fills in (avatar, name, type)
   and the spec overlay lands on it with the same tokens each time (64PX, 16PX, TEXT-SM, 80PX × 64PX). With every
   row done it points at the title, the frame's own specs show (32PX, 600PX × 480PX), it holds, and it all resets.
   It plays like a video: hidden from screen readers, deaf to the pointer, paused off screen, and still (in the
   finished state, no cursor) with reduced motion. */

const ROWS = [655, 793, 929, 1067, 1204];   // row centres
const PEOPLE = [
  ['OF', 'Osa Fuego', 'Refund', '#FBC90A'],
  ['SR', 'Sam Rivera', 'Payout', '#9FE0C6'],
  ['AB', 'Ada Balogun', 'Invoice', '#C9B8FB'],
  ['TK', 'Tunde Kola', 'Refund', '#FFC1D9'],
  ['LA', 'Lola Ade', 'Transfer', '#BFE3FF'],
];
const SIDE = [[527, 210], [724, 210], [822, 252], [987, 210], [1085, 210]];   // sidebar placeholders: y, bar width
const PER = 1300, START = 700, LOOP = START + ROWS.length * PER + 3600;

export default function SystemsFigure() {
  const box = useRef(null);
  const [filled, setFilled] = useState(0);        // rows filled so far
  const [sel, setSel] = useState(-1);             // row under the spec overlay
  const [cur, setCur] = useState({ x: 1720, y: 1420, on: false, down: false });
  const [done, setDone] = useState(false);        // the frame's own specs showing

  useEffect(() => {
    const root = box.current;
    const stage = root.querySelector('.sf-stage');
    const fit = () => stage.style.setProperty('--s', root.clientWidth / 1600);
    const ro = new ResizeObserver(fit); ro.observe(root); fit();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setFilled(ROWS.length); setSel(2); setDone(true); return () => ro.disconnect(); }

    let timers = [], visible = false, running = false;
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const play = () => {
      running = true;
      setFilled(0); setSel(-1); setDone(false); setCur({ x: 1720, y: 1420, on: true, down: false });
      ROWS.forEach((y, i) => {
        const t = START + i * PER;
        at(t, () => setCur({ x: 1130, y: y + 4, on: true, down: false }));
        at(t + 560, () => setCur((c) => ({ ...c, down: true })));
        at(t + 680, () => { setCur((c) => ({ ...c, down: false })); setFilled(i + 1); setSel(i); });
      });
      const end = START + ROWS.length * PER;
      at(end, () => { setSel(-1); setCur({ x: 1000, y: 486, on: true, down: false }); });
      at(end + 520, () => setDone(true));
      at(end + 2500, () => setCur({ x: 1720, y: 1420, on: false, down: false }));
      at(LOOP, () => { timers = []; running = false; if (visible) play(); });
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !running) play();
    }, { threshold: 0.15 });
    io.observe(root);
    return () => { ro.disconnect(); io.disconnect(); timers.forEach(clearTimeout); };
  }, []);

  const y = sel >= 0 ? ROWS[sel] : ROWS[0];
  return (
    <div className="sf" ref={box} role="img" aria-label="A design agent filling an Admin Staff list row by row; each row comes out with the same spacing and type: 64 pixels tall, 16 pixel gaps, small text.">
      <div className="sf-stage" aria-hidden="true">
        <div className="sf-win">
          <div className="sf-side">
            <i className="sf-dot" style={{ left: 65, background: '#FF5F57' }} /><i className="sf-dot" style={{ left: 119, background: '#FEBC2E' }} /><i className="sf-dot" style={{ left: 173, background: '#28C840' }} />
            <span className="sf-label" style={{ top: 238 }}>Recents</span>
            <span className="sf-admin" style={{ top: 410 }}>
              <svg viewBox="0 0 24 24" width="52" height="52" fill="none" stroke="#2e2a23" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5V18a2 2 0 0 0 2 2h8M21 10.5V13M4 4h16l1 6.5a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-3 0Z" /><circle cx="18" cy="18" r="2.2" fill="#FBC90A" /><path d="M18 14.5v1.3M18 20.2v1.3M14.5 18h1.3M20.2 18h1.3" /></svg>
              Admin
            </span>
            <span className="sf-label" style={{ top: 698 }}>Pinned</span>
            {SIDE.map(([t, w]) => <span key={t} className="sf-skel" style={{ top: t - 222 }}><i /><b style={{ width: w }} /></span>)}
          </div>
          <div className="sf-main">
            <span className="sf-url">acme.co</span>
            <div className="sf-frame">
              <span className="sf-title">Admin Staff</span>
              <span className={'sf-chip pink' + (done ? ' on' : '')} style={{ left: 65, top: 112 }}>32PX</span>
              <div className={'sf-band' + (sel >= 0 ? ' on' : '')} style={{ transform: `translateY(${y - ROWS[0]}px)` }}>
                <i className="sf-h" style={{ left: -8, top: -8 }} /><i className="sf-h" style={{ left: 160, top: -8 }} /><i className="sf-h" style={{ left: -8, top: 123 }} /><i className="sf-h" style={{ left: 160, top: 123 }} />
                <span className="sf-chip pink" style={{ left: -30, top: 61 }}>64PX</span>
                <span className="sf-chip pink" style={{ left: 140, top: 61 }}>16PX</span>
                <span className="sf-name-sel" />
                <span className="sf-chip blue" style={{ left: 300, top: 104 }}>TEXT-SM</span>
                <span className="sf-chip pink" style={{ left: 28, top: 150 }}>80PX X 64PX</span>
              </div>
              {ROWS.map((ry, i) => {
                const [ini, name, type, colour] = PEOPLE[i];
                const on = i < filled;
                return (
                  <div key={ry} className={'sf-row' + (on ? ' on' : '')} style={{ top: ry - 423 - 49 }}>
                    <span className="sf-av" style={{ background: on ? colour : '#F6D9E4' }}><b>{ini}</b></span>
                    <span className="sf-cell sf-name"><i /><b>{name}</b></span>
                    <span className="sf-cell sf-type"><i /><b>{type}</b></span>
                  </div>
                );
              })}
            </div>
            <span className={'sf-chip pink' + (done ? ' on' : '')} style={{ left: 762, top: 1141 }}>600PX X 480PX</span>
          </div>
        </div>
        <div className={'sf-cursor' + (cur.on ? ' on' : '') + (cur.down ? ' down' : '')} style={{ transform: `translate(${cur.x}px, ${cur.y}px)` }}>
          <svg viewBox="0 0 24 24" width="46" height="46"><path d="M4.5 3.2 19.6 10.4c.9.4.8 1.7-.1 2l-6.1 1.9-2.6 5.8c-.4.9-1.7.8-2-.1L3.1 4.7c-.3-.9.6-1.8 1.4-1.5Z" fill="#E8479A" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /></svg>
          <span>Agent</span>
        </div>
      </div>
    </div>
  );
}
