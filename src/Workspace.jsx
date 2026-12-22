import Logo from './Logo.jsx';
import NavIcon from './NavIcon.jsx';
import { navArt, readNavLook, NAV_COLOUR } from './navArt.js';
import ItemCard from './ItemCard.jsx';
import { openMenu } from './ContextMenu.jsx';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import { SidebarLeftIcon } from '@hugeicons/core-free-icons';
import { WORKSPACE } from './data.js';

/* ==========================================================================
   Magazine workspace shell (Figma "Cohort" file, Page 1).
   Three columns: a 260px left rail (brand, links, reading meta, preferences),
   a 600px reading column under a top bar, and a 260px inspector rail.
   ========================================================================== */

// Icons exported from the Figma file, at their native sizes.
const WS_ICONS = {
  'square-equal': 16, type: 15, clock: 15, settings: 15, search: 12.1638, 'more-vertical': 20, chevron: 18,
};
export function WsIcon({ name, className = '' }) {
  const s = WS_ICONS[name];
  return <img className={'ws-ic ' + className} src={`/ws/${name}.svg`} width={s} height={s} alt="" aria-hidden="true" />;
}

export function Brand() {
  return (
    <a href="/" className="ws-brand" aria-label={`${WORKSPACE}, home`}>
      <Logo height={36} />
    </a>
  );
}

function load(key, fallback) {
  try { const raw = localStorage.getItem(key); if (raw) return JSON.parse(raw); } catch (e) { /* storage unavailable */ }
  return fallback;
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
}

/* Close a popover on outside press or Escape. */
function useDismiss(open, ref, onClose) {
  useEffect(() => {
    if (!open) return undefined;
    const down = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    const key = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key); };
  }, [open, ref, onClose]);
}

/* ---------- Reading meta: icon + text rows at the foot of a rail ---------- */
export function Meta({ rows }) {
  if (!rows?.length) return null;
  return (
    <ul className="ws-meta">
      {rows.map((r) => (
        <li key={r.text}><WsIcon name={r.icon} /><span>{r.text}</span></li>
      ))}
    </ul>
  );
}

/* ---------- Left rail ---------- */
export function LeftRail({ groups, meta, prefs, foot, tail, open, onClose, slim, onSlim }) {
  const [look, setLook] = useState(readNavLook);
  useEffect(() => { const on = (e) => setLook(e.detail); window.addEventListener('dt-nav-look', on); return () => window.removeEventListener('dt-nav-look', on); }, []);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const prefsRef = useRef(null);
  useDismiss(prefsOpen, prefsRef, () => setPrefsOpen(false));

  const pick = (fn) => (e) => { fn(e); onClose?.(); };

  // one plain pill sits behind the selected link and slides to the next: no blur, no shadow (the user, 2026-12-21)
  const groupsRef = useRef(null);
  const [pill, setPill] = useState(null);
  const currentKey = groups.flatMap((g) => g.items).find((it) => it.current)?.key ?? null;
  const pillColour = NAV_COLOUR[groups.flatMap((g) => g.items).find((it) => it.current)?.art] || null;
  useLayoutEffect(() => {
    const box = groupsRef.current; if (!box) return;
    const place = () => {
      const on = box.querySelector('.ws-link.on');
      if (!on) { setPill(null); return; }
      const a = box.getBoundingClientRect(), b = on.getBoundingClientRect();
      setPill({ x: b.left - a.left, y: b.top - a.top + box.scrollTop, w: b.width, h: b.height });
    };
    place();
    const ro = new ResizeObserver(place); ro.observe(box);
    return () => ro.disconnect();
  }, [currentKey, groups.map((g) => g.items.length).join()]);

  const art = (it) => navArt(it.art, it.current ? (look === 'none' ? 'less' : look) : 'rest');
  const link = (it, toc) => (
    <button
      key={it.key}
      type="button"
      className={'ws-link' + (it.current ? ' on' : '') + (it.key === currentKey ? ' lead' : '')}
      aria-current={it.current ? (toc ? 'location' : 'page') : undefined}
      onClick={pick(it.onClick)}
      onContextMenu={it.menu ? (e) => openMenu(e, it.menu.map((m) => (m === '-' ? m : { ...m, onSelect: () => { m.onSelect(); onClose?.(); } }))) : undefined}
      title={it.label}
    >
      {/* the user's own icons where they drew one, in the look picked in Settings; folded, there are always icons */}
      {it.icon && !(look === 'none' && !slim) && (art(it)
        ? <>
            <span className="ws-link-ic ws-art ws-art-main" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art(it) }} />
            {/* dark mode with More colour shows every item in colour, not only the selected one (the user, 2026-12-22) */}
            {look === 'more' && !it.current && NAV_COLOUR[it.art] && <span className="ws-link-ic ws-art ws-art-dark" aria-hidden="true" dangerouslySetInnerHTML={{ __html: navArt(it.art, 'more') }} />}
          </>
        : <NavIcon icon={it.icon} solid={!!it.current} />)}
      <span className="ws-link-text">{it.label}</span>
      {it.count !== undefined && <span className="ws-count">{it.count}</span>}
    </button>
  );

  return (
    <nav className={'ws-rail ws-left' + (open ? ' open' : '') + (pill ? ' has-pill' : '')} aria-label="Workspace">
      <div className="ws-rail-top">
        <div className="ws-rail-head">
          <Brand />
          {onSlim && (
            <button type="button" className="ws-fold" aria-expanded={!slim} aria-label={slim ? 'Expand the sidebar' : 'Collapse the sidebar'} title={slim ? 'Expand' : 'Collapse'} onClick={onSlim}>
              <HugeiconsIcon icon={SidebarLeftIcon} size={18} color="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false" />
            </button>
          )}
        </div>
        <div className="ws-groups" ref={groupsRef}>
          {pill && <i className="ws-pill" aria-hidden="true" style={{ width: pill.w, height: pill.h, transform: `translate(${pill.x}px, ${pill.y}px)`, ...(look === 'more' && pillColour ? { '--pill-c': pillColour } : {}) }} />}
          {groups.map((g) => (
            <div className="ws-group" key={g.label} role="group" aria-label={g.label}>
              {g.showLabel && <span className="ws-group-label">{g.label}</span>}
              {g.items.length === 0 && g.empty && <p className="ws-group-empty">{g.empty}</p>}
              {g.items.map((it) => link(it, g.toc))}
            </div>
          ))}
        </div>
      </div>

      {(meta?.length > 0 || prefs || foot) && <div className="ws-rail-foot">
        {tail && <div className="ws-rail-tail">{link(tail)}</div>}
        {foot}
        {meta?.length > 0 && <Meta rows={meta} />}
        {prefs && <div className="ws-prefs-wrap" ref={prefsRef}>
          {prefsOpen && <div className="ws-pop" role="dialog" aria-label="Preferences">{prefs}</div>}
          <button type="button" className="ws-prefs" aria-expanded={prefsOpen} onClick={() => setPrefsOpen((v) => !v)}>
            <WsIcon name="settings" />Preferences
          </button>
        </div>}
      </div>}
    </nav>
  );
}

/* ---------- Top bar: back pill, breadcrumb, search trigger ---------- */
export function TopBar({ canBack, onBack, crumbs, onSearch, onMenu, onSettings, settingsOpen }) {
  return (
    <header className="ws-top">
      <div className="ws-top-left">
        <button type="button" className="ws-menu" aria-label="Open navigation" onClick={onMenu}><WsIcon name="square-equal" /></button>
        {/* always there, resting when there's nowhere to go back to, so nothing beside it shifts (the user, 2026-12-21) */}
        <button type="button" className="ws-back" onClick={onBack} disabled={!canBack}>
          <WsIcon name="chevron" className="ws-back-ic" />Back
        </button>
        {crumbs.length > 0 && <ol className="ws-crumbs" aria-label="Breadcrumb">
          {crumbs.map((c, i) => (
            <li key={c.label + i}>
              {i > 0 && <span className="ws-sep" aria-hidden="true">/</span>}
              {c.onClick
                ? <button type="button" onClick={c.onClick}>{c.label}</button>
                : <span aria-current="page">{c.label}</span>}
            </li>
          ))}
        </ol>}
      </div>
      <button type="button" id="search" className="ws-search-trigger" aria-haspopup="dialog" onClick={onSearch}>
        <WsIcon name="search" />
        <span>Search anything here...</span>
        <kbd aria-hidden="true">/</kbd>
      </button>
      <TopRight onSettings={onSettings} open={settingsOpen} />
    </header>
  );
}

/* ---------- Search: frosted layer, recent searches, grouped results ---------- */
const RECENT_KEY = 'cohort-recent-searches';

// the part of a name that matches what was typed, marked (the user, 2026-12-22: "highlight matching text")
export function hit(text, term) {
  const t = (term || '').trim();
  if (!t || typeof text !== 'string') return text;
  const at = text.toLowerCase().indexOf(t.toLowerCase());
  if (at < 0) return text;
  return <>{text.slice(0, at)}<mark className="ws-hit">{text.slice(at, at + t.length)}</mark>{text.slice(at + t.length)}</>;
}

export function SearchOverlay({ open, onClose, index, onPick }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(-1);
  const [recent, setRecent] = useState(() => load(RECENT_KEY, []));
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const layerRef = useRef(null);
  // the card grows and shrinks to its results, easing in and out, instead of jumping (the user, 2026-12-22)
  const boxRef = useRef(null), boxAnim = useRef(null), boxH = useRef(null);
  useLayoutEffect(() => {
    const box = boxRef.current; if (!box) return;
    const running = boxAnim.current?.playState === 'running';
    const from = box.getBoundingClientRect().height; // mid-animation, this is where it is now
    boxAnim.current?.cancel();
    const to = box.getBoundingClientRect().height, was = boxH.current ?? to;
    boxH.current = to;
    const start = running ? from : was;
    boxAnim.current = null;
    if (Math.abs(start - to) < 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    boxAnim.current = box.animate([{ height: start + 'px' }, { height: to + 'px' }], { duration: Math.min(320, 180 + Math.abs(to - start) / 6), easing: 'cubic-bezier(0.45, 0, 0.25, 1)' });
  });
  const fieldRef = useRef(null);
  const moveRef = useRef(null);
  const [mounted, setMounted] = useState(open);
  const closingRef = useRef(null);

  // Where focus goes back to when search closes (set as it opens).
  const backRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    setQ(''); setActive(-1); // nothing is picked until you point at it or use the arrows (the user, 2026-12-22)
    backRef.current = document.activeElement;
  }, [open]);
  useEffect(() => save(RECENT_KEY, recent), [recent]);

  const term = q.trim().toLowerCase();
  const results = useMemo(() => {
    if (!term) return [];
    return index
      .filter((it) => `${it.label} ${it.hint || ''} ${it.keywords || ''}`.toLowerCase().includes(term))
      .sort((a, b) => Number(!a.label.toLowerCase().startsWith(term)) - Number(!b.label.toLowerCase().startsWith(term)))
      .slice(0, 14);
  }, [term, index]);

  // One flat list drives the keyboard; groups are only for display.
  // before you type: a few things worth opening (the user, 2026-12-22: "the expanded search should have some things suggested")
  const suggested = useMemo(() => {
    if (term) return [];
    const by = (g) => index.filter((it) => it.group === g);
    return [
      ...by('Sessions').slice(-1),
      ...by('Resources').slice(0, 2),
      ...by('Letters').slice(0, 1),
      ...by('To-dos').filter((t) => t.hint === 'Open').slice(0, 1),
      ...by('Pages').filter((v) => /^(Recordings|Calendar)$/.test(v.label)),
    ].map(({ card, ...it }) => ({ ...it, id: 'suggest:' + it.id, hint: it.hint || it.group }));
  }, [term, index]);
  const recentItems = term ? [] : recent.map((r) => ({ id: 'recent:' + r, label: r, recent: true }));
  const flat = term ? results : [...recentItems, ...suggested];
  const groups = useMemo(() => {
    const out = [];
    results.forEach((it, i) => {
      let g = out.find((x) => x.name === it.group);
      if (!g) { g = { name: it.group, items: [] }; out.push(g); }
      g.items.push({ ...it, i });
    });
    return out;
  }, [results]);

  const walking = useRef(false);
  useEffect(() => { setActive(-1); walking.current = false; }, [term]);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  /* The resting label and the field are one element in two states. Opening slides the
     icon + placeholder from where the label sat to the field's left edge while the fill,
     ring and frost come up; closing runs the same thing backwards. */
  const trigger = () => document.querySelector('.ws-search-trigger');
  const reduce = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(0.2, 0.9, 0.3, 1)';
  // the field's and layer's colours come from the page's own styles at the moment of animating, so dark mode animates
  // dark (2026-12-20: fixed white/grey keyframes flashed bright over the dark theme)
  const clear = (c) => { const m = (c || '').match(/[\d.]+/g); return m ? `rgba(${m[0]}, ${m[1]}, ${m[2]}, 0)` : 'transparent'; };
  const RING_OFF = '0 0 0 0.5px transparent, 0 1px 4px 1px transparent';
  const fieldFrames = () => { const bg = fieldRef.current ? getComputedStyle(fieldRef.current).backgroundColor : 'rgb(255, 255, 255)'; return [{ backgroundColor: clear(bg), boxShadow: RING_OFF }, { backgroundColor: bg, boxShadow: fieldRef.current ? getComputedStyle(fieldRef.current).boxShadow : 'none' }]; };
  const layerFrames = () => { const bg = layerRef.current ? getComputedStyle(layerRef.current).backgroundColor : 'rgba(241, 242, 243, 0.66)'; return [{ backgroundColor: clear(bg) }, { backgroundColor: bg }]; };

  const offset = () => {
    const from = trigger()?.querySelector('.ws-ic')?.getBoundingClientRect();
    const to = moveRef.current?.querySelector('.ws-ic')?.getBoundingClientRect();
    if (!from || !to) return 'none';
    return `translate(${from.left - to.left}px, ${from.top - to.top}px)`;
  };

  useEffect(() => { if (open) { clearTimeout(closingRef.current); setMounted(true); } }, [open]);

  useLayoutEffect(() => {
    if (!mounted) return;
    const tr = trigger();
    if (open) {
      if (tr) tr.style.visibility = 'hidden';
      inputRef.current?.focus({ preventScroll: true });
      if (reduce()) return;
      const o = { duration: 320, easing: EASE };
      moveRef.current?.animate([{ transform: offset() }, { transform: 'none' }], o);
      // it widens from the bar to 1.2× and its words grow, together (the user, 2026-12-22)
      // it grows downwards and sideways together, at the same rate (the user, 2026-12-22)
      const tw = tr?.getBoundingClientRect().width, br = boxRef.current?.getBoundingClientRect(), fh = fieldRef.current?.getBoundingClientRect().height;
      const io = 'cubic-bezier(0.45, 0, 0.25, 1)';
      if (tw && br && fh) boxRef.current.animate([
        { width: tw + 'px', height: fh + 'px' },
        { width: br.width + 'px', height: br.height + 'px' },
      ], { duration: 320, easing: io });
      inputRef.current?.animate([{ fontSize: '11.15px' }, { fontSize: '15.15px' }], { duration: 320, easing: io });
      fieldRef.current?.animate(fieldFrames(), { duration: 240, easing: 'ease-out' });
      fieldRef.current?.querySelector('kbd')?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 140, fill: 'backwards' });
      layerRef.current?.animate(layerFrames(), { duration: 260, easing: 'ease-out' });
      listRef.current?.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, delay: 90, easing: EASE, fill: 'backwards' });
      return;
    }
    // Closing: play it back, then unmount and hand the label back.
    const done = () => {
      if (tr) tr.style.visibility = '';
      setMounted(false);
      const back = backRef.current;
      requestAnimationFrame(() => { if (back && document.contains(back)) back.focus?.({ preventScroll: true }); });
    };
    if (reduce()) { done(); return; }
    const o = { duration: 200, easing: 'cubic-bezier(0.4, 0, 0.6, 1)', fill: 'forwards' };
    listRef.current?.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-4px)' }], { duration: 140, easing: 'ease-in', fill: 'forwards' });
    fieldRef.current?.querySelector('kbd')?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 100, fill: 'forwards' });
    if (!inputRef.current?.value) moveRef.current?.animate([{ transform: 'none' }, { transform: offset() }], o);
    else moveRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], o);
    { // closing runs it back, both ways at once
      const tw = tr?.getBoundingClientRect().width, br = boxRef.current?.getBoundingClientRect(), fh = fieldRef.current?.getBoundingClientRect().height;
      if (tw && br && fh) boxRef.current.animate([
        { width: br.width + 'px', height: br.height + 'px' },
        { width: tw + 'px', height: fh + 'px' },
      ], { duration: 200, easing: 'cubic-bezier(0.4, 0, 0.6, 1)', fill: 'forwards' });
      inputRef.current?.animate([{ fontSize: '15.15px' }, { fontSize: '11.15px' }], { duration: 200, easing: 'cubic-bezier(0.4, 0, 0.6, 1)', fill: 'forwards' }); }
    fieldRef.current?.animate(fieldFrames().reverse(), o);
    layerRef.current?.animate(layerFrames().reverse(), o);
    closingRef.current = setTimeout(done, 210);
  }, [mounted, open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => { clearTimeout(closingRef.current); const tr = trigger(); if (tr) tr.style.visibility = ''; }, []);

  if (!mounted) return null;

  const remember = (text) => setRecent((cur) => [text, ...cur.filter((r) => r.toLowerCase() !== text.toLowerCase())].slice(0, 5));
  const pick = (item) => {
    if (!item) return;
    if (item.recent) { setQ(item.label); inputRef.current?.focus(); return; }
    remember(q.trim() || item.label);
    onPick(item);
    onClose();
  };
  // Results run down the groups; inside a group of cards, up and down move a row at a time and left and right a card
  // (left and right only once an arrow has moved into the results: before that they belong to the text).
  const step = (a, down) => {
    const g = groups.find((x) => x.items.some((it) => it.i === a));
    if (!term || !g?.items[0].card) return a + (down ? 1 : -1);
    const first = g.items[0].i, last = g.items[g.items.length - 1].i;
    const grid = listRef.current?.querySelector(`#ws-opt-${a}`)?.parentElement;
    const cols = grid ? getComputedStyle(grid).gridTemplateColumns.split(' ').length : 1;
    if (down) return a + cols <= last ? a + cols : Math.floor((a - first) / cols) < Math.floor((last - first) / cols) ? last : last + 1;
    return a - cols >= first ? a - cols : first - 1;
  };
  const onKey = (e) => {
    const n = flat.length - 1;
    if (e.key === 'ArrowDown') { e.preventDefault(); walking.current = true; setActive((a) => (a < 0 ? 0 : Math.min(n, step(a, true)))); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); walking.current = true; setActive((a) => (a < 0 ? 0 : Math.max(0, step(a, false)))); }
    else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && walking.current && flat[active]?.card && !e.shiftKey && !e.metaKey && !e.altKey) { e.preventDefault(); setActive((a) => Math.max(0, Math.min(n, a + (e.key === 'ArrowRight' ? 1 : -1)))); }
    else if (e.key === 'Enter') { e.preventDefault(); if (flat.length) pick(flat[Math.max(0, active)]); }
    else if (e.key === 'Escape') { e.preventDefault(); if (q) setQ(''); else onClose(); }
  };

  const Row = ({ item, i }) => (
    <li
      id={'ws-opt-' + i}
      role="option"
      aria-selected={i === active}
      className={'ws-row' + (i === active ? ' on' : '')}
      onMouseMove={() => { walking.current = false; setActive(i); }}
      onClick={() => pick(item)}
    >
      <span className="ws-row-main">
        {/* every row's picture sits in the same 24px box, centred, so the names all start on one line (the user, 2026-12-22) */}
        <span className="ws-row-ic" aria-hidden="true">{item.art || <span className="ws-aa">Aa</span>}</span>
        <span className="ws-row-label">{hit(item.label, term)}</span>
        {item.hint && <span className="ws-row-hint">{item.hint}</span>}
      </span>
      <img className="ws-row-go" src="/icons/font.svg" width="11" height="15" alt="" aria-hidden="true" />
    </li>
  );

  // files and letters show as the same card, at the same size, as on their own pages (the user, 2026-12-21)
  const Card = ({ item, i }) => (
    <ItemCard {...item.card} id={'ws-opt-' + i} role="option" aria-selected={i === active} name={item.label} highlight={term} selected={i === active}
      onMouseMove={() => { walking.current = false; setActive(i); }} onClick={() => pick(item)} />
  );

  return (
    <div ref={layerRef} className={'ws-search-layer' + (open ? '' : ' closing')} role="dialog" aria-modal="true" aria-label="Search" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ws-search-box" ref={boxRef} onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <div className="ws-search-field" ref={fieldRef}>
          <span className="ws-search-move" ref={moveRef}>
          <WsIcon name="search" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={flat.length > 0}
            aria-controls="ws-results"
            aria-activedescendant={flat.length && active >= 0 ? 'ws-opt-' + active : undefined}
            aria-label="Search sessions, resources and to-dos"
            placeholder="Search anything here..."
            autoComplete="off"
            spellCheck="false"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
          />
          </span>
          <kbd aria-hidden="true">ESC</kbd>
        </div>

        {/* the pointer leaving the results lets go of whatever it last pointed at (the user, 2026-12-22) */}
        <div className="ws-results" id="ws-results" role="listbox" aria-label="Search results" ref={listRef} onMouseLeave={() => { if (!walking.current) setActive(-1); }}>
          {!term && recent.length > 0 && (
            <div className="ws-panel">
              <div className="ws-panel-head">
                <span>Recent searches</span>
                <button type="button" onClick={() => { setRecent([]); inputRef.current?.focus(); }}>Clear recent</button>
              </div>
              <ul role="group" aria-label="Recent searches">
                {recentItems.map((item, i) => <Row key={item.id} item={item} i={i} />)}
              </ul>
            </div>
          )}
          {!term && suggested.length > 0 && (
            <div className="ws-panel ws-suggest">
              <div className="ws-panel-head"><span>Suggested</span></div>
              <ul role="group" aria-label="Suggested">
                {suggested.map((item, k) => <Row key={item.id} item={item} i={recentItems.length + k} />)}
              </ul>
            </div>
          )}
          {!term && recent.length === 0 && suggested.length === 0 && (
            <div className="ws-panel ws-panel-note">Search sessions, resources, to-dos and pages.</div>
          )}
          {term && groups.map((g) => (
            <div className={'ws-panel' + (g.items[0].card ? ' ws-panel-cards' : '')} key={g.name}>
              <div className="ws-panel-head"><span>{g.name}</span><span>{g.items.length}</span></div>
              <ul role="group" aria-label={g.name} className={g.items[0].card ? 'ic-grid' : undefined}>
                {g.items.map((item) => (item.card ? <Card key={item.id} item={item} i={item.i} /> : <Row key={item.id} item={item} i={item.i} />))}
              </ul>
            </div>
          ))}
          {term && results.length === 0 && (
            <div className="ws-panel ws-panel-note">No results for “{q.trim()}”.</div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- Inspector (right rail) ---------- */
export function Inspector({ open, onClose, meta, label, children }) {
  return (
    <aside className={'ws-rail ws-right' + (open ? ' open' : '')} aria-label={label || 'Details'}>
      <div className="ws-rail-top ws-inspector">
        {/* no logo here: the left sidebar already has it (the user, 2026-12-22) */}
        <div className="ws-inspector-head">
          {open && <button type="button" className="ws-close" aria-label="Close details" onClick={onClose}>Close</button>}
        </div>
        {children}
      </div>
      <div className="ws-rail-foot"><Meta rows={meta} /></div>
    </aside>
  );
}

export function Facts({ rows }) {
  return (
    <dl className="ws-facts">
      {rows.filter(Boolean).map(([k, v]) => (
        <div className="ws-fact" key={k}><dt>{k}:</dt><dd>{v}</dd></div>
      ))}
    </dl>
  );
}

/* ---------- Card menu (the ⋮ in a card head) ---------- */
export function CardMenu({ label, items }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useDismiss(open, ref, () => setOpen(false));
  return (
    <div className="ws-menu-wrap" ref={ref}>
      <button type="button" className="ws-more" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <WsIcon name="more-vertical" />
      </button>
      {open && (
        <ul className="ws-pop ws-menu-pop" role="menu">
          {items.map((it) => (
            <li key={it.label} role="none">
              <button type="button" role="menuitem" onClick={() => { setOpen(false); it.onClick(); }}>{it.label}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- A section of the reading column: heading, dek, then its card ---------- */
export function Block({ id, title, desc, children, wide }) {
  return (
    <section className={'ws-block' + (wide ? ' wide' : '')} aria-labelledby={id}>
      <div className="ws-block-head">
        <h2 id={id}>{title}</h2>
        {desc && <p>{desc}</p>}
      </div>
      {children}
    </section>
  );
}

/* Light or dark, top right of the dashboard and admin top bars (2026-12-20, the user: "the light and dark mode toggle
   should be top right"; it sat in the sidebars before). The same choice as the public pages' switch (localStorage
   'cohort-theme', html data-tone), so it holds everywhere. The half-filled circle turns half a revolution on change. */
// the top bar's frost (backdrop-filter) would trap a fixed child, so the switch goes straight onto the page
// top right: Settings (the user, 2026-12-22: "instead of the theme, a settings button"); the theme lives in Settings now
export function TopRight({ onSettings, open }) {
  return createPortal(<div className="ws-top-right">
    <button type="button" className="ws-theme" onClick={onSettings} aria-label="Settings" title="Settings" aria-expanded={!!open}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10.3 3.2a1.8 1.8 0 0 1 3.4 0l.3.9a1.8 1.8 0 0 0 2.5 1l.8-.4a1.8 1.8 0 0 1 2.4 2.4l-.4.8a1.8 1.8 0 0 0 1 2.5l.9.3a1.8 1.8 0 0 1 0 3.4l-.9.3a1.8 1.8 0 0 0-1 2.5l.4.8a1.8 1.8 0 0 1-2.4 2.4l-.8-.4a1.8 1.8 0 0 0-2.5 1l-.3.9a1.8 1.8 0 0 1-3.4 0l-.3-.9a1.8 1.8 0 0 0-2.5-1l-.8.4a1.8 1.8 0 0 1-2.4-2.4l.4-.8a1.8 1.8 0 0 0-1-2.5l-.9-.3a1.8 1.8 0 0 1 0-3.4l.9-.3a1.8 1.8 0 0 0 1-2.5l-.4-.8a1.8 1.8 0 0 1 2.4-2.4l.8.4a1.8 1.8 0 0 0 2.5-1z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    </button>
  </div>, document.body);
}
// light or dark, saved on this device (was the top-right switch)
export const readTone = () => document.documentElement.dataset.tone === 'neutral' ? 'dark' : 'light';
export function setTone(t) {
  document.documentElement.dataset.tone = t === 'dark' ? 'neutral' : 'tint';
  try { localStorage.setItem('cohort-theme', t); } catch { /* storage off */ }
}

export function ThemeToggle() {
  const read = () => document.documentElement.dataset.tone === 'neutral';
  const [dark, setDark] = useState(read);
  const flip = () => {
    const d = !read();
    document.documentElement.dataset.tone = d ? 'neutral' : 'tint';
    try { localStorage.setItem('cohort-theme', d ? 'dark' : 'light'); } catch { /* storage off */ }
    setDark(d);
  };
  return (
    <button type="button" className="ws-theme" onClick={flip} aria-pressed={dark} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
      <svg className={'ws-theme-ic' + (dark ? ' is-dark' : '')} viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
        <defs><clipPath id="ws-theme-clip"><circle cx="12" cy="12" r="8.2" /></clipPath></defs>
        <path d="M2 2L2 12L22 12L22 2Z" fill="currentColor" clipPath="url(#ws-theme-clip)" />
        <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </button>
  );
}
