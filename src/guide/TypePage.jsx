import React, { useEffect } from 'react';
import { Roll, Words } from '../article/Article.jsx';
import './guide.css';
import '../article/article.css';
import SiteTop from '../article/SiteTop.jsx';
import { HugeiconsIcon } from '@hugeicons/react';
import { Message01Icon, Image01Icon, Video01Icon, Mic01Icon, SourceCodeIcon } from '@hugeicons/core-free-icons';
import { INTROS } from './intros.js';
import CursorPath from './CursorPath.jsx';
import CursorArt from './CursorArt.jsx';
import { SiteFooter } from '../newsletter/Signup.jsx';

// A book that is also an agent skill offers it under the byline. One line to paste into any AI chat or agent, with
// a copy button at its edge (the user, 2026-12-07: "let the skill prompt be one simple line with a copy button at the
// edge"). The file itself and the zip stay one click away underneath.
function SkillCard({ skill }) {
  const [copied, setCopied] = React.useState(false);
  // the user, 2026-12-07: "i want them to use the skill by running an npx command", "this particular skill is just for
  // cursors", then "let the skills just be my paul-elite and then /": each skill has its own GitHub repo under
  // paul-elite, named after the skill (github.com/paul-elite/better-cursors holds a copy of public/skills/…/SKILL.md;
  // push the same edit there when the skill changes).
  const line = `npx skills add paul-elite/${skill.md.split('/').slice(-2)[0]}`;
  const copy = () => navigator.clipboard?.writeText(line).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); });
  return (
    // the user, 2026-12-07: "remove the extra context bundled with the skill prompt, everything else in its div, move
    // the title above to become a normal text": a plain line of text, then the box with only the command and Copy
    <section className="bk-skill-wrap" aria-label="Use it as a skill">
      <p className="bk-skill-lead">Use it as a skill</p>
      <div className="bk-skill">
        <div className="bk-skill-cmd"><code>{line}</code><button type="button" onClick={copy} className={copied ? 'is-copied' : undefined} aria-label="Copy the command" aria-live="polite">{copied && <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}<Roll>{copied ? 'Copied' : 'Copy'}</Roll></button></div>
      </div>
    </section>
  );
}

// "On this page", fixed at the top left (the user, 2026-12-07: "lets have a page nav by the left top"), after
// interfaces.dev's sidebar: each section with a short tick, the one being read darker with a longer tick; a click
// scrolls to it. Hidden where there is no room beside the article.
// while scrolling, each section lights up in its own brand colour at full saturation (the user, 2026-12-07)
const NAV_COLOURS = ['#FBA523', '#FF4D8C', '#FE5722', '#00AC3A', '#008FFF', '#9976F2'];
function PageNav({ sections }) {
  const items = sections.map((sec, n) => ({ id: `bk-${n}`, label: sec.chapter })).filter((x) => x.label);
  const [on, setOn] = React.useState(items[0]?.id);
  const gliding = React.useRef(false);
  useEffect(() => {
    let raf = 0;
    const pick = () => {
      raf = 0;
      let cur = items[0]?.id;
      for (const it of items) { const el = document.getElementById(it.id); if (el && el.getBoundingClientRect().top < 160) cur = it.id; }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = items[items.length - 1]?.id;
      setOn(cur);
    };
    // the colours only while the page glides after a click in the nav, not on ordinary scrolling (the user, 2026-12-07):
    // each section flashes its colour as the page passes it, then the highlight settles on the chosen one
    let idle = 0;
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(pick);
      if (gliding.current) { clearTimeout(idle); idle = setTimeout(() => { gliding.current = false; document.documentElement.removeAttribute('data-scrolling'); }, 90); }
    };
    pick();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); clearTimeout(idle); document.documentElement.removeAttribute('data-scrolling'); };
  }, [sections]);
  const go = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id); if (!el) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const to = el.getBoundingClientRect().top + window.scrollY - 110;
    if (!smooth) { window.scrollTo({ top: to, behavior: 'instant' }); return; }
    // our own quick glide (the user, 2026-12-07: "faster still"): about 0.4s whatever the distance, eased in and out
    gliding.current = true; document.documentElement.setAttribute('data-scrolling', '');
    const html = document.documentElement, prevSB = html.style.scrollBehavior; html.style.scrollBehavior = 'auto';   // the page's smooth scrolling off while we glide
    const from = window.scrollY, d = to - from, dur = Math.min(460, 260 + Math.abs(d) * 0.02), t0 = performance.now();
    const io = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
    // instant steps, so the page's own smooth scrolling does not fight the glide
    const step = (now) => { const u = Math.max(0, Math.min(1, (now - t0) / dur)); window.scrollTo({ top: from + d * io(u), behavior: 'instant' }); if (u < 1) requestAnimationFrame(step); else html.style.scrollBehavior = prevSB; };
    requestAnimationFrame(step);
    history.replaceState(null, '', `#${id}`);
  };
  return (
    <nav className="pn" aria-label="On this page">
      <ul>
        {items.map((it, i) => (
          <li key={it.id}><a href={`#${it.id}`} onClick={(e) => go(e, it.id)} aria-current={on === it.id ? 'location' : undefined} style={{ '--c': NAV_COLOURS[i % NAV_COLOURS.length] }}>{it.label}</a></li>
        ))}
      </ul>
    </nav>
  );
}

// before and after as tabs (the user, 2026-12-07: "the before and after should be tab based"): one example, two tabs;
// switching restarts the sequence from the top
function BeforeAfter({ items }) {
  const [on, setOn] = React.useState(0);
  // one highlight slides between the tabs (the user, 2026-12-07: "fluid, one element translating and a little gooey"):
  // its leading edge leaves first and the trailing edge catches up, so it stretches on the way and settles as a pill
  const tabsRef = React.useRef(null);
  const [pill, setPill] = React.useState(null);
  const prev = React.useRef(0);
  React.useLayoutEffect(() => {
    const place = () => {
      const box = tabsRef.current; if (!box) return;
      const b = box.querySelectorAll('.ba-tab')[on]; if (!b) return;
      const fwd = on >= prev.current;
      setPill({ l: b.offsetLeft, r: box.clientWidth - b.offsetLeft - b.offsetWidth, fwd });
      prev.current = on;
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [on]);
  const cur = items[on];
  const move = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const n = (on + (e.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length;
    setOn(n); e.currentTarget.parentElement.children[n].focus();
  };
  return (
    // laid out like interfaces.dev's skill pages (the user, 2026-12-07): one card, the example on top, and a small
    // Before / After pill centred in a grey strip along the bottom
    <section className="ba" aria-label="The same sequence without and with the skill">
      <div className="ba-stage" role="tabpanel" id="ba-panel" aria-labelledby={`ba-tab-${on}`}>
        <CursorPath key={cur.kind} kind={cur.kind} />
      </div>
      <div className="ba-foot">
        <div className="ba-tabs" role="tablist" aria-label="Without and with the skill" ref={tabsRef}>
          {pill && <span className={'ba-pill' + (pill.fwd ? ' fwd' : ' back')} aria-hidden="true" style={{ left: pill.l, right: pill.r }} />}
          {items.map((b, i) => (
            <button key={b.kind} type="button" role="tab" id={`ba-tab-${i}`} aria-selected={i === on} aria-controls="ba-panel" tabIndex={i === on ? 0 : -1} onClick={() => setOn(i)} onKeyDown={move} className="ba-tab" aria-label={b.tab}>{b.short}</button>
          ))}
        </div>
      </div>
    </section>
  );
}

// CSS, colour coded (the user, 2026-12-07: "let the code blocks be color coded"): selectors, properties, numbers,
// functions and keywords, colours and comments each get a brand colour (article.css .tk-*)
const VALUE_RE = /(#[0-9a-fA-F]{3,8}\b)|(-?(?:\d*\.)?\d+(?:px|ms|deg|%|s|em|rem)?)|([a-z-]+)(?=\()|\b(ease-out|ease-in-out|ease-in|ease|linear|none|auto|pointer|default|text|grab|grabbing|crosshair|absolute|relative|inherit|initial)\b/g;
function tokValue(v, key) {
  const out = []; let last = 0, m; VALUE_RE.lastIndex = 0;
  while ((m = VALUE_RE.exec(v))) {
    if (m.index > last) out.push(v.slice(last, m.index));
    const cls = m[1] ? 'tk-col' : m[2] ? 'tk-num' : m[3] ? 'tk-fn' : 'tk-kw';
    out.push(<span key={key + '-' + m.index} className={cls}>{m[0]}</span>);
    last = m.index + m[0].length;
  }
  if (last < v.length) out.push(v.slice(last));
  return out;
}
function tokDecls(text, key) {
  const out = []; const re = /([a-z-]+)(\s*:\s*)([^;{}]*)/g; let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(<span key={key + 'p' + last} className="tk-pun">{text.slice(last, m.index)}</span>);
    out.push(<span key={key + 'k' + m.index} className="tk-prop">{m[1]}</span>, <span key={key + 'c' + m.index} className="tk-pun">{m[2]}</span>, ...tokValue(m[3], key + 'v' + m.index));
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(<span key={key + 'e'} className="tk-pun">{text.slice(last)}</span>);
  return out;
}
function highlightCss(code) {
  return code.split('\n').map((line, li) => {
    const parts = line.split(/(\/\*.*?\*\/)/);
    const body = parts.map((part, pi) => {
      const key = li + '-' + pi;
      if (/^\/\*.*\*\/$/.test(part)) return <span key={key} className="tk-com">{part}</span>;
      const brace = part.indexOf('{');
      if (brace >= 0) return [<span key={key + 's'} className="tk-sel">{part.slice(0, brace)}</span>, <span key={key + 'b'} className="tk-pun">{'{'}</span>, ...tokDecls(part.slice(brace + 1), key)];
      if (/^\s*[a-z-]+\s*:/.test(part)) { const ind = part.match(/^\s*/)[0]; return [ind, ...tokDecls(part.slice(ind.length), key)]; }
      return <span key={key} className="tk-pun">{part}</span>;
    });
    return <React.Fragment key={li}>{body}{li < code.split('\n').length - 1 ? '\n' : null}</React.Fragment>;
  });
}

// the whole skill, as interfaces.dev shows a skill's file (the user, 2026-12-07): a header with the path, the start of
// the file fading out, and View file
function SkillFile({ skill }) {
  const [text, setText] = React.useState('');
  useEffect(() => { fetch(skill.md).then((r) => (r.ok ? r.text() : '')).then(setText).catch(() => {}); }, [skill.md]);
  if (!text) return null;
  const head = text.split('\n').slice(0, 16).join('\n');
  return (
    <section className="sf-file" aria-label="The skill's file">
      <p>If you would like to see the whole skill, here is the full file.</p>
      <div className="sf-card">
        <div className="sf-bar"><svg viewBox="0 0 20 16" width="18" height="15" aria-hidden="true"><rect x=".75" y=".75" width="18.5" height="14.5" rx="3" fill="none" stroke="currentColor" strokeWidth="1.3" /><path d="M4 11V5l2.5 3L9 5v6M13.5 5v6m-2-2 2 2 2-2" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg><code>skills/{skill.name}/SKILL.md</code></div>
        <pre className="sf-text"><code>{head}</code></pre>
        <a className="sf-view" href={skill.md} target="_blank" rel="noopener noreferrer"><Roll>View file</Roll> <span aria-hidden="true">↗</span></a>
      </div>
    </section>
  );
}

// long code folds (the user, 2026-12-07: "the code should not be more than a given number of lines else control it with a
// progressive blur and a show more button"): past MAX_LINES the block is cut at that height under a blur that thickens
// towards the edge, with Show more; open, it runs to full height and the button reads Show less
const MAX_LINES = 8;
function Fold({ lines, lineHeight, pad, children }) {
  // one layout in both states (2026-12-07, the user: "why does it jerk"): the button always floats in the same spot over
  // the bottom, its room is always reserved, the fade is an overlay that fades, and only the height animates, from the
  // folded height to the full height measured at the moment of the click
  const long = lines > MAX_LINES;
  const [open, setOpen] = React.useState(false);
  const inner = React.useRef(null);
  const [full, setFull] = React.useState(null);
  const shut = MAX_LINES * lineHeight + pad + 28;
  if (!long) return children;
  const toggle = () => { if (inner.current) setFull(inner.current.scrollHeight); setOpen((v) => !v); };
  return (
    <div className={'fold' + (open ? ' open' : '')}>
      <div className="fold-body" ref={inner} style={{ maxHeight: open ? (full || 2000) : shut }}>{children}</div>
      <div className="fold-fade" aria-hidden="true" />
      <button type="button" className="fold-btn" aria-expanded={open} onClick={toggle}><Roll>{open ? 'Show less' : 'Show more'}</Roll></button>
    </div>
  );
}

// small cursors inside sentences (2026-12-07, the user: "small versions of the cursor being spoken about infused in
// between the text"): {cur:name} in the copy becomes the cursor's own picture, sized to the text
function rich(text) {
  if (typeof text !== 'string' || !text.includes('{cur:')) return text;
  return text.split(/(\{cur:[a-z-]+\})/).map((part, i) => {
    const m = part.match(/^\{cur:([a-z-]+)\}$/);
    return m ? <img key={i} className="ic-cur" src={`/cursors/${m[1]}.svg?v=7`} alt="" aria-hidden="true" draggable={false} /> : part;
  });
}

// Custom cursors made by other people (2026-12-07, the user: "try to get some custom cursors from the internet as
// examples"): openly licensed sets, credited, in public/cursors/custom. A set with known hotspots shows them as pink
// dots. They are pictures, not buttons, so the page keeps the arrow over them.
function CursorGallery({ sets }) {
  return (
    <figure className="bk-fig cgal">
      {sets.map((s) => (
        <div key={s.name} className="cgal-row">
          <div className="cgal-cur">
            {s.files.map((f) => (
              <span key={f.file} className="cgal-tile">
                <img src={`/cursors/custom/${f.file}`} width="48" height="48" alt={`${s.name}: ${f.label}`} draggable={false} />
                {f.hot && <i className="cgal-hot" style={{ left: `${(f.hot[0] / 32) * 100}%`, top: `${(f.hot[1] / 32) * 100}%` }} />}
              </span>
            ))}
          </div>
          <figcaption className="cgal-cap"><a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a> by {s.by} · {s.licence}{s.hotNote && <span className="cgal-note"> · {s.hotNote}</span>}</figcaption>
        </div>
      ))}
    </figure>
  );
}

// The cursor states as a grid (the user, 2026-12-07: "let the cursors be in a grid, and then you can click on one to
// get its context on the pane by the side"). Every cursor is a tile; the one picked shows its picture large, its CSS
// value, what it says and when to use it in a pane beside the grid (below it on phones). Hovering a tile wears the
// real cursor; arrow keys are not needed, each tile is a button.
function CursorGrid({ kinds }) {
  const tiles = kinds.flatMap((k) => (k.cursors || [k.cursor]).map((c) => ({ c, k })));
  const [pick, setPick] = React.useState(tiles[0].c);
  const cur = tiles.find((t) => t.c === pick) || tiles[0];
  // on phones (the user, 2026-12-07) the description is a white card under the grid, tied to the chosen tile by a stroke:
  // the tile and the card share an outline and a line runs from the tile's foot into the card
  const root = React.useRef(null);
  const [tie, setTie] = React.useState(null);
  React.useLayoutEffect(() => {
    const measure = () => {
      const box = root.current; if (!box) return;
      if (!window.matchMedia('(max-width: 640px)').matches) { setTie(null); return; }
      const tile = box.querySelector('.cg-tile[aria-pressed="true"]'), pane = box.querySelector('.cg-pane'), grid = box.querySelector('.cg-grid');
      if (!tile || !pane || !grid) return;
      // the line starts under the grid, in the chosen tile's column, so it never crosses the other cursors
      const b = box.getBoundingClientRect(), t = tile.getBoundingClientRect(), g = grid.getBoundingClientRect(), p = pane.getBoundingClientRect();
      setTie({ x: t.left + t.width / 2 - b.left, top: g.bottom - b.top + 6, h: p.top - g.bottom - 6 });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [pick]);
  return (
    <div className="cg" ref={root}>
      {tie && tie.h > 0 && <span className="cg-tie" aria-hidden="true" style={{ left: tie.x, top: tie.top, height: tie.h }}><i /></span>}
      <ul className="cg-grid">
        {tiles.map(({ c }) => (
          <li key={c}>
            <button type="button" className="cg-tile" aria-pressed={c === pick} aria-label={c} onClick={() => setPick(c)} title={`cursor: ${c}`}>
              <span className="cg-art"><CursorArt name={c} /></span>
            </button>
          </li>
        ))}
      </ul>
      {/* the pane rides down beside the grid while it scrolls (2026-12-07): the wrap is as tall as the grid */}
      <div className="cg-pane-wrap">
      <aside className="cg-pane" aria-live="polite">
        {/* (2026-12-07, the user: no names on the grid; the cursor's name is the pane's title) */}
        <h3 className="bk-name">{curLabel(cur.c)}</h3>
        <p className="bk-desc">{rich(cur.k.note)}</p>
        <p className="bk-use"><strong>{cur.k.label || 'When:'}</strong> {rich(cur.k.use)}</p>
        {/* (2026-12-07, the user: "cursor: grabbing should be specified as css under") */}
        {/* inline, the way interfaces.dev's cheat sheet sets CSS in a sentence (the user, 2026-12-07) */}
        <p className="cg-css-line"><code className="ic">{highlightCss(`cursor: ${cur.c};`)}</code></p>
      </aside>
      </div>
    </div>
  );
}

// compass letters in cursor names read as capitals: EW-resize, NESW-resize (the user, 2026-12-07). Only where the name
// is shown as a word; CSS stays lowercase, as it must be written.
const curLabel = (c) => String(c).replace(/^(nesw|nwse|ns|ew|ne|nw|se|sw|n|s|e|w)-/, (m) => m.toUpperCase());

export const EMPTIED = {
  typography: { title: 'Directing Type', date: '15 October 2026' },
  'ai-literacy': { title: 'AI Literacy', date: '15 October 2026' },
  color: { title: 'Color', date: '4 December 2026' },
  motion: { title: 'Motion', date: '4 December 2026' },
  'prompt-engineering': { title: 'Prompt Engineering', date: '6 December 2026' },
  cursors: { title: 'Better Cursors', date: '30 November 2026' },
};

export default function TypePage({ slug = 'typography' }) {
  const { title, date } = EMPTIED[slug];
  const intro = INTROS[slug];
  useEffect(() => { document.title = `${title} · Design Tales`; }, [title]);
  return (
    <main className="ar dt">
      <SiteTop />
      {intro?.sections && <PageNav sections={intro.sections} />}
      <div className="ar-wrap">
        <article className="ar-article dt-article tp-article">
          <p className="gd-kicker">Field guide</p>
          <h1 className="ar-title gd-title" aria-label={title}><span aria-hidden="true"><Words text={title} /></span></h1>
          <span className="ar-date dt-by"><a href="https://x.com/elitethedev" className="dt-author" aria-label="Paul Elite on X, @elitethedev">
            <span className="dt-face" aria-hidden="true">
              <img src="/brand/paul.jpg" alt="" width="24" height="24" />
              <span className="dt-x"><svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2Z" /></svg></span>
            </span>
            <Roll alt="@elitethedev">Paul Elite</Roll>
          </a><span className="dt-date">{date}</span></span>
          {intro?.skill && <SkillCard skill={intro.skill} />}
          {intro?.beforeAfter && <BeforeAfter items={intro.beforeAfter} />}
          {intro && (intro.sections || [intro]).map((sec, n) => (
            <section key={sec.chapter} className="bk" aria-labelledby={`bk-${n}`}>
              <h2 id={`bk-${n}`} className="bk-h">{sec.chapter}</h2>
              {(sec.lead || []).map((p) => (typeof p === 'string' ? <p key={p.slice(0, 32)}>{rich(p)}</p> : <figure key={p.fig} className="bk-fig bk-fig-lead"><CursorPath kind={p.fig} /></figure>))}
              {sec.kinds && sec.grid && <CursorGrid kinds={sec.kinds} />}
              {sec.gallery && <CursorGallery sets={sec.gallery} />}
              {/* (2026-12-07, the user: "make the examples have more surface area, extract those text and make them
                  regular text") a section with moving examples reads as prose: each step is a large example on its
                  own, then its title, note and takeaway as ordinary article text */}
              {sec.kinds && !sec.grid && (sec.prose || sec.kinds.some((k) => k.path)) && (
                <div className="bk-flow">
                  {sec.kinds.map((k) => (
                    <div key={k.name} className="bk-step">
                      {(k.path || k.cursor) && (
                        <figure className={'bk-fig' + (k.path ? '' : ' bk-fig-art')}>
                          {k.path ? <CursorPath kind={k.path} /> : <span className="bk-fig-cur">{(k.cursors || [k.cursor]).map((c) => <CursorArt key={c} name={c} />)}</span>}
                        </figure>
                      )}
                      <h3 className="bk-step-h">{k.name}</h3>
                      {k.pre && <p>{rich(k.pre)}</p>}
                      {/* where each cursor clicks (the user, 2026-12-07: "what is a hotspot") */}
                      {k.hot && (
                        <figure className="bk-fig cgal hs">
                          <div className="cgal-cur hs-row">
                            {k.hot.map(([c, hx, hy, where]) => (
                              <span key={c} className="hs-item">
                                <span className="cgal-tile hs-tile"><img src={`/cursors/${c}.svg?v=7`} width="56" height="56" alt={`${c} cursor`} draggable={false} /><i className="cgal-hot" style={{ left: `${hx * 100}%`, top: `${hy * 100}%` }} /></span>
                                <small>{where}</small>
                              </span>
                            ))}
                          </div>
                        </figure>
                      )}
                      <p>{rich(k.note)}{k.code && <> <code className="ic">{k.code}</code></>}</p>
                      {k.css && <Fold lines={k.css.split('\n').length} lineHeight={21.45} pad={16}><pre className="bk-pre"><code>{highlightCss(k.css)}</code></pre></Fold>}
                      <p>{k.label !== '' && <><strong className="bk-step-l">{k.label || 'Use it for:'}</strong> </>}{rich(k.use)}</p>
                    </div>
                  ))}
                </div>
              )}
              {sec.kinds && !sec.grid && !sec.prose && !sec.kinds.some((k) => k.path) && (
                <ul className="bk-kinds">
                  {sec.kinds.map((k) => {
                    const wide = k.swatches || k.code || k.sample || k.path || (k.cursors && k.cursors.length > 2);
                    const bare = !wide && !k.font && !k.icon && !k.cursor;   // a card with words only
                    return (
                      <li key={k.name} className={'bk-kind' + (wide ? ' bk-wide' : '') + (bare ? ' bk-bare' : '')}>
                        {!bare && <span className="bk-art" aria-hidden={k.cursor ? undefined : 'true'} title={k.cursor ? `cursor: ${k.cursor}` : undefined}>
                          {k.path && <CursorPath kind={k.path} />}
                          {k.cursor && (k.cursors && k.cursors.length > 2
                            ? <span className="bk-cur-row">{k.cursors.map((c) => <span key={c} className="bk-cur" title={`cursor: ${c}`}><span className="bk-cur-art"><CursorArt name={c} /></span><small>{curLabel(c)}</small></span>)}</span>
                            : <span className="bk-cur"><span className="bk-cur-art">{(k.cursors || [k.cursor]).map((c) => <CursorArt key={c} name={c} />)}</span><small>{curLabel(k.cursor)}</small></span>)}
                          {k.font && <span style={{ fontFamily: k.font, fontWeight: k.weight || 400, letterSpacing: k.spacing || 0 }}>{k.sample}</span>}
                          {k.icon && <HugeiconsIcon icon={ICONS[k.icon][0]} size={30} color={ICONS[k.icon][1]} strokeWidth={1.6} />}
                          {k.swatches && <span className="bk-swatches">{k.swatches.map((c, i) => <i key={i} style={{ background: c }} title={c} />)}</span>}
                          {k.sample && typeof k.sample === 'object' && <span className="bk-sample" style={{ color: k.sample.fg, background: k.sample.bg }}>Aa <small>Read me on a sunny day</small></span>}
                          {k.code && <Fold lines={k.code.split('\n').length} lineHeight={22.4} pad={14}><code className="bk-code">{k.code}</code></Fold>}
                        </span>}
                        <div>
                          <h3 className="bk-name">{k.name}</h3>
                          <p className="bk-desc">{rich(k.note)}</p>
                          <p className="bk-use">{k.label !== '' && <><strong>{k.label || 'Use it for:'}</strong> </>}{rich(k.use)}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              {sec.close && <p className="bk-end">{rich(sec.close)}</p>}
              {sec.refs && (
                <div className="bk-refs">
                  <p className="bk-refs-label">Reference</p>
                  <ul>
                    {sec.refs.map((r) => (
                      <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer">{r.title}</a>{r.by && <> by {r.by}</>}{r.note && <span>. {r.note}</span>}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          ))}
          {intro?.skill && <SkillFile skill={intro.skill} />}
          {/* the cohort, in the letter-for-your-boss card's styling (the user, 2026-12-07) */}
          {intro?.cta && (
            <section className="dt-boss" aria-labelledby="tp-cta">
              <h2 id="tp-cta">{intro.cta.title}</h2>
              <p>{intro.cta.text}</p>
              <a href={intro.cta.href} className="dt-btn white"><Roll>{intro.cta.button}</Roll></a>
            </section>
          )}
          <SiteFooter source={'page_' + slug} />
        </article>
      </div>
    </main>
  );
}
