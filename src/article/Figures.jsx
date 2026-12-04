import React, { useState } from 'react';

/* The six live figures for the Design Tales article (the user, 2026-12-03: the article's homepage "using
   interactive components from" the cohort-page Figma). Each redraws one of the article's illustrations (the
   1952×1820 frames in that file) as a small working piece of interface you can poke at, instead of a picture. */

function Win({ url, children, side }) {
  return (
    <div className="fg-win">
      <div className="fg-bar"><span className="fg-dots"><i /><i /><i /></span>{url && <span className="fg-url">{url}</span>}</div>
      <div className={'fg-body' + (side ? ' has-side' : '')}>{children}</div>
    </div>
  );
}

/* 1 · Prompt Engineering: the prompt and the context it carries. Pick a tag to see which part of the prompt it is. */
export function PromptFig() {
  const [on, setOn] = useState(null);
  const [more, setMore] = useState(false);
  const parts = [
    ['desc', 'Product description', 'Design a mobile app for Sonder, a travel discovery platform that helps people find unique places to stay based on how they want to feel, rather than simply where they want to go.'],
    ['ctx', 'Context', 'Unlike traditional booking platforms, Sonder focuses on personal experiences: quiet escapes, creative retreats, slow mornings by the water.'],
    ['req', 'Requirements', 'Three screens: discover, a place, and booking. Use the Sonder design system and the attached references.'],
  ];
  return (
    <div className="fg fg-prompt" data-on={on || undefined}>
      <div className="fg-agent"><span className="fg-bot" aria-hidden="true">◉</span> Agent 001</div>
      <div className="fg-tags" role="group" aria-label="Parts of the prompt">
        {parts.map(([k, label]) => (
          <button key={k} type="button" className={'fg-tag t-' + k} aria-pressed={on === k} onMouseEnter={() => setOn(k)} onMouseLeave={() => setOn(null)} onFocus={() => setOn(k)} onBlur={() => setOn(null)} onClick={() => setOn(on === k ? null : k)}>{label}</button>
        ))}
      </div>
      <div className={'fg-prompt-box' + (more ? ' more' : '')}>
        {parts.map(([k, , text]) => <p key={k} className={'p-' + k}>{text}</p>)}
        <button type="button" className="fg-more" onClick={() => setMore(!more)}>{more ? 'Show less' : 'Show more'}</button>
      </div>
      <div className="fg-called"><span className="fg-fig-dot" aria-hidden="true" />Called Figma <em>12m 56s</em></div>
    </div>
  );
}

/* 2 · Design Systems with AI: a screen built from the system. Point at a row to see the spacing it follows. */
export function SystemFig() {
  const [row, setRow] = useState(1);
  const rows = [['OF', 'Osa Fuego', 'Refund'], ['SR', 'Sam Rivera', 'Payout'], ['AO', 'Ada Obi', 'Invoice'], ['TK', 'Tunde Kola', 'Refund']];
  return (
    <div className="fg fg-system">
      <Win url="acme.co" side>
        <aside className="fg-side" aria-hidden="true">
          <small>Recents</small><span className="sk" /><span className="fg-side-on">Admin</span><span className="sk" /><span className="sk" />
          <small>Pinned</small><span className="sk" /><span className="sk" />
        </aside>
        <div className="fg-main">
          <h4>Admin Staff</h4>
          <ul onMouseLeave={() => setRow(1)}>
            {rows.map(([i, n, t], k) => (
              <li key={n} className={row === k ? 'on' : ''} onMouseEnter={() => setRow(k)} tabIndex={0} onFocus={() => setRow(k)}>
                <span className="fg-av">{i}</span><b>{n}</b><span className="fg-kind">{t}</span>
                {row === k && <span className="fg-red" aria-hidden="true"><em className="r1">16px</em><em className="r2">64px</em><em className="r3">text-sm</em></span>}
              </li>
            ))}
          </ul>
        </div>
      </Win>
    </div>
  );
}

/* 3 · Product life cycle: building is making, launching is proving. Lay the bricks a product needs to ship. */
export function ShipFig() {
  const bricks = ['Feedback', 'Research', 'Testing', 'Git', 'Iterating', 'Data', 'Pricing', 'Analytics', 'CI/CD', 'Support'];
  const [laid, setLaid] = useState(() => new Set(['Feedback', 'Testing']));
  const flip = (b) => setLaid((s) => { const n = new Set(s); n.has(b) ? n.delete(b) : n.add(b); return n; });
  return (
    <div className="fg fg-ship">
      <Win>
        <div className="fg-ship-in">
          <h4>Building is making<br />Launching is proving</h4>
          <div className="fg-wall" role="group" aria-label="What it takes to ship">
            {bricks.map((b, i) => (
              <button key={b} type="button" className={'fg-brick' + (i % 4 === 1 || i % 4 === 2 ? ' wide' : '')} aria-pressed={laid.has(b)} onClick={() => flip(b)}>{b}</button>
            ))}
          </div>
          <p className="fg-count">{laid.size} of {bricks.length} laid</p>
        </div>
      </Win>
    </div>
  );
}

/* 4 · AI literacy: what's under the hood, layer by layer. Open the stack to name each layer. */
export function StackFig() {
  const [open, setOpen] = useState(false);
  const layers = ['Your product', 'Skills & MCPs', 'Harness', 'Model'];
  return (
    <div className="fg fg-stack" data-open={open || undefined}>
      <p className="fg-words" aria-hidden="true">model harness SDK MCP context tokens skills prompts agents frameworks</p>
      <button type="button" className="fg-stack-btn" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Close the stack' : 'Open the stack'}</button>
      <div className="fg-layers" aria-label="Layers of an AI product">
        {layers.map((l, i) => <div key={l} className="fg-layer" style={{ '--i': i }}><span className="fg-slab" /><b>{l}</b></div>)}
      </div>
    </div>
  );
}

/* 5 · Motion: the same movement on six curves. Point at one (or tap it) to play it. */
export function MotionFig() {
  const curves = [['Linear', 'linear', 'M0 100 L100 0'], ['Ease', 'cubic-bezier(.25,.1,.25,1)', 'M0 100 C25 90 25 0 100 0'], ['Ease-in', 'cubic-bezier(.42,0,1,1)', 'M0 100 C42 100 100 0 100 0'],
    ['Ease-out', 'cubic-bezier(0,0,.58,1)', 'M0 100 C0 100 58 0 100 0'], ['Ease-in-out', 'cubic-bezier(.42,0,.58,1)', 'M0 100 C42 100 58 0 100 0'], ['Ease-out expo', 'cubic-bezier(.16,1,.3,1)', 'M0 100 C16 0 30 0 100 0']];
  const [play, setPlay] = useState(null);
  return (
    <div className="fg fg-motion">
      <h4>Motion is <span>the transfer of</span><br />visual energy over time</h4>
      <div className="fg-curves">
        {curves.map(([name, ease, d]) => (
          <button key={name} type="button" className={'fg-curve' + (play === name ? ' play' : '')} style={{ '--ease': ease }} onMouseEnter={() => setPlay(name)} onFocus={() => setPlay(name)} onClick={() => setPlay(play === name ? null : name)} onMouseLeave={() => setPlay(null)}>
            <svg viewBox="-6 -6 112 112" aria-hidden="true"><path d={d} /></svg>
            <span className="fg-runner" aria-hidden="true"><i /></span>
            <span className="fg-cname">{name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* 6 · Design better with AI: direct the type. The toolbar really sets the specimen. */
export function TypeFig() {
  const [bold, setBold] = useState(false);
  const [ital, setItal] = useState(false);
  const [track, setTrack] = useState(-0.4);
  const colours = ['#2E8BFF', '#111111', '#E2552B', '#1FB866'];
  const [c, setC] = useState(0);
  return (
    <div className="fg fg-type">
      <div className="fg-spec" style={{ '--c': colours[c], fontWeight: bold ? 700 : 400, fontStyle: ital ? 'italic' : 'normal', letterSpacing: track / 16 + 'em' }}>
        <span className="fg-xh" aria-hidden="true"><em>x-height</em></span>
        <span className="fg-word">Aug</span>
        <span className="fg-kern" aria-hidden="true">kerning {track > 0 ? '+' : ''}{track.toFixed(1)}px</span>
      </div>
      <div className="fg-tools" role="toolbar" aria-label="Type controls">
        <button type="button" aria-pressed={bold} onClick={() => setBold(!bold)} title="Bold"><b>B</b></button>
        <button type="button" aria-pressed={ital} onClick={() => setItal(!ital)} title="Italic"><i>I</i></button>
        <button type="button" onClick={() => setTrack((t) => Math.max(-2, +(t - 0.4).toFixed(1)))} title="Tighter">−</button>
        <button type="button" onClick={() => setTrack((t) => Math.min(2, +(t + 0.4).toFixed(1)))} title="Looser">+</button>
        <button type="button" className="fg-swatch" style={{ '--c': colours[c] }} onClick={() => setC((c + 1) % colours.length)} title="Colour"><span /></button>
      </div>
    </div>
  );
}
