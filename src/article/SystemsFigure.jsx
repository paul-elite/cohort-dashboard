import React, { useEffect, useRef, useState } from 'react';

/* The Design Systems topic's figure as a showcase (the user, 2026-12-04): the Figma frame ("Design Systems", node
   173:1076 in AI for Designers cohort page) rebuilt in its own units (1600 × 1492) exactly as drawn, nothing added: a
   browser window, the sidebar, and the "Admin Staff" list with one filled row (Osa Fuego) among placeholders.
   "the hand cursor should just move and show sizes and design system details of the component already there, cursor
   should move in dips and with easings to match": two cursors take turns, a pink "Agent" arrow and a human one (an arrow that turns into a hand where it points; "lets have two cursors, agent and human, use the hand when you need to"), travelling between the components on a gently dipping curve,
   eased in and out ("the dip is too much, reduce it by half"); where it stops, a Figma-style selection lands on that
   component and its specs show (sizes, spacing, type tokens). The tour ends on the frame as drawn in Figma (the third
   row selected, 64PX / 16PX / TEXT-SM / 80PX X 64PX) and goes round again.
   It plays like a video: hidden from screen readers, deaf to the pointer, paused off screen, and still on the Figma
   state with reduced motion. */

const ROWS = [655, 793, 929, 1067, 1204];
const SIDE = [[527, 210], [724, 210], [822, 252], [987, 210], [1085, 210]];

// each stop: where the hand points, the selection's box (stage units), and the specs to show [text, x, y, kind]
const STOPS = [
  { who: 'agent', hand: [1060, 500], box: [786, 446, 348, 70], chips: [['TEXT-2XL · BOLD', 790, 540, 'blue'], ['32PX', 815, 576, 'pink']] },
  { who: 'human', hand: [1110, 806], box: [750, 724, 850, 138], chips: [['64PX', 724, 793, 'pink'], ['16PX', 896, 793, 'pink'], ['TEXT-LG', 1000, 840, 'blue'], ['850PX X 138PX', 1080, 888, 'pink']] },
  { who: 'human', hand: [440, 668], box: [256, 622, 230, 68], chips: [['12PX', 300, 600, 'pink'], ['ICON 24PX', 236, 716, 'pink'], ['TEXT-BASE', 392, 716, 'blue']] },
  { who: 'agent', hand: [1180, 310], box: [790, 265, 810, 63], chips: [['RADIUS 12PX', 800, 356, 'pink'], ['TEXT-SM', 990, 356, 'blue']] },
  { who: 'agent', hand: [1420, 1250], box: [750, 423, 850, 889], chips: [['600PX X 480PX', 1414, 1363, 'pink'], ['32PX', 815, 546, 'pink']] },
  { who: 'human', hand: [1000, 946], box: [750, 868, 850, 131], band: true, chips: [['64PX', 724, 929, 'pink'], ['16PX', 896, 929, 'pink'], ['TEXT-SM', 1048, 966, 'blue'], ['80PX X 64PX', 782, 1017, 'pink']] },
];
const FIGMA = STOPS.length - 1;                           // the frame as drawn
const HOLD = 1700;

const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

export default function SystemsFigure() {
  const box = useRef(null);
  const human = useRef(null);
  const agent = useRef(null);
  const [stop, setStop] = useState(FIGMA);
  const [chips, setChips] = useState(true);
  const [press, setPress] = useState('');           // which cursor is pressing: '' | 'human' | 'agent'
  const [pointing, setPointing] = useState(true);   // the human cursor shows the hand while it points at something

  useEffect(() => {
    const root = box.current;
    const stage = root.querySelector('.sf-stage');
    const fit = () => stage.style.setProperty('--s', root.clientWidth / 1600);
    const ro = new ResizeObserver(fit); ro.observe(root); fit();
    const refs = { human, agent };
    const pos = { human: STOPS[FIGMA].hand, agent: [1440, 560] };
    const place = (who, [x, y]) => { pos[who] = [x, y]; refs[who].current.style.transform = `translate(${x}px, ${y}px)`; };
    place('human', pos.human); place('agent', pos.agent);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { human.current.style.opacity = 0; agent.current.style.opacity = 0; return () => ro.disconnect(); }

    let raf = 0, timer = 0, visible = false, running = false, at = FIGMA, alive = true;
    // travel from one point to the next on a curve that dips gently below the straight line, eased in and out
    const travel = (who, from, to, done) => {
      const dx = to[0] - from[0], dy = to[1] - from[1], dist = Math.hypot(dx, dy);
      const dip = Math.min(110, 30 + dist * 0.14);
      const c = [(from[0] + to[0]) / 2, Math.max(from[1], to[1]) + dip];
      const dur = 650 + dist * 0.55;
      const t0 = performance.now();
      const step = (now) => {
        if (!alive) return;
        const u = Math.min(1, (now - t0) / dur), e = easeInOut(u), k = 1 - e;
        place(who, [k * k * from[0] + 2 * k * e * c[0] + e * e * to[0], k * k * from[1] + 2 * k * e * c[1] + e * e * to[1]]);
        if (u < 1) raf = requestAnimationFrame(step); else done();
      };
      raf = requestAnimationFrame(step);
    };
    const next = () => {
      if (!alive) return;
      if (!visible) { running = false; return; }
      running = true;
      const to = (at + 1) % STOPS.length, who = STOPS[to].who;
      setChips(false);                                   // the old specs go before a cursor moves on
      if (who === 'human') setPointing(false);           // the human cursor travels as an arrow…
      timer = setTimeout(() => travel(who, pos[who], STOPS[to].hand, () => {
        at = to;
        if (who === 'human') setPointing(true);          // …and turns into the hand when it reaches something
        setPress(who);
        timer = setTimeout(() => { setPress(''); setStop(to); timer = setTimeout(() => { setChips(true); timer = setTimeout(next, HOLD); }, 260); }, 140);
      }), 180);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !running) timer = setTimeout(next, 900); }, { threshold: 0.15 });
    io.observe(root);
    return () => { alive = false; ro.disconnect(); io.disconnect(); clearTimeout(timer); cancelAnimationFrame(raf); };
  }, []);

  const s = STOPS[stop];
  const [bx, by, bw, bh] = s.box;
  return (
    <div className="sf" ref={box} role="img" aria-label="The Admin Staff screen with a design-system inspector: a cursor visits the title, a row, the sidebar, the address bar and the frame, and each shows its sizes, spacing and type tokens.">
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
              {ROWS.map((ry, i) => (
                <div key={ry} className={'sf-row' + (i === 1 ? ' on' : '')} style={{ top: ry - 423 - 49 }}>
                  <span className="sf-av" style={{ background: i === 1 ? '#FBC90A' : '#F6D9E4' }}><b>OF</b></span>
                  <span className="sf-cell sf-name"><i className={i === 2 && s.band ? 'sel' : ''} /><b>Osa Fuego</b></span>
                  <span className="sf-cell sf-type"><i /><b>Refund</b></span>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* the frame's own selection, always there, as in Figma */}
        <div className="sf-fsel"><i style={{ left: -8, top: -8 }} /><i style={{ left: -8, top: 881 }} /></div>
        {/* the inspector: a selection on the component under the hand, and its specs */}
        <div className={'sf-sel' + (s.band ? ' band' : '')} style={{ transform: `translate(${bx}px, ${by}px)`, width: bw, height: bh }}>
          <i style={{ left: -8, top: -8 }} /><i style={{ right: -8, top: -8 }} /><i style={{ left: -8, bottom: -8 }} /><i style={{ right: -8, bottom: -8 }} />
        </div>
        {s.chips.map(([t, x, y, kind], k) => (
          <span key={stop + t} className={`sf-chip ${kind}` + (chips ? ' on' : '')} style={{ left: x, top: y, transitionDelay: chips ? `${k * 70}ms` : '0ms' }}>{t}</span>
        ))}
        <div className={'sf-cur sf-human' + (press === 'human' ? ' down' : '')} ref={human}>
          {pointing
            ? <svg className="hand" viewBox="0 0 32 32" width="58" height="58"><path d="M11.2 15.4V6.6a2.1 2.1 0 0 1 4.2 0v7.1V4.9a2.1 2.1 0 0 1 4.2 0v8.8V7a2.1 2.1 0 0 1 4.2 0v7.5V10a2.1 2.1 0 0 1 4.2 0v9.6c0 5.4-3.8 9.4-9.4 9.4h-1c-3.3 0-5.2-1.4-7.3-4.4l-4.7-6.8a2.2 2.2 0 0 1 3.3-2.8l2.3 2.4Z" fill="#fff" stroke="#2e2a23" strokeWidth="1.6" strokeLinejoin="round" /></svg>
            : <svg className="arrow" viewBox="0 0 24 24" width="44" height="44"><path d="M4.5 3.2 19.6 10.4c.9.4.8 1.7-.1 2l-6.1 1.9-2.6 5.8c-.4.9-1.7.8-2-.1L3.1 4.7c-.3-.9.6-1.8 1.4-1.5Z" fill="#2e2a23" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /></svg>}
        </div>
        <div className={'sf-cur sf-agent' + (press === 'agent' ? ' down' : '')} ref={agent}>
          <svg viewBox="0 0 24 24" width="44" height="44"><path d="M4.5 3.2 19.6 10.4c.9.4.8 1.7-.1 2l-6.1 1.9-2.6 5.8c-.4.9-1.7.8-2-.1L3.1 4.7c-.3-.9.6-1.8 1.4-1.5Z" fill="#E8479A" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /></svg>
          <span>Agent</span>
        </div>
      </div>
    </div>
  );
}
