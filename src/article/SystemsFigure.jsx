import React, { useEffect, useRef, useState } from 'react';

/* The Design Systems topic's figure as a showcase (the user, 2026-12-04): the Figma frame ("Design Systems", node
   173:1076 in AI for Designers cohort page) rebuilt in its own units (1600 × 1492) exactly as drawn, nothing added: a
   browser window, the sidebar, and the "Admin Staff" list with one filled row (Osa Fuego) among placeholders.
   "the hand cursor should just move and show sizes and design system details of the component already there, cursor
   should move in dips and with easings to match": two cursors, always labelled "Agent" and "Human", take turns while the other glides along to watch (never parked): a pink Agent arrow and a human one (an arrow that turns into a hand where it points; "lets have two cursors, agent and human, use the hand when you need to"), travelling between the components on a gently dipping curve,
   eased in and out ("the dip is too much, reduce it by half"); where it stops, a Figma-style selection lands on that
   component and its specs show (sizes, spacing, type tokens). The tour ends on the frame as drawn in Figma (the third
   row selected, 64PX / 16PX / TEXT-SM / 80PX X 64PX) and goes round again.
   It plays like a video: hidden from screen readers, deaf to the pointer, paused off screen, and still on the Figma
   state with reduced motion. */

const ROWS = [655, 793, 929, 1067, 1204];
const SIDE = [[527, 210], [724, 210], [822, 252], [987, 210], [1085, 210]];

// each stop: where the hand points, the selection's box (stage units), and the specs to show [text, x, y, kind]
const STOPS = [
  { who: 'agent', ink: 'title', hand: [1060, 500], box: [786, 446, 348, 70], chips: [['TEXT-2XL · BOLD', 790, 540, 'blue'], ['32PX', 815, 576, 'pink']] },
  { who: 'human', hand: [1110, 806], box: [750, 724, 850, 138], chips: [['64PX', 724, 793, 'pink'], ['16PX', 896, 793, 'pink'], ['TEXT-LG', 1000, 840, 'blue'], ['850PX X 138PX', 1080, 888, 'pink']] },
  { who: 'human', ink: 'admin', hand: [440, 668], box: [256, 622, 230, 68], chips: [['12PX', 300, 600, 'pink'], ['ICON 24PX', 236, 716, 'pink'], ['TEXT-BASE', 392, 716, 'blue']] },
  { who: 'agent', hand: [1180, 310], box: [790, 265, 810, 63], chips: [['RADIUS 12PX', 800, 356, 'pink'], ['TEXT-SM', 990, 356, 'blue']] },
  { who: 'agent', hand: [1420, 1250], box: [750, 423, 850, 889], chips: [['600PX X 480PX', 1414, 1363, 'pink'], ['32PX', 815, 546, 'pink']] },
  // the sidebar is a component too (the user, 2026-12-05: "even the sidebar component on the design system shot
  // should be clickable"): the panel, its section label, and an item in each section
  { who: 'human', hand: [640, 1290], box: [207, 371, 517, 1121], chips: [['SURFACE-2', 236, 398, 'blue'], ['517PX', 392, 398, 'pink']] },
  { who: 'agent', ink: 'recents', hand: [356, 482], box: [250, 445, 130, 50], chips: [] },
  { who: 'human', hand: [540, 560], box: [251, 515, 317, 82], chips: [['ICON 58PX', 251, 625, 'pink'], ['GAP 25PX', 420, 625, 'pink']] },
  { who: 'agent', hand: [540, 1020], box: [251, 975, 317, 82], chips: [['RADIUS 10PX', 251, 1085, 'blue'], ['58PX', 450, 1085, 'pink']] },
  { who: 'human', hand: [1000, 946], box: [750, 868, 850, 131], band: true, chips: [['64PX', 724, 929, 'pink'], ['16PX', 896, 929, 'pink'], ['TEXT-SM', 1048, 966, 'blue'], ['80PX X 64PX', 782, 1017, 'pink']] },
];
// each cursor's colour, from the logo (2026-12-04): the human's selections and specs in green, the agent's in pink
const INK = { human: '#00AC3A', agent: '#FF4D8C' };
const FIGMA = STOPS.length - 1;                           // the frame as drawn

// The ink of a label, as drawn rather than as laid out (the user, 2026-12-04: the selection should sit evenly round the
// text "on computer vision regardless of the dom"): the text's glyph extents from the font itself (canvas
// measureText's actual bounding box, from the real baseline), joined with any icon's drawn paths, in stage units.
const PAD = 14;
let probeCtx = null;
function inkOf(el, stageEl, scale) {
  const st = stageEl.getBoundingClientRect();
  const toStage = (x, y) => [(x - st.left) / scale, (y - st.top) / scale];
  let L = Infinity, T = Infinity, R = -Infinity, B = -Infinity;
  const add = (l, t, r, b) => { L = Math.min(L, l); T = Math.min(T, t); R = Math.max(R, r); B = Math.max(B, b); };
  const node = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
  if (node) {
    const text = node.textContent.trim();
    const cs = getComputedStyle(el);
    probeCtx = probeCtx || document.createElement('canvas').getContext('2d');
    probeCtx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if ('letterSpacing' in probeCtx) probeCtx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
    const m = probeCtx.measureText(text);
    const range = document.createRange();
    const start = node.textContent.indexOf(text);
    range.setStart(node, start); range.setEnd(node, start + text.length);
    const r = range.getBoundingClientRect();
    const probe = document.createElement('span');              // a zero-size box sitting on the baseline
    probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    node.after(probe);
    const base = probe.getBoundingClientRect().top;
    probe.remove();
    const [x0, y0] = toStage(r.left, base);
    add(x0 - m.actualBoundingBoxLeft, y0 - m.actualBoundingBoxAscent, x0 + m.actualBoundingBoxRight, y0 + m.actualBoundingBoxDescent);
  }
  const svg = el.querySelector('svg');
  if (svg) {
    const sr = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, k = sr.width / vb.width;
    for (const shape of svg.querySelectorAll('path, circle')) {
      const bb = shape.getBBox(), sw = 0.75;                // half the stroke, in viewBox units
      const [a, b] = toStage(sr.left + (bb.x - vb.x - sw) * k, sr.top + (bb.y - vb.y - sw) * k);
      const [c, d] = toStage(sr.left + (bb.x - vb.x + bb.width + sw) * k, sr.top + (bb.y - vb.y + bb.height + sw) * k);
      add(a, b, c, d);
    }
  }
  if (!isFinite(L)) return null;
  return { box: [L - PAD, T - PAD, R - L + 2 * PAD, B - T + 2 * PAD], text: node ? toStage(0, 0) : null };
}
// the specs for a measured stop, placed from its measured box
function chipsFor(ink, [x, y, w, h]) {
  if (ink === 'title') return [['TEXT-2XL · BOLD', x, y + h + 26, 'blue'], ['32PX', x + 24, y + h + 62, 'pink']];
  if (ink === 'recents') return [['TEXT-SM · MUTED', x, y + h + 26, 'blue']];
  return [['12PX', x + 72, y - 24, 'pink'], ['ICON 24PX', x - 8, y + h + 26, 'pink'], ['TEXT-BASE', x + 150, y + h + 26, 'blue']];
}

const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

const rand = (a, b) => a + Math.random() * (b - a);
const WHO = ['human', 'agent'];

export default function SystemsFigure() {
  const box = useRef(null);
  const human = useRef(null);
  const agent = useRef(null);
  // each cursor keeps its own selection and specs (the user, 2026-12-04: "the ai and the agent dont have to sync
  // movement they should move differently and randomly, not relating to each other's movement")
  const [sel, setSel] = useState({ human: FIGMA, agent: null });
  const [show, setShow] = useState({ human: true, agent: false });
  const [press, setPress] = useState({ human: false, agent: false });
  const [pointing, setPointing] = useState(true);   // the human cursor shows the hand while it points at something
  const [measured, setMeasured] = useState({});     // ink boxes for the text stops, once the fonts are in

  useEffect(() => {
    const root = box.current;
    const stage = root.querySelector('.sf-stage');
    const fit = () => stage.style.setProperty('--s', root.clientWidth / 1600);
    const ro = new ResizeObserver(fit); ro.observe(root); fit();
    const measure = () => {
      const scale = root.clientWidth / 1600 || 1, out = {};
      root.querySelectorAll('[data-ink]').forEach((el) => { const ink = inkOf(el, stage, scale); if (ink) out[el.dataset.ink] = ink.box; });
      setMeasured(out);
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(measure));
    const refs = { human, agent };
    const pos = { human: STOPS[FIGMA].hand, agent: [1440, 560] };
    const place = (who, [x, y]) => { pos[who] = [x, y]; refs[who].current.style.transform = `translate(${x}px, ${y}px)`; };
    place('human', pos.human); place('agent', pos.agent);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { human.current.style.opacity = 0; agent.current.style.opacity = 0; return () => ro.disconnect(); }

    const raf = { human: 0, agent: 0 }, timers = { human: 0, agent: 0 }, running = { human: false, agent: false };
    const target = { human: FIGMA, agent: null };
    let visible = false, alive = true;
    const later = (who, fn, ms) => { clearTimeout(timers[who]); timers[who] = setTimeout(fn, ms); };
    const patch = (set, who, v) => set((o) => ({ ...o, [who]: v }));
    // travel on a curve that dips gently below the straight line, eased in and out; each trip its own pace and dip
    const travel = (who, from, to, done) => {
      const dx = to[0] - from[0], dy = to[1] - from[1], dist = Math.hypot(dx, dy);
      const dip = Math.min(110, 30 + dist * 0.14) * rand(0.5, 1.15);
      const c = [(from[0] + to[0]) / 2 + rand(-60, 60), Math.max(from[1], to[1]) + dip];
      const dur = (650 + dist * 0.55) * rand(0.8, 1.35);
      const t0 = performance.now();
      const step = (now) => {
        if (!alive) return;
        const u = Math.min(1, (now - t0) / dur), e = easeInOut(u), k = 1 - e;
        place(who, [k * k * from[0] + 2 * k * e * c[0] + e * e * to[0], k * k * from[1] + 2 * k * e * c[1] + e * e * to[1]]);
        if (u < 1) raf[who] = requestAnimationFrame(step); else if (done) done();
      };
      cancelAnimationFrame(raf[who]);
      raf[who] = requestAnimationFrame(step);
    };
    const go = (who) => {
      if (!alive) return;
      if (!visible) { running[who] = false; return; }
      running[who] = true;
      const other = who === 'human' ? 'agent' : 'human';
      patch(setShow, who, false);                        // its old specs go before it moves on
      later(who, () => {
        patch(setSel, who, null);
        if (who === 'human') setPointing(false);         // the human cursor travels as an arrow…
        if (Math.random() < 0.3) {                       // now and then it just wanders, inspecting nothing
          target[who] = null;
          travel(who, pos[who], [rand(160, 1440), rand(220, 1340)], () => later(who, () => go(who), rand(400, 1500)));
          return;
        }
        const pool = STOPS.map((_, i) => i).filter((i) => i !== target[who] && i !== target[other]);
        const to = pool[Math.floor(Math.random() * pool.length)];
        target[who] = to;
        const [hx, hy] = STOPS[to].hand;
        travel(who, pos[who], [hx + rand(-14, 14), hy + rand(-10, 10)], () => {
          if (who === 'human') setPointing(true);        // …and turns into the hand when it reaches something
          patch(setPress, who, true);
          later(who, () => {
            patch(setPress, who, false); patch(setSel, who, to);
            later(who, () => { patch(setShow, who, true); later(who, () => go(who), rand(1300, 3200)); }, 240);
          }, 140);
        });
      }, rand(160, 420));
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) WHO.forEach((w) => { if (!running[w]) { running[w] = true; later(w, () => go(w), w === 'human' ? rand(700, 1400) : rand(200, 900)); } });
    }, { threshold: 0.15 });
    io.observe(root);
    return () => { alive = false; ro.disconnect(); io.disconnect(); WHO.forEach((w) => { clearTimeout(timers[w]); cancelAnimationFrame(raf[w]); }); };
  }, []);

  // each cursor's current inspection: its stop, with the measured ink box where there is one
  const views = WHO.filter((w) => sel[w] != null).map((who) => {
    const base = STOPS[sel[who]];
    const mbox = base.ink && measured[base.ink];
    return { who, key: sel[who], ...(mbox ? { ...base, box: mbox, chips: chipsFor(base.ink, mbox) } : base), ink: INK[who] };
  });
  const band = views.find((v) => v.band);
  return (
    <div className="sf" ref={box} role="img" aria-label="The Admin Staff screen with a design-system inspector: two cursors, a human and an agent, wander on their own between the title, the rows, the sidebar, the address bar and the frame, and each component shows its sizes, spacing and type tokens.">
      <div className="sf-stage" aria-hidden="true">
        <div className="sf-win">
          <div className="sf-side">
            <i className="sf-dot" style={{ left: 65, background: '#FF5F57' }} /><i className="sf-dot" style={{ left: 119, background: '#FEBC2E' }} /><i className="sf-dot" style={{ left: 173, background: '#28C840' }} />
            <span className="sf-label" style={{ top: 238 }} data-ink="recents">Recents</span>
            <span className="sf-admin" data-ink="admin" style={{ top: 410 }}>
              <svg viewBox="0 0 24 24" width="52" height="52" fill="none" stroke="#2e2a23" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5V18a2 2 0 0 0 2 2h8M21 10.5V13M4 4h16l1 6.5a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-3 0Z" /><circle cx="18" cy="18" r="2.2" fill="#FBC90A" /><path d="M18 14.5v1.3M18 20.2v1.3M14.5 18h1.3M20.2 18h1.3" /></svg>
              Admin
            </span>
            <span className="sf-label" style={{ top: 698 }}>Pinned</span>
            {SIDE.map(([t, w]) => <span key={t} className="sf-skel" style={{ top: t - 222 }}><i /><b style={{ width: w }} /></span>)}
          </div>
          <div className="sf-main">
            <span className="sf-url">acme.co</span>
            <div className="sf-frame">
              <span className="sf-title" data-ink="title">Admin Staff</span>
              {ROWS.map((ry, i) => (
                <div key={ry} className={'sf-row' + (i === 1 ? ' on' : '')} style={{ top: ry - 423 - 49 }}>
                  <span className="sf-av" style={{ background: i === 1 ? '#FBC90A' : '#F6D9E4' }}><b>OF</b></span>
                  <span className="sf-cell sf-name"><i className={i === 2 && band ? 'sel' : ''} style={i === 2 && band ? { '--ink': band.ink } : undefined} /><b>Osa Fuego</b></span>
                  <span className="sf-cell sf-type"><i /><b>Refund</b></span>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* the frame's own selection, always there, as in Figma */}
        <div className="sf-fsel"><i style={{ left: -8, top: -8 }} /><i style={{ left: -8, top: 881 }} /></div>
        {/* the inspectors: each cursor's own selection on the component under it, and its specs */}
        {views.map(({ who, key, box: [bx, by, bw, bh], band: isBand, chips, ink }) => (
          <React.Fragment key={who}>
            <div className={'sf-sel' + (isBand ? ' band' : '')} style={{ transform: `translate(${bx}px, ${by}px)`, width: bw, height: bh, '--ink': ink }}>
              <i style={{ left: -8, top: -8 }} /><i style={{ right: -8, top: -8 }} /><i style={{ left: -8, bottom: -8 }} /><i style={{ right: -8, bottom: -8 }} />
            </div>
            {chips.map(([t, x, y], k) => (
              <span key={who + key + t} className={'sf-chip' + (show[who] ? ' on' : '')} style={{ left: x, top: y, background: ink, transitionDelay: show[who] ? `${k * 70}ms` : '0ms' }}>{t}</span>
            ))}
          </React.Fragment>
        ))}
        <div className={'sf-cur sf-human' + (press.human ? ' down' : '')} ref={human}>
          {pointing
            ? <svg className="hand" viewBox="0 0 24 24" width="54" height="54"><path d="M11.4929 9V4C11.4929 3.17157 10.8213 2.5 9.99289 2.5C9.16446 2.5 8.49289 3.17157 8.49289 4V14L6.18518 11.8369C5.38668 11.238 4.24541 11.4616 3.73188 12.3174C3.40149 12.8681 3.41319 13.5587 3.76205 14.0979L6.32173 18.0095C7.39715 19.6529 7.93486 20.4746 8.74311 20.9492C9.83135 21.5 10.8133 21.5 12.7773 21.5H13.4925C16.3015 21.5 17.7059 21.5 18.7148 20.8259C19.1517 20.534 19.5267 20.1589 19.8186 19.7221C20.4926 18.7131 20.4925 17.3087 20.4924 14.4997L20.4923 13.6755C20.4923 13.0472 20.4923 12.733 20.4223 12.4754C20.2362 11.7908 19.7013 11.256 19.0167 11.07C18.7592 11 18.445 11 17.8166 11C17.6 10.5 16.8 10 15.6 10C15.2 9.4 14.4 9 13.4 9Z" fill="#fff" /><path d="M11.4929 9V11.4211M11.4929 9V4C11.4929 3.17157 10.8213 2.5 9.99289 2.5C9.16446 2.5 8.49289 3.17157 8.49289 4V14L6.18518 11.8369C5.38668 11.238 4.24541 11.4616 3.73188 12.3174C3.40149 12.8681 3.41319 13.5587 3.76205 14.0979L6.32173 18.0095C7.39715 19.6529 7.93486 20.4746 8.74311 20.9492C8.82434 20.9969 8.90722 21.0417 8.99161 21.0836C9.83135 21.5 10.8133 21.5 12.7773 21.5H13.4925C16.3015 21.5 17.7059 21.5 18.7148 20.8259C19.1517 20.534 19.5267 20.1589 19.8186 19.7221C20.4926 18.7131 20.4925 17.3087 20.4924 14.4997L20.4923 13.6755C20.4923 13.0472 20.4923 12.733 20.4223 12.4754C20.2362 11.7908 19.7013 11.256 19.0167 11.07C18.7592 11 18.445 11 17.8166 11M11.4929 9C12.4245 9 12.8904 9 13.2578 9.15218C13.7479 9.35512 14.1372 9.7444 14.3403 10.2344C14.4925 10.6019 14.4926 11.0677 14.4928 11.9993L14.4929 12.3546M17.4929 13L17.4928 12.7667C17.4927 12.053 17.4927 11.6962 17.4026 11.4063C17.2071 10.7776 16.7148 10.2854 16.0861 10.0901C15.7962 10 15.4394 10 14.7257 10" fill="none" stroke="#2e2a23" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            : <svg className="arrow" viewBox="0 0 24 24" width="44" height="44"><path d="M4.5 3.2 19.6 10.4c.9.4.8 1.7-.1 2l-6.1 1.9-2.6 5.8c-.4.9-1.7.8-2-.1L3.1 4.7c-.3-.9.6-1.8 1.4-1.5Z" fill="#2e2a23" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /></svg>}
          <span>Human</span>
        </div>
        <div className={'sf-cur sf-agent' + (press.agent ? ' down' : '')} ref={agent}>
          <svg viewBox="0 0 24 24" width="44" height="44"><path d="M4.5 3.2 19.6 10.4c.9.4.8 1.7-.1 2l-6.1 1.9-2.6 5.8c-.4.9-1.7.8-2-.1L3.1 4.7c-.3-.9.6-1.8 1.4-1.5Z" fill="#E8479A" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /></svg>
          <span>Agent</span>
        </div>
      </div>
    </div>
  );
}
