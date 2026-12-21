import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, ArrowUp01Icon, Book02Icon, File01Icon, FilterHorizontalIcon, MusicNote01Icon, Note01Icon, TextFontIcon, Video01Icon, Zip01Icon } from '@hugeicons/core-free-icons';
import { COHORT } from './data.js';
import { openMenu, openMenuUnder } from './ContextMenu.jsx';
import BookFlip from './BookFlip.jsx';
import ItemCard, { ItemThumb, MoreCard, cutSet } from './ItemCard.jsx';

/* ==========================================================================
   Resources as a file manager: toolbar (kind filter, sort, view), a sortable
   list or an icon grid, keyboard selection and a status bar. Selecting a file
   opens it in the details rail; a click on its picture, a double-click or Enter opens the file itself.
   ========================================================================== */

// a file can have its own cover, named after its id (public/icons/cover-<id>.svg); the rest use their kind's art
const COVERS = new Set(['directing-type', 'ai-literacy', 'color', 'motion', 'prompt-engineering', 'design-systems', 'cursors']);
// class notes show the first slide of their deck (public/guides/<day>/00.jpg), not a book cover
const slideOf = (f) => { const m = /\/notes\/([a-z0-9-]+)/.exec(f.href || ''); return m ? `/guides/${m[1]}/00.jpg` : null; };
// Class notes are drawn as their class's name on a white card (the user, 2026-12-13: "class notes should just be the
// class text on a white background"), not a book cover or a slide
// Then (2026-12-13, "let the class note thumbnail be the class thumbnail"): the class's own picture from the course
// article (public/article/topic-N.webp), matched by the class's name; the white card stays for a class without one.
const CLASS_THUMBS = {
  'prompt engineering': '/article/topic-1.webp',
  'design systems with ai': '/article/topic-2.webp',
  'product life cycle': '/article/topic-3.webp',
  'ai literacy': '/article/topic-4.webp',
  'ui motion and presenting your work': '/article/topic-5.webp',
  'design better with ai': '/article/topic-6.webp',
};
export const classThumb = (title) => {
  const t = String(title || '').toLowerCase().replace(/^day \d+\s*·\s*/, '');
  const k = Object.keys(CLASS_THUMBS).find((n) => t === n || t.startsWith(n));
  return k ? CLASS_THUMBS[k] : null;
};
export function NotesCover({ title }) {
  const src = classThumb(title);
  if (src) return <img className="notes-thumb" src={src} alt="" loading="lazy" decoding="async" draggable={false} />;
  return <span className="notes-cover"><b>{title}</b></span>;
}
/** A file's picture in a card: its class's picture for class notes, else its cover. */
// guides drawn as a wide picture instead of a book (the user, 2026-12-21: Claude in VS Code, its two logos)
const WIDE = { 'claude-vscode': '/article/claude-vscode.webp' };
export const isWide = (f) => !!WIDE[f?.id];
export function FileThumb({ file }) {
  if (WIDE[file.id]) return <ItemThumb fit="cover"><img src={WIDE[file.id]} alt="" loading="lazy" decoding="async" draggable={false} /></ItemThumb>;
  return isNotes(file) ? <ItemThumb fit="cover"><NotesCover title={file.name} /></ItemThumb> : <ItemThumb>{file.icon === 'book' || COVERS.has(file.id) ? <BookFlip id={file.id} name={file.name} src={artOf(file)} /> : <img src={artOf(file)} width="59" height="82" alt="" />}</ItemThumb>;
}
export const artOf = (f) => (/class notes/i.test(f.kind || '') && slideOf(f)) || artBook(f);
const artBook = (f) => WIDE[f.id] || (COVERS.has(f.id) ? `/icons/cover-${f.id}.svg?v=13` : ART[f.icon] || ART.zip);
const ART = { recording: '/icons/recording.svg', font: '/icons/font.svg', audio: '/icons/audio.svg', zip: '/icons/zip.svg', book: '/icons/book.svg' };
const KINDS = [['all', 'All kinds'], ['recording', 'Videos'], ['font', 'Fonts'], ['audio', 'Audio'], ['zip', 'Archives'], ['book', 'Books']];
const SORTS = { name: 'Name', kind: 'Kind', added: 'Date added' };
const KIND_LABEL = Object.fromEntries(KINDS);
const kindOf = (f) => KIND_LABEL[f.icon] || f.kind || 'Other';
// files are told apart by id, not name: class notes share their topic's name ("AI Literacy") with its handbook
export const fileKey = (f) => f.id || f.name;
// class notes are a tag, not part of the name, and a group of their own on Resources (the user, 2026-12-12)
export const isNotes = (f) => /class notes/i.test(f.kind || '');

/* Date sections, newest first: Today · Yesterday · Earlier this week · Earlier this month · Older. */
const DAY = 86400000;
const BUCKETS = ['Today', 'Yesterday', 'Earlier this week', 'Earlier this month', 'Older'];
function dateBucket(iso) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const t = new Date(iso || 0).getTime();
  if (t >= start) return 'Today';
  if (t >= start - DAY) return 'Yesterday';
  if (t >= start - 6 * DAY) return 'Earlier this week';
  if (t >= start - 29 * DAY) return 'Earlier this month';
  return 'Older';
}

function Icon({ icon, size = 16 }) {
  return <HugeiconsIcon icon={icon} size={size} color="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false" />;
}
function load(key, fallback) {
  try { const raw = localStorage.getItem(key); if (raw) return JSON.parse(raw); } catch (e) { /* storage unavailable */ }
  return fallback;
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
}
const fullDate = (iso) => (iso ? new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '');
const openFile = (f) => { if (f.href && f.href !== '#') window.open(f.href, '_blank', 'noreferrer'); };

const slugOf = (label) => (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : 'all');
/** The set behind /dashboard/resources/<slug>: its title and files, or null when there is no such set. */
export function setOf(slug, files) {
  if (slug === 'all') return { title: 'All resources', files };
  if (slug === 'class-notes') return { title: 'Class notes', files: files.filter(isNotes) };
  const rest = files.filter((f) => !isNotes(f));
  if (slug === 'all-files') return { title: 'All files', files: rest };
  const bucket = BUCKETS.find((b) => slugOf(b) === slug);
  if (bucket) return { title: bucket, files: rest.filter((f) => dateBucket(f.added) === bucket) };
  const ofKind = rest.filter((f) => slugOf(kindOf(f)) === slug);
  return ofKind.length ? { title: kindOf(ofKind[0]), files: ofKind } : null;
}
// how many cards the grid is really laying out across, for the up and down keys
const gridCols = (el) => { const g = el?.matches('.ic-grid') ? el : el?.querySelector('.ic-grid'); return g ? getComputedStyle(g).gridTemplateColumns.split(' ').length : 1; };

// the list view names each type with a plain line icon, not its cover (the user, 2026-12-21)
const ROW_ICONS = { recording: Video01Icon, font: TextFontIcon, audio: MusicNote01Icon, zip: Zip01Icon, book: Book02Icon };
const rowIcon = (f) => (isNotes(f) ? Note01Icon : ROW_ICONS[f.icon] || File01Icon);

export default function FileManager({ files, selected, onSelect, compact = false, flat = false, title, label = 'Resources', menuFor, pinned = [], onPin, full = false, setHref, onShowAll, onOpenFile }) {
  const [savedView, setView] = useState(() => load('cohort-fm-view-v2', 'grid'));
  // the Overview always shows icons, with no list/icon switch (the user, 2026-12-03)
  const view = compact ? 'grid' : savedView;
  const [sort, setSort] = useState(() => load('cohort-fm-sort', { key: 'added', dir: 'desc' }));
  const [kind, setKind] = useState('all');
  useEffect(() => save('cohort-fm-view-v2', savedView), [savedView]);
  useEffect(() => save('cohort-fm-sort', sort), [sort]);

  const shown = useMemo(() => {
    const list = files.filter((f) => kind === 'all' || f.icon === kind);
    // the Overview keeps the order set in the database (`position`): the typography handbook first (2026-12-03)
    if (compact) return list;
    const val = (f) => (sort.key === 'added' ? new Date(f.added || 0).getTime()
      : sort.key === 'kind' ? `${kindOf(f)} ${f.name}`.toLowerCase()
        : String(f.name || '').toLowerCase());
    list.sort((a, b) => {
      const x = val(a); const y = val(b);
      const c = x < y ? -1 : x > y ? 1 : 0;
      return sort.dir === 'asc' ? c : -c;
    });
    // on the Resources page the class notes come first, as their own group
    return flat ? [...list.filter(isNotes), ...list.filter((f) => !isNotes(f))] : list;
  }, [files, kind, sort, compact, flat]);

  // On the Resources page the files are split into sections by the sort: date buckets, kinds,
  // or one "All files" section for A–Z. Sections hold consecutive runs of `shown`, so the DOM
  // order still matches it and keyboard selection runs straight through them.
  const allGroups = useMemo(() => {
    if (!flat) return [{ label: null, items: shown.map((f, i) => ({ f, i })) }];
    const by = sort.key === 'added' ? (f) => dateBucket(f.added) : sort.key === 'kind' ? kindOf : () => 'All files';
    const out = [];
    shown.forEach((f, i) => {
      const label = isNotes(f) ? 'Class notes' : by(f);
      const last = out[out.length - 1];
      if (last && last.label === label) last.items.push({ f, i }); else out.push({ label, items: [{ f, i }] });
    });
    return out;
  }, [flat, shown, sort.key]);

  // A set takes at most six places (the user, 2026-12-20: "no more than 6 per set. 6th element should be show more"):
  // a longer one shows five and a Show more card. Opened, it takes at most twelve: a set of up to eleven shows
  // everything and ends in Show less, a bigger one ends in Show all, which goes to the set's own page (2026-12-21).
  const [opened, setOpened] = useState([]);
  const { groups, visible } = useMemo(() => {
    const vis = [];
    const gs = allGroups.map((g) => {
      const id = g.label || 'all';
      const isOpen = opened.includes(id);
      const { shown: kept, long, toPage, hidden } = cutSet(g.items, { isOpen, hasPage: !!setHref, full });
      const items = kept.map(({ f }) => { vis.push(f); return { f, i: vis.length - 1 }; });
      return { id, label: g.label, items, long, isOpen, toPage, total: g.items.length, hidden };
    });
    return { groups: gs, visible: vis };
  }, [allGroups, opened, full, setHref]);

  const setSortKey = (key) => setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'added' ? 'desc' : 'asc' }));

  // Filtering, sorting and switching view move the files that stay, from where each one was to where it goes; only files
  // that weren't there fade in (the user, 2026-12-21: "track the actual items, not respawning").
  const was = useRef(null);
  const keep = (change) => {
    const el = listRef.current;
    if (el && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      was.current = new Map([...el.querySelectorAll('[data-file]')].map((n) => [n.dataset.file, n.getBoundingClientRect()]));
    }
    change();
  };
  useLayoutEffect(() => {
    const old = was.current; was.current = null;
    if (!old || !listRef.current) return;
    const near = (r) => r.bottom > -200 && r.top < window.innerHeight + 200;
    listRef.current.querySelectorAll('[data-file]').forEach((n) => {
      const a = old.get(n.dataset.file), b = n.getBoundingClientRect();
      if (!a) { if (near(b)) n.animate([{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 220, delay: 120, easing: 'ease-out', fill: 'backwards' }); return; }
      const dx = a.left - b.left, dy = a.top - b.top;
      if ((!dx && !dy) || (!near(a) && !near(b))) return;
      n.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.45, .05, .25, 1)' });
    });
  }, [kind, sort, view]);
  const filterMenu = () => [
    { heading: 'Show' },
    ...KINDS.filter(([k]) => k === 'all' || files.some((f) => f.icon === k)).map(([k, label]) => ({ label, checked: kind === k, onSelect: () => keep(() => setKind(k)) })),
    '-', { heading: 'Sort by' },
    ...Object.entries(SORTS).map(([k, label]) => ({ label, checked: sort.key === k, onSelect: () => { if (sort.key !== k) keep(() => setSortKey(k)); } })),
    '-', { heading: 'View' },
    { label: 'Cards', checked: view === 'grid', onSelect: () => keep(() => setView('grid')) },
    { label: 'List', checked: view === 'list', onSelect: () => keep(() => setView('list')) },
  ];

  // Keyboard: arrows move the selection, Enter opens, Home/End jump.
  const listRef = useRef(null);
  const selIndex = visible.findIndex((f) => fileKey(f) === selected);
  const focusRow = (i) => { const el = listRef.current?.querySelectorAll('[data-file]')[i]; el?.focus(); };
  const onKey = (e) => {
    const cols = view === 'grid' ? gridCols(listRef.current) : 1;
    const at = selIndex < 0 ? 0 : selIndex;
    const go = (i) => { const n = Math.max(0, Math.min(visible.length - 1, i)); onSelect(visible[n]); focusRow(n); e.preventDefault(); };
    if (e.key === 'ArrowDown') go(selIndex < 0 ? 0 : at + cols);
    else if (e.key === 'ArrowUp') go(at - cols);
    else if (e.key === 'ArrowRight' && view === 'grid') go(at + 1);
    else if (e.key === 'ArrowLeft' && view === 'grid') go(at - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(visible.length - 1);
    else if (e.key === 'Enter' && selIndex >= 0) { e.preventDefault(); openFile(visible[selIndex]); }
  };

  const row = (f, i) => {
    const on = fileKey(f) === selected;
    const k = fileKey(f);
    const props = {
      'data-file': k,
      role: 'option',
      'aria-selected': on,
      tabIndex: on || (selIndex < 0 && i === 0) ? 0 : -1,
      onClick: () => onSelect(f),
      onDoubleClick: () => openFile(f),
    };
    if (view === 'grid') {
      return (
        <ItemCard key={k} {...props} artHref={f.href && f.href !== '#' ? f.href : undefined} onArtOpen={() => onOpenFile?.(f)} name={f.name} meta={f.when} selected={on} menu={menuFor?.(f)}
          pinned={pinned.includes('res:' + k)} onUnpin={onPin ? () => onPin(f) : undefined} thumb={<FileThumb file={f} />} />
      );
    }
    return (
      <li key={k} {...props} title={f.href && f.href !== '#' ? 'Double-click to open' : undefined} className={'fm-row' + (on ? ' on' : '')} onContextMenu={menuFor ? (e) => openMenu(e, menuFor(f)) : undefined}>
        <span className="fm-cell fm-name"><Icon icon={rowIcon(f)} /><span>{f.name}</span></span>
        <span className="fm-cell fm-kind">{f.kind}</span>
        <span className="fm-cell fm-added" title={fullDate(f.added)}>{f.when}</span>
      </li>
    );
  };

  const more = (g) => g.long && (
    <MoreCard key="more" row={view !== 'grid'} isOpen={g.isOpen} hidden={g.hidden} total={g.total} noun="resources"
      href={g.toPage ? setHref(slugOf(g.label)) : undefined} onShowAll={() => onShowAll(slugOf(g.label))}
      onToggle={() => setOpened((cur) => (g.isOpen ? cur.filter((x) => x !== g.id) : [...cur, g.id]))} />
  );

  const sel = shown.find((f) => fileKey(f) === selected);
  const head = (key, label) => (
    <button type="button" className={'fm-th' + (sort.key === key ? ' on' : '')} onClick={() => keep(() => setSortKey(key))}
      aria-label={`Sort by ${label}${sort.key === key ? (sort.dir === 'asc' ? ', ascending' : ', descending') : ''}`}>
      {label}{sort.key === key && <Icon icon={sort.dir === 'asc' ? ArrowUp01Icon : ArrowDown01Icon} size={12} />}
    </button>
  );

  return (
    <section className={(flat || compact || full ? 'fm flat' : 'card fm') + (compact ? ' compact' : '')} aria-label={label}>
      <div className="fm-bar">
        <div className="fm-loc">
          <span className="fm-title">{title || `Shared in ${COHORT.name}`}</span>
        </div>
        <div className="fm-tools">
          {/* one filter icon; kind, order and view are in its menu (the user, 2026-12-21). The Overview has none. */}
          {!compact && (
            <button type="button" className="fm-filter" aria-haspopup="menu" aria-label={'Filter and sort' + (kind !== 'all' ? `, showing ${KIND_LABEL[kind].toLowerCase()}` : '')} title="Filter and sort"
              data-on={kind !== 'all' || undefined} onClick={(e) => openMenuUnder(e.currentTarget, filterMenu())}><Icon icon={FilterHorizontalIcon} size={18} /></button>
          )}
        </div>
      </div>

      {view === 'list' && shown.length > 0 && (
        <div className="fm-head" role="presentation">
          {head('name', 'Name')}{head('kind', 'Kind')}{head('added', 'Date added')}
        </div>
      )}
      {shown.length > 0 && !flat && (
        <ul ref={listRef} className={view === 'grid' ? 'ic-grid' : 'fm-list'} role="listbox" aria-label="Files" onKeyDown={onKey}>
          {groups[0].items.map(({ f, i }) => row(f, i))}
          {more(groups[0])}
        </ul>
      )}
      {shown.length > 0 && flat && (
        <div ref={listRef} className="fm-groups" role="listbox" aria-label="Files" onKeyDown={onKey}>
          {groups.map((g) => (
            <section className="fm-section" key={g.label} role="group" aria-label={g.label}>
              <p className="fm-section-label">{g.label}</p>
              <ul className={'fm-group ' + (view === 'grid' ? 'ic-grid' : 'fm-list')}>
                {g.items.map(({ f, i }) => row(f, i))}
                {more(g)}
              </ul>
            </section>
          ))}
        </div>
      )}
      {shown.length === 0 && (
        <p className="fm-empty">{files.length ? 'No files of this kind.' : 'No files shared yet.'}</p>
      )}

      {/* no item count on the Overview (the user, 2026-12-03) */}
      {!compact && <div className="fm-status" aria-live="polite">
        <span>{shown.length} {shown.length === 1 ? 'item' : 'items'}{kind !== 'all' ? ` · ${KINDS.find(([k]) => k === kind)[1].toLowerCase()}` : ''}</span>
        {sel && <span className="fm-status-sel">“{sel.name}” selected</span>}
      </div>}
    </section>
  );
}
