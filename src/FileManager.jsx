import { useEffect, useMemo, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, ArrowUp01Icon, Book02Icon, File01Icon, GridViewIcon, ListViewIcon, MoreVerticalIcon, MusicNote01Icon, Note01Icon, StarIcon, TextFontIcon, Video01Icon, Zip01Icon } from '@hugeicons/core-free-icons';
import { COHORT } from './data.js';
import { openMenu } from './ContextMenu.jsx';

/* ==========================================================================
   Resources as a file manager: toolbar (kind filter, sort, view), a sortable
   list or an icon grid, keyboard selection and a status bar. Selecting a file
   opens it in the details rail; double-click or Enter opens the file itself.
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
export const artOf = (f) => (/class notes/i.test(f.kind || '') && slideOf(f)) || artBook(f);
const artBook = (f) => (COVERS.has(f.id) ? `/icons/cover-${f.id}.svg?v=13` : ART[f.icon] || ART.zip);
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

// places in a set, its last card included: six at first, twelve once opened; from twelve on, the last one goes to the set's page
const SET_MAX = 6;
const SET_OPEN_MAX = 12;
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
const gridCols = (el) => { const g = el?.matches('.fm-grid') ? el : el?.querySelector('.fm-grid'); return g ? getComputedStyle(g).gridTemplateColumns.split(' ').length : 1; };

// the list view names each type with a plain line icon, not its cover (the user, 2026-12-21)
const ROW_ICONS = { recording: Video01Icon, font: TextFontIcon, audio: MusicNote01Icon, zip: Zip01Icon, book: Book02Icon };
const rowIcon = (f) => (isNotes(f) ? Note01Icon : ROW_ICONS[f.icon] || File01Icon);

export default function FileManager({ files, selected, onSelect, compact = false, flat = false, title, label = 'Resources', menuFor, pinned = [], onPin, full = false, setHref, onShowAll }) {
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
      const total = g.items.length;
      const long = !full && total > SET_MAX;
      const isOpen = opened.includes(id);
      const toPage = isOpen && !!setHref && total >= SET_OPEN_MAX;
      const items = (long && !isOpen ? g.items.slice(0, SET_MAX - 1) : long && toPage ? g.items.slice(0, SET_OPEN_MAX - 1) : g.items).map(({ f }) => { vis.push(f); return { f, i: vis.length - 1 }; });
      return { id, label: g.label, items, long, isOpen, toPage, total, hidden: total - items.length };
    });
    return { groups: gs, visible: vis };
  }, [allGroups, opened, full, setHref]);

  const setSortKey = (key) => setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'added' ? 'desc' : 'asc' }));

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
      'data-file': true,
      role: 'option',
      'aria-selected': on,
      tabIndex: on || (selIndex < 0 && i === 0) ? 0 : -1,
      className: (view === 'grid' ? 'fm-tile' : 'fm-row') + (on ? ' on' : ''),
      onClick: () => onSelect(f),
      onDoubleClick: () => openFile(f),
      onContextMenu: menuFor ? (e) => openMenu(e, menuFor(f)) : undefined,
      title: f.href && f.href !== '#' ? 'Double-click to open' : undefined,
    };
    if (view === 'grid') {
      // Each resource is its own small card (the user, 2026-12-20, from a file-manager reference): a top row with a
      // star (when it's pinned to the sidebar) and a ⋮ menu, the picture in a fixed rounded box, then the name and when it came.
      const isPinned = pinned.includes('res:' + k);
      const stop = (e) => e.stopPropagation();
      return (
        <li key={k} {...props} className={props.className + ' fm-card'}>
          <span className="fm-card-top">
            {/* only a pinned card has a star, solid yellow; pinning is in the ⋮ menu (the user, 2026-12-21) */}
            {onPin && isPinned ? (
              <button type="button" className="fm-card-btn fm-card-star on" tabIndex={-1} aria-label={`Unpin ${f.name}`} title="Unpin"
                onClick={(e) => { stop(e); onPin(f); }} onDoubleClick={stop}><Icon icon={StarIcon} size={14} /></button>
            ) : <span />}
            {menuFor && (
              <button type="button" className="fm-card-btn" tabIndex={-1} aria-label={`More for ${f.name}`} title="More"
                onClick={(e) => openMenu(e, menuFor(f))} onDoubleClick={stop}><Icon icon={MoreVerticalIcon} size={14} /></button>
            )}
          </span>
          <span className="fm-card-thumb" data-notes={isNotes(f) || undefined}>{isNotes(f) ? <NotesCover title={f.name} /> : <img src={artOf(f)} width="59" height="82" alt="" />}</span>
          <span className="fm-tile-name">{f.name}</span>
          <span className="fm-tile-meta">{f.when}</span>
        </li>
      );
    }
    return (
      <li key={k} {...props}>
        <span className="fm-cell fm-name"><Icon icon={rowIcon(f)} /><span>{f.name}</span></span>
        <span className="fm-cell fm-kind">{f.kind}</span>
        <span className="fm-cell fm-added" title={fullDate(f.added)}>{f.when}</span>
      </li>
    );
  };

  // The last place of a long set. Opening moves focus to the first card it revealed, so the keyboard carries on from there.
  const more = (g) => g.long && (
    <li key="more" role="presentation" className={view === 'grid' ? 'fm-more' : 'fm-more fm-more-row'}>
      {g.toPage ? (
        <a href={setHref(slugOf(g.label))} onKeyDown={(e) => { if (e.key === 'Enter') e.stopPropagation(); }}
          onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); onShowAll(slugOf(g.label)); }}>
          <span>Show all</span>
          <span className="fm-tile-meta">{g.total} resources</span>
        </a>
      ) : <button type="button" aria-expanded={g.isOpen} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); }}
        onClick={(e) => {
          // The set only ever grows downwards (the user, 2026-12-21): the page keeps its place, and focus moves without
          // scrolling (focusing a row near the top used to pull the page back up).
          const ul = e.currentTarget.closest('ul');
          const panes = [ul.closest('.ws-center'), document.scrollingElement].filter(Boolean).map((el) => [el, el.scrollTop]);
          setOpened((cur) => (g.isOpen ? cur.filter((x) => x !== g.id) : [...cur, g.id]));
          requestAnimationFrame(() => {
            const next = g.isOpen ? ul.querySelector('.fm-more button') : ul.querySelectorAll('[data-file]')[SET_MAX - 1];
            next?.focus({ preventScroll: true });
            panes.forEach(([el, top]) => { el.scrollTop = top; });
            // closing a long set can leave its end above the screen: bring it back into view, no further than needed
            if (g.isOpen && next && next.getBoundingClientRect().top < 0) next.scrollIntoView({ block: 'center' });
          });
        }}>
        <span>{g.isOpen ? 'Show less' : 'Show more'}</span>
        {!g.isOpen && <span className="fm-tile-meta">{g.hidden} more</span>}
      </button>}
    </li>
  );

  const sel = shown.find((f) => fileKey(f) === selected);
  const head = (key, label) => (
    <button type="button" className={'fm-th' + (sort.key === key ? ' on' : '')} onClick={() => setSortKey(key)}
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
          {/* the Overview shows no kind filter or sort (the user, 2026-12-03): only the view switch */}
          {!compact && <>
          <label className="sr-only" htmlFor="fm-kind">Show</label>
          <select id="fm-kind" className="fm-select" value={kind} onChange={(e) => setKind(e.target.value)}>
            {KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          </>}
          {view === 'grid' && !compact && (
            <>
              <label className="sr-only" htmlFor="fm-sort">Sort by</label>
              <select id="fm-sort" className="fm-select" value={sort.key} onChange={(e) => setSortKey(e.target.value)}>
                {Object.entries(SORTS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </>
          )}
          {!compact && <div className="fm-seg" role="group" aria-label="View">
            <button type="button" aria-pressed={view === 'list'} aria-label="List view" onClick={() => setView('list')}><Icon icon={ListViewIcon} /></button>
            <button type="button" aria-pressed={view === 'grid'} aria-label="Icon view" onClick={() => setView('grid')}><Icon icon={GridViewIcon} /></button>
          </div>}
        </div>
      </div>

      {view === 'list' && shown.length > 0 && (
        <div className="fm-head" role="presentation">
          {head('name', 'Name')}{head('kind', 'Kind')}{head('added', 'Date added')}
        </div>
      )}
      {shown.length > 0 && !flat && (
        <ul ref={listRef} className={view === 'grid' ? 'fm-grid' : 'fm-list'} role="listbox" aria-label="Files" onKeyDown={onKey}>
          {groups[0].items.map(({ f, i }) => row(f, i))}
          {more(groups[0])}
        </ul>
      )}
      {shown.length > 0 && flat && (
        <div ref={listRef} className="fm-groups" role="listbox" aria-label="Files" onKeyDown={onKey}>
          {groups.map((g) => (
            <section className="fm-section" key={g.label} role="group" aria-label={g.label}>
              <p className="fm-section-label">{g.label}</p>
              <ul className={'fm-group ' + (view === 'grid' ? 'fm-grid' : 'fm-list')}>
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
