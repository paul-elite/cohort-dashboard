import Recordings from './Recordings.jsx';
import Profile from './Profile.jsx';
import SettingsPage from './Settings.jsx';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowLeft01Icon, ArrowRight01Icon, ArrowUpRight01Icon, Book02Icon, Calendar03Icon, CalendarAdd01Icon,
  Cancel01Icon, CheckmarkCircle02Icon, Clock01Icon, DashboardSquare01Icon, DragDropVerticalIcon, FileAudioIcon,
  FileVideoIcon, FileZipIcon, GridViewIcon, Link04Icon, ListViewIcon, MinusSignSquareIcon, Mortarboard01Icon,
  PlusSignIcon, AlertCircleIcon, SparklesIcon, PlusSignSquareIcon, Search01Icon, Sun03Icon, TextFontIcon, Tick02Icon,
  UserAdd01Icon, UserMultiple02Icon,
  CheckListIcon, MailOpenIcon, PackageIcon, Tv01Icon, Note01Icon, Video01Icon, Wrench01Icon, Delete02Icon, ArrowTurnBackwardIcon, InformationCircleIcon, PartyIcon,
} from '@hugeicons/core-free-icons';
import { BRAND, COHORT, MEET_LINK, LIVE_SESSION, SESSIONS, RESOURCES, DEFAULT_TODOS, TOOLS, SESSION_PAGES } from './data.js';
import SessionPage from './SessionPage.jsx';
import ElementsPage from './ElementsPage.jsx';
import TypeAnatomy, { ANATOMY } from './TypeAnatomy.jsx';
import InputPlayground from './InputPlayground.jsx';
import { LeftRail, TopBar, SearchOverlay, Inspector, Facts, CardMenu, Block } from './Workspace.jsx';
import ItemCard, { CardSet, ItemThumb } from './ItemCard.jsx';
import ItemArt, { toolArt } from './ItemArt.jsx';
import FileManager, { isWide, FileThumb, artOf, fileKey, NotesCover, classThumb, setOf } from './FileManager.jsx';
import { ContextMenuHost, openMenu, copyText } from './ContextMenu.jsx';
import { TIMELINE } from './timeline/timeline.js';
import Notes, { NOTES } from './Notes.jsx';
import { ESSAYS, essayUrl } from './essays.js';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DOW = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
const VIEWS = { overview: 'Overview', calendar: 'Calendar', recordings: 'Recordings', resources: 'Resources', letters: 'Letters', todos: 'To-dos', tools: 'Tools', joining: 'Joining class', community: 'Join our community', elements: 'UI elements', anatomy: 'Type anatomy', inputs: 'Input playground', profile: 'Profile', 'profile/billing': 'Billing' };
const pad = (n) => String(n).padStart(2, '0');
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = (k) => new Date(k + 'T12:00:00');
const longDate = (k) => fromKey(k).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

// Resource icons (supplied SVGs, all 59 × 82).
const ICONS = {
  recording: { src: '/icons/recording.svg', w: 59, h: 82 },
  font: { src: '/icons/font.svg', w: 59, h: 82 },
  audio: { src: '/icons/audio.svg', w: 59, h: 82 },
  zip: { src: '/icons/zip.svg', w: 59, h: 82 },
  book: { src: '/icons/book.svg', w: 59, h: 82 },
};

function load(key, fallback) {
  try { const raw = localStorage.getItem(key); if (raw) return JSON.parse(raw); } catch (e) { /* storage unavailable */ }
  return fallback;
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
}

/* ---------- Icons (Hugeicons) ----------
   Outline: 1px stroke at any size. Bold: 2px, for selected and primary states. */
function Icon({ icon, size = 20, bold = false, ...rest }) {
  return <HugeiconsIcon icon={icon} size={size} color="currentColor" strokeWidth={bold ? 2 : 1} absoluteStrokeWidth={!bold} aria-hidden="true" focusable="false" {...rest} />;
}
const NAV_ICONS = { overview: DashboardSquare01Icon, calendar: Calendar03Icon, recordings: Tv01Icon, resources: PackageIcon, letters: MailOpenIcon, todos: CheckListIcon, tools: Wrench01Icon, joining: Mortarboard01Icon, community: UserMultiple02Icon, elements: GridViewIcon };
const KIND_ICONS = { recording: FileVideoIcon, font: TextFontIcon, audio: FileAudioIcon, zip: FileZipIcon, book: Book02Icon };

const icsStamp = (t) => t.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';

function downloadIcs(key, s) {
  const d = key.replace(/-/g, '');
  // a time like "6 PM WAT" makes a timed event: sessions run two hours, then an interactive session
  // (the user, 2026-12-08). WAT is UTC+1. Anything else stays an all-day event.
  const m = /^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*WAT$/i.exec((s.time || '').trim());
  let when = ['DTSTART;VALUE=DATE:' + d];
  if (m) {
    const h = (+m[1] % 12) + (/pm/i.test(m[3]) ? 12 : 0);
    const start = new Date(Date.UTC(+key.slice(0, 4), +key.slice(5, 7) - 1, +key.slice(8, 10), h - 1, +(m[2] || 0)));
    when = ['DTSTART:' + icsStamp(start), 'DTEND:' + icsStamp(new Date(start.getTime() + 2 * 3600e3))];
  }
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Paulelite//DesignTales//EN', 'BEGIN:VEVENT',
    'UID:' + d + '@paulelite.me', 'DTSTAMP:' + icsStamp(new Date()), ...when, 'SUMMARY:' + s.title,
    'DESCRIPTION:DesignTales cohort session \u00b7 ' + s.time + '\\n' + MEET_LINK, 'LOCATION:' + MEET_LINK,
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  const a = document.createElement('a'); a.href = url; a.download = s.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.ics'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* The signed-in person's face (the user, 2026-12-12: "let the image avatars be from my avatar component"): their own
   avatar from the avatar builder (avatars.paulelite.com), seeded by a hash of their email so the address never goes in
   the URL, and the same person always gets the same face. Until it loads, or if it can't, their initial shows. */
const AVATARS = 'https://avatars.paulelite.com/a/';
function useAvatarSeed(email) {
  const [seed, setSeed] = useState(null);
  useEffect(() => {
    let live = true;
    const key = String(email || '').trim().toLowerCase();
    if (!key || !crypto?.subtle) return;
    crypto.subtle.digest('SHA-256', new TextEncoder().encode('designtales:' + key)).then((buf) => {
      if (live) setSeed('dt_' + [...new Uint8Array(buf)].slice(0, 10).map((b) => b.toString(16).padStart(2, '0')).join(''));
    });
    return () => { live = false; };
  }, [email]);
  return seed;
}
// the student's own photo when they've added one on Profile (2026-12-19), else their generated avatar, else an initial
function MeFace({ me, size = 28 }) {
  const seed = useAvatarSeed(me.email);
  const src = me.photo || (seed ? AVATARS + seed + '.svg' : null);
  const [state, setState] = useState({ src: null, v: 'loading' });
  const shown = state.src === src ? state.v : 'loading';
  const initial = (me.name || me.email).trim()[0].toUpperCase();
  return (
    <span className="ws-me-face" data-state={shown} data-photo={me.photo ? '' : undefined} aria-hidden="true" style={size !== 28 ? { width: size, height: size, fontSize: Math.round(size * 0.43) } : undefined}>
      {shown !== 'ok' && initial}
      {src && shown !== 'failed' && <img src={src} alt="" width={size} height={size} decoding="async" onLoad={() => setState({ src, v: 'ok' })} onError={() => setState({ src, v: 'failed' })} />}
    </span>
  );
}

// Save date: email a calendar invitation (see the Worker's /api/invite); the file downloads if that fails
async function emailInvite(dayKey, toast) {
  const s = SESSIONS[dayKey]; if (!s) return;
  try {
    const r = await fetch('/api/invite', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ date: dayKey }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.data) throw new Error(j.error?.message || 'failed');
    toast({ tone: 'success', icon: CalendarAdd01Icon, title: 'Invitation sent to ' + j.data.sent, desc: 'Open it in Gmail or your calendar and say yes to “' + s.title + '”.' });
  } catch (e) {
    downloadIcs(dayKey, s);
    toast({ tone: 'info', icon: CalendarAdd01Icon, title: 'Calendar file downloaded', desc: 'The invitation couldn’t be emailed. Open the file to add “' + s.title + '” to your calendar.' });
  }
}
// the two-finger-click menu for a session, wherever it shows (calendar day, agenda row)
const sessionMenu = (k, onOpen, toast) => [
  { label: 'Session details', onSelect: () => onOpen(k) },
  { label: 'Save date', onSelect: () => emailInvite(k, toast) },
  { label: 'Copy Meet link', hidden: !MEET_LINK, onSelect: () => copyText(MEET_LINK, toast, 'Meet link') },
];

// a resource by its id, or by the name older saved entries (Recent, Pinned) used
// (an old entry's plain name means the handbook: the class notes were named "Day 1 · … · class notes" back then)
const findRes = (key) => RESOURCES.find((x) => x.id === key)
  || RESOURCES.find((x) => x.name === key && !/class notes/i.test(x.kind || '')) || RESOURCES.find((x) => x.name === key);

/* ---------- Toasts ----------
   toast({ tone, icon, title, desc, action: { label, onClick | href }, duration }) */
const ToastCtx = createContext(() => {});
const useToast = () => useContext(ToastCtx);

// phones: any toast with a button wraps its buttons onto a row of their own
const narrow = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 560px)').matches;
function ToastItem({ t, onDismiss }) {
  const timer = useRef(null);
  const start = () => { if (t.duration !== Infinity) timer.current = setTimeout(() => onDismiss(t.id), t.duration || 4000); };
  const stop = () => clearTimeout(timer.current);
  useEffect(() => { start(); return stop; }, []);
  const act = t.action;
  return (
    <li className={'toast tone-' + (t.tone || 'info') + (t.secondary || (act && narrow()) ? ' wraps' : '')} onMouseEnter={stop} onMouseLeave={start} onFocus={stop} onBlur={start}>
      <span className="toast-icon"><Icon icon={t.icon || InformationCircleIcon} size={18} bold /></span>
      <div className="toast-text">
        <p className="toast-title">{t.title}</p>
        {t.desc && <p className="toast-desc">{t.desc}</p>}
      </div>
      {act && (act.href
        ? <a className="toast-action" href={act.href} target="_blank" rel="noreferrer" onClick={() => onDismiss(t.id)}>{act.label}</a>
        : <button type="button" className="toast-action" onClick={() => { act.onClick(); onDismiss(t.id); }}>{act.label}</button>)}
      {t.secondary && <button type="button" className="toast-action quiet" onClick={() => { t.secondary.onClick(); onDismiss(t.id); }}>{t.secondary.label}</button>}
      <button type="button" className="toast-close" aria-label="Dismiss" onClick={() => onDismiss(t.id)}><Icon icon={Cancel01Icon} size={14} /></button>
    </li>
  );
}

function Toaster({ toasts, onDismiss }) {
  return (
    <ol className="toaster" aria-live="polite" aria-label="Notifications">
      {toasts.map((t) => <ToastItem key={t.id} t={t} onDismiss={onDismiss} />)}
    </ol>
  );
}

function useCopy() {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const copy = (text, what = 'Link') => {
    try { navigator.clipboard.writeText(text); } catch (e) { /* clipboard unavailable */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
    toast({ tone: 'info', icon: Link04Icon, title: what + ' copied', desc: 'Paste it anywhere to share.' });
  };
  return [copied, copy];
}

/* ---------- Sections ---------- */
function Rings({ n = 14 }) {
  return <div className="rings" aria-hidden="true">{Array.from({ length: n }, (_, i) => <span key={i} />)}</div>;
}

// a class as a card: its picture, its title, the day and time; a click opens its details
function SessionCard({ k, todayKey, selected, onOpen }) {
  const toast = useToast();
  const s = SESSIONS[k];
  const isToday = k === todayKey;
  const live = isToday && LIVE_SESSION.live && LIVE_SESSION.date === k;
  return (
    <ItemCard name={s.title} selected={!!selected} onOpen={() => onOpen(k)} menu={sessionMenu(k, onOpen, toast)}
      meta={[isToday ? 'Today' : fromKey(k).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), s.time].filter(Boolean).join(' · ')}
      badge={live ? <span className="ic-badge">Live</span> : undefined} thumb={<ItemArt art={{ type: 'notes', text: s.title }} />} />
  );
}

const DOW1 = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const shortDate = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
// a soft overshoot: things travel a touch past their mark and settle back, which reads as gooey
const GOO = 'cubic-bezier(0.34, 1.32, 0.5, 1)';
const startOfWeek = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay());

function Calendar({ big, todayKey, onOpenDay, selectedKey }) {
  const toast = useToast();
  const today = fromKey(todayKey);
  // the Calendar page opens on the month (the user, 2026-12-03); smaller calendars keep the week
  const store = big ? 'cohort-cal-view-page' : 'cohort-cal-view';
  const [mode, setMode] = useState(() => load(store, big ? 'month' : 'week'));
  useEffect(() => save(store, mode), [store, mode]);
  // anchor: any date inside the visible week or month
  const [anchor, setAnchor] = useState(today);

  /* Week ⇄ Month morphs (the user, 2026-12-12: "smooth, more or less gooey"). Before the switch, note where each day
     sits; after it, the days both views share glide from their old place to the new one, the others grow in row by
     row from the shared week outwards, and the grid's height eases between the two, all on a soft overshoot. */
  const daysRef = useRef(null);
  const snap = useRef(null);
  const switchMode = (m) => {
    if (m === mode) return;
    const el = daysRef.current;
    if (el && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const rects = {};
      el.querySelectorAll('[data-k]').forEach((c) => { rects[c.dataset.k] = c.getBoundingClientRect(); });
      snap.current = { rects, h: el.getBoundingClientRect().height };
    }
    setMode(m);
  };
  useLayoutEffect(() => {
    const s = snap.current; snap.current = null;
    const el = daysRef.current;
    if (!s || !el || !el.animate) return;
    const cells = [...el.querySelectorAll('[data-k]')];
    const h = el.getBoundingClientRect().height;
    el.style.overflow = 'hidden';
    // growing overshoots a little; shrinking settles without dipping below the week (it would clip the dots)
    el.animate([{ height: s.h + 'px' }, { height: h + 'px' }], { duration: 560, easing: h > s.h ? GOO : 'cubic-bezier(0.22, 1, 0.36, 1)' }).onfinish = () => { el.style.overflow = ''; };
    const sharedRow = cells.findIndex((c) => s.rects[c.dataset.k]);
    const rowOf = (i) => Math.floor(i / 7);
    cells.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const was = s.rects[c.dataset.k];
      if (was) {
        c.animate([{ transform: `translate(${was.left - r.left}px, ${was.top - r.top}px)` }, { transform: 'none' }], { duration: 560, easing: GOO });
      } else {
        const away = sharedRow < 0 ? rowOf(i) : Math.abs(rowOf(i) - rowOf(sharedRow));
        c.animate(
          [{ opacity: 0, transform: 'scale(0.55)', filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'none' }],
          { duration: 480, delay: 40 + away * 45, easing: GOO, fill: 'backwards' },
        );
      }
    });
  }, [mode]);

  // the Week/Month highlight slides between the two, on the same overshoot
  const modeRef = useRef(null);
  const [pill, setPill] = useState(null);
  useLayoutEffect(() => {
    const on = modeRef.current?.querySelector('button.on');
    if (on) setPill((p) => ({ left: on.offsetLeft, width: on.offsetWidth, ready: !!p }));
  }, [mode]);

  const days = useMemo(() => {
    if (mode === 'week') {
      const s = startOfWeek(anchor);
      return Array.from({ length: 7 }, (_, i) => new Date(s.getFullYear(), s.getMonth(), s.getDate() + i));
    }
    const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    const lead = first.getDay();
    const total = Math.ceil((lead + new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0).getDate()) / 7) * 7;
    return Array.from({ length: total }, (_, i) => new Date(first.getFullYear(), first.getMonth(), i - lead + 1));
  }, [mode, anchor]);

  const step = (n) => setAnchor((d) => mode === 'week'
    ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 * n)
    : new Date(d.getFullYear(), d.getMonth() + n, 1));

  const inRange = (d) => mode === 'week' || d.getMonth() === anchor.getMonth();
  const listed = days.filter(inRange).map((d) => keyOf(d)).filter((k) => SESSIONS[k]);
  const title = mode === 'week'
    ? `${shortDate(days[0])} – ${days[0].getMonth() === days[6].getMonth() ? days[6].getDate() : shortDate(days[6])}`
    : MONTHS[anchor.getMonth()];
  const unit = mode === 'week' ? 'week' : 'month';
  const lastKey = keyOf(days[days.length - 1]);
  const later = mode === 'week' ? Object.keys(SESSIONS).sort().filter((k) => k > lastKey).slice(0, 3) : [];
  const away = mode === 'week' ? !days.some((d) => keyOf(d) === todayKey)
    : anchor.getMonth() !== today.getMonth() || anchor.getFullYear() !== today.getFullYear();

  const cards = (keys, label) => <CardSet key={label + title} full label={label} items={keys} render={(k) => <SessionCard key={k} k={k} todayKey={todayKey} selected={selectedKey === k} onOpen={onOpenDay} />} />;
  return (
    <>
    <section className={'card cal ' + mode + (big ? ' big' : '')} aria-labelledby="cal-h">
      <div className="card-head">
        <h2 id="cal-h">{title} <span className="year">{anchor.getFullYear()}</span></h2>
        <div className="cal-tools">
          {/* Today comes and goes, so it sits first: Week, Month and the arrows never shift (the user, 2026-12-21) */}
          {away && <button type="button" className="today-link" onClick={() => setAnchor(today)}>Today</button>}
          <div className="mode" role="tablist" aria-label="Calendar view" ref={modeRef}>
            {pill && <span className="mode-pill" aria-hidden="true" data-ready={pill.ready || undefined} style={{ left: pill.left, width: pill.width }} />}
            {['week', 'month'].map((m) => (
              <button key={m} type="button" role="tab" aria-selected={mode === m} className={mode === m ? 'on' : ''} onClick={() => switchMode(m)}>
                {m === 'week' ? 'Week' : 'Month'}
              </button>
            ))}
          </div>
          <button type="button" className="ghost-ic" aria-label={'Previous ' + unit} onClick={() => step(-1)}><Icon icon={ArrowLeft01Icon} size={18} /></button>
          <button type="button" className="ghost-ic" aria-label={'Next ' + unit} onClick={() => step(1)}><Icon icon={ArrowRight01Icon} size={18} /></button>
        </div>
      </div>

      <div className="days" role="grid" ref={daysRef}>
        {DOW1.map((d, i) => <div key={i} className="dow" aria-hidden="true">{mode === 'week' ? DOW[i].slice(0, 3) : d}</div>)}
        {days.map((d) => {
          const k = keyOf(d);
          const s = SESSIONS[k];
          const out = !inRange(d);
          return (
            <button type="button" key={k} data-k={k}
              className={'day' + (s ? ' has' : '') + (k === todayKey ? ' today' : '') + (selectedKey === k ? ' selected' : '') + (out ? ' out' : '')}
              aria-pressed={selectedKey === k}
              onClick={() => onOpenDay(k)}
              onContextMenu={s ? (e) => openMenu(e, sessionMenu(k, onOpenDay, toast)) : undefined}
              aria-label={longDate(k) + (k === todayKey ? ', today' : '') + (s ? ': ' + s.title : '')}>
              <span className="n">{d.getDate()}</span>
              <span className="dot" aria-hidden="true" />
            </button>
          );
        })}
      </div>

    </section>
    {/* the classes sit on the page under the calendar, as cards, like the files */}
    <div className="cal-sessions">
      <p className="fm-section-label">{listed.length ? `Classes this ${unit}` : `No classes this ${unit}.`}</p>
      {listed.length > 0 && cards(listed, `Classes this ${unit}`)}
      {later.length > 0 && <><p className="fm-section-label">Up next</p>{cards(later, 'Up next')}</>}
    </div>
    </>
  );
}

/* ---------- To-dos: paper card with an add flow ----------
   Add flow states: idle → editing (focused) → filled (Add enabled) → error (empty or duplicate)
   → added (new row highlights, field stays open for the next one). Esc or blur-when-empty closes. */
const TODO_MAX = 80;
const sameText = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

/* Editing a to-do in place: Enter or leaving the field saves, Esc puts the old text back. Leaving with nothing
   typed, or with a duplicate, also puts the old text back. */
function TodoEdit({ todo, isTaken, onSave, onClose }) {
  const [draft, setDraft] = useState(todo.text);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const closed = useRef(false); // removing a focused input can fire blur, which must not save again
  useEffect(() => { const el = inputRef.current; el.focus({ preventScroll: true }); el.setSelectionRange(el.value.length, el.value.length); }, []);
  const finish = (text, refocus) => {
    if (closed.current) return;
    closed.current = true;
    if (text && text !== todo.text) onSave(text);
    onClose(refocus);
  };
  const problem = () => (!draft.trim() ? 'Type something first' : isTaken(draft) ? 'That\u2019s already on your list' : '');
  const submit = () => { const p = problem(); if (p) setError(p); else finish(draft.trim(), true); };
  const errorId = 'todo-edit-error-' + todo.id;
  return (
    <div className="entry" data-shake={!!error || undefined}>
      <input ref={inputRef} type="text" aria-label="Edit to-do" value={draft} maxLength={TODO_MAX}
        aria-invalid={!!error} aria-describedby={error ? errorId : undefined}
        onChange={(e) => { setDraft(e.target.value); setError(''); }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === 'Enter') { e.preventDefault(); submit(); }
          if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(null, true); }
        }}
        onBlur={() => finish(problem() ? null : draft.trim(), false)} />
      {error && <span className="inline-error" id={errorId} role="alert"><Icon icon={AlertCircleIcon} size={16} />{error}</span>}
      {draft.length > TODO_MAX - 20 && <span className="counter">{draft.length}/{TODO_MAX}</span>}
      {!error && draft.trim() && (
        <button type="button" className="add-pill" onMouseDown={(e) => e.preventDefault()} onClick={submit}>
          Save<kbd aria-hidden="true">↵</kbd>
        </button>
      )}
    </div>
  );
}

function Todos({ todos, setTodos, query }) {
  const [editing, setEditing] = useState(false);
  const [, setFocused] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(0);
  const [justAdded, setJustAdded] = useState(null);
  const [editingId, setEditingId] = useState(null); // the to-do whose text is being edited
  const toast = useToast();
  const inputRef = useRef(null);
  useEffect(() => { if (editing) inputRef.current?.focus({ preventScroll: true }); }, [editing]);
  // Keep the paper on whole 48px lines: any leftover height moves under the header.
  const cardRef = useRef(null);
  const fillerRef = useRef(null);
  const spare = useRef(0);
  useEffect(() => {
    const el = fillerRef.current; if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      const next = Math.round(el.getBoundingClientRect().height + spare.current) % 48;
      if (next !== spare.current) { spare.current = next; cardRef.current?.style.setProperty('--spare', next + 'px'); }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const q = query.trim().toLowerCase();
  const shown = todos.filter((t) => !q || t.text.toLowerCase().includes(q));
  const done = todos.filter((t) => t.done).length;
  const pct = todos.length ? Math.round((done / todos.length) * 100) : 0;

  const fail = (msg) => { setError(msg); setShake((n) => n + 1); inputRef.current?.focus({ preventScroll: true }); };
  const add = () => {
    const text = draft.trim();
    if (!text) return fail('Type something first');
    if (todos.some((t) => !t.done && sameText(t.text, text))) return fail('That\u2019s already on your list');
    const id = Date.now();
    setTodos([...todos, { id, text, done: false }]);
    setDraft(''); setError(''); setJustAdded(id);
    toast({ tone: 'success', icon: Tick02Icon, title: 'To-do added', desc: text });
    setTimeout(() => setJustAdded((cur) => (cur === id ? null : cur)), 1400);
    inputRef.current?.focus({ preventScroll: true });
  };
  const close = () => { setDraft(''); setError(''); setEditing(false); setFocused(false); };
  const toggle = (t) => {
    const flip = (list) => list.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x));
    setTodos(flip(todos));
    toast(t.done
      ? { tone: 'info', icon: ArrowTurnBackwardIcon, title: 'Moved back to your list', desc: t.text }
      : { tone: 'success', icon: PartyIcon, title: 'Nice, that\u2019s done', desc: t.text, action: { label: 'Undo', onClick: () => setTodos((cur) => cur.map((x) => (x.id === t.id ? { ...x, done: false } : x))) } });
  };
  const saveText = (t, text) => {
    const write = (value) => setTodos((cur) => cur.map((x) => (x.id === t.id ? { ...x, text: value } : x)));
    write(text);
    toast({ tone: 'success', icon: Tick02Icon, title: 'To-do updated', desc: text, action: { label: 'Undo', onClick: () => write(t.text) } });
  };
  const closeEdit = (t, refocus) => {
    setEditingId((cur) => (cur === t.id ? null : cur));
    if (refocus) requestAnimationFrame(() => cardRef.current?.querySelector(`[data-todo="${t.id}"]`)?.focus({ preventScroll: true }));
  };
  const remove = (t) => {
    const index = todos.findIndex((x) => x.id === t.id);
    setTodos(todos.filter((x) => x.id !== t.id));
    toast({ tone: 'danger', icon: Delete02Icon, title: 'To-do removed', desc: t.text,
      action: { label: 'Undo', onClick: () => setTodos((cur) => { const next = cur.slice(); next.splice(Math.min(index, next.length), 0, t); return next; }) } });
  };

  const fieldState = error ? 'is-error' : draft.trim() ? 'is-filled' : 'is-empty';
  return (
    <section ref={cardRef} className="card todos" aria-labelledby="todo-h">
      <div className="card-head">
        <h2 id="todo-h">To-dos</h2>
        <div className="progress" aria-label={done + ' of ' + todos.length + ' done'}>
          <span className="progress-label">{done}/{todos.length} done</span>
          <span className="progress-track" aria-hidden="true"><span style={{ width: pct + '%' }} /></span>
        </div>
      </div>
      <ul className="ruled">
        {shown.map((t) => (
          <li key={t.id} className={'item' + (t.done ? ' done' : '') + (justAdded === t.id ? ' new' : '') + (editingId === t.id ? ' editing' : '')} onContextMenu={editingId === t.id ? undefined : (e) => openMenu(e, [
            { label: t.done ? 'Mark not done' : 'Mark done', onSelect: () => toggle(t) },
            { label: 'Edit', onSelect: () => setEditingId(t.id) },
            { label: 'Copy text', onSelect: () => copyText(t.text, toast, 'To-do') },
            '-',
            { label: 'Remove', danger: true, onSelect: () => remove(t) },
          ])}>
            <span className="gutter">
              <button type="button" className="tick" aria-pressed={t.done} aria-label={(t.done ? 'Mark not done: ' : 'Mark done: ') + t.text} onClick={() => toggle(t)}>
                <span className="circle">{t.done && <Icon icon={Tick02Icon} size={13} bold />}</span>
              </button>
            </span>
            {editingId === t.id ? (
              <TodoEdit todo={t} onSave={(text) => saveText(t, text)} onClose={(refocus) => closeEdit(t, refocus)}
                isTaken={(text) => !t.done && todos.some((x) => x.id !== t.id && !x.done && sameText(x.text, text))} />
            ) : (
              <>
                <button type="button" className="text" data-todo={t.id} title="Edit" aria-label={'Edit ' + t.text} onClick={() => setEditingId(t.id)}>{t.text}</button>
                <button type="button" className="x" aria-label={'Remove ' + t.text} onClick={() => remove(t)}>
                  <Icon icon={Cancel01Icon} size={16} />
                </button>
              </>
            )}
          </li>
        ))}
        {shown.length === 0 && (
          <li className="note"><span className="gutter" /><span className="text">{q ? 'No to-dos match \u201c' + query.trim() + '\u201d' : 'Nothing here yet. Add your first to-do.'}</span></li>
        )}

        <li className="filler" ref={fillerRef} aria-hidden="true"><span className="gutter" /></li>
        {!editing ? (
          <li className="adder idle">
            <span className="gutter"><Icon icon={PlusSignIcon} size={18} /></span>
            <button type="button" className="adder-open" onClick={() => setEditing(true)}>Add a to-do</button>
          </li>
        ) : (
          <li className={'adder editing ' + fieldState}>
            <span className="gutter"><span className="circle ghost" /></span>
            <div className="entry" key={shake} data-shake={shake > 0 || undefined}>
              <label className="sr-only" htmlFor="new-todo">New to-do</label>
              <input id="new-todo" ref={inputRef} type="text" placeholder="What needs doing?" value={draft} maxLength={TODO_MAX}
                aria-invalid={!!error} aria-describedby={error ? 'todo-error' : undefined}
                onChange={(e) => { setDraft(e.target.value); if (error) setError(''); }}
                onKeyDown={(e) => { if (e.key === 'Enter') add(); if (e.key === 'Escape') close(); }}
                onFocus={() => setFocused(true)}
                onBlur={() => { setFocused(false); if (!draft.trim()) close(); }} />
              {error && <span className="inline-error" id="todo-error" role="alert"><Icon icon={AlertCircleIcon} size={16} />{error}</span>}
              {/* streamlined (the user, 2026-12-12): no esc keycap or greyed-out button; Add appears once there's text */}
              {draft.length > TODO_MAX - 20 && <span className="counter">{draft.length}/{TODO_MAX}</span>}
              {draft.trim() && !error && (
                <button type="button" className="add-pill" onMouseDown={(e) => e.preventDefault()} onClick={add}>
                  Add<kbd aria-hidden="true">↵</kbd>
                </button>
              )}
            </div>
          </li>
        )}
      </ul>
    </section>
  );
}

// Frames × Design Tales (2026-12-08: "update the dashboard to account for frames"): students get a month of Frames Pro
// free, given to the email they registered with. The tile says so, and a one-time note tells them which email to use.
const isFrames = (t) => /goframes\.app/.test(t.href || '') || t.name === 'Frames';
const FRAMES_PERK = 'A month of Pro, free';

function Tools({ menu, title = 'Bookmarked tools', onOpen }) {
  const toast = useToast();
  return (
    <section className="fm flat tools" aria-labelledby="tools-h">
      <div className="fm-bar"><div className="fm-loc"><h2 id="tools-h" className="fm-title">{title}</h2></div>{menu}</div>
      <CardSet label={title} items={TOOLS} render={(t) => (
        <ItemCard key={t.name} name={t.name} meta={isFrames(t) ? FRAMES_PERK : 'Opens in a new tab'} href={t.href} onOpen={() => onOpen && onOpen(t)}
          thumb={<ItemArt art={toolArt(t)} />} menu={[
            { label: 'Open ' + t.name, onSelect: () => { onOpen && onOpen(t); window.open(t.href, '_blank', 'noreferrer'); } },
            { label: 'Copy link', onSelect: () => copyText(t.href, toast) },
          ]} />
      )} />
    </section>
  );
}

// the plan named under a person's name (2026-12-24): a cohort place is a Cohort Pass, a reading subscription is Premium,
// and everyone else is on Free. Admins keep their own word.
const planOf = (me) => (me.role === 'admin' ? 'Admin' : me.cohort ? 'Cohort Pass' : me.premium ? 'Premium' : 'Free');

// the two places' own logos in their own colours (2026-12-24): Telegram's blue disc with the white plane, Discord's blurple mark
const TELEGRAM_LOGO = (
  <svg viewBox="0 0 24 24" width="48" height="48" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#fff" />
    <path fill="#26A5E4" d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" /></svg>
);
const DISCORD_LOGO = (
  <svg viewBox="0 0 24 24" width="46" height="46" aria-hidden="true">
    <path fill="#5865F2" d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" /></svg>
);

/* Join our community (the user, 2026-12-21): the class's Telegram group and Discord server. Their links come only to signed-in
   people, from /api/me (the Worker's TELEGRAM_LINK and DISCORD_LINK); without one, a card says it's on its way. */
function Community({ me }) {
  const toast = useToast();
  const places = [
    { name: 'Telegram', line: 'Group chat', logo: TELEGRAM_LOGO, href: me?.telegram },
    { name: 'Discord', line: 'Server', logo: DISCORD_LOGO, href: me?.discord },
  ];
  return (
    <Block id="blk-community" title="Join our community" desc="Talk to the class, share what you’re making and get help between sessions." wide>
      <CardSet full label="Community" items={places} render={(c) => (
        <ItemCard key={c.name} name={c.name} meta={c.href ? c.line : 'Link coming soon'} href={c.href || undefined} disabled={!c.href}
          thumb={<ItemThumb fit="mark" className="is-place is-logo"><b>{c.logo}</b></ItemThumb>}
          menu={c.href ? [{ label: 'Open ' + c.name, onSelect: () => window.open(c.href, '_blank', 'noreferrer') }, { label: 'Copy invite link', onSelect: () => copyText(c.href, toast, 'Invite link') }] : undefined} />
      )} />
    </Block>
  );
}

/* Letters (the user, 2026-12-21): the articles, newest first. They open on Substack, where they're published. */
function Letters({ onOpen }) {
  const toast = useToast();
  return (
    <Block id="blk-letters" title="Letters" desc="Essays on design, craft and building with AI, newest first." wide>
      <CardSet full label="Letters" items={ESSAYS} render={(e) => (
        <ItemCard key={e.slug} name={e.title} meta={e.date} href={essayUrl(e)} onOpen={() => onOpen(e)} thumb={<ItemArt art={letterArt(e)} />} menu={[
          { label: 'Read', onSelect: () => { onOpen(e); window.open(essayUrl(e), '_blank', 'noreferrer'); } },
          { label: 'Copy link', onSelect: () => copyText(essayUrl(e, true), toast) },
        ]} />
      )} />
    </Block>
  );
}

const ago = (t) => {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} ${h === 1 ? 'hour' : 'hours'} ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'Yesterday' : `${d} days ago`;
};
/* Recent shows each thing's own artwork, not a grey card (the user, 2026-12-12: "recents should show me the actual
   artwork and not some grey"): class notes and sessions with notes show the first slide, files their cover, tools their
   logo, and sessions or recordings without notes the topic's icon from the timeline. */
const norm = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const slideOf = (slug) => (NOTES[slug]?.dir ? NOTES[slug].dir + '00.jpg' : null);
// the session a title or date belongs to, and its class notes if there are any
function sessionArt({ date, title }) {
  const t = norm(title);
  const s = TIMELINE.sessions.find((x) => (date && x.date === date) || (t && (t === norm(x.title) || t.includes(norm(x.title)) || norm(x.title).includes(t))));
  const notes = s && Object.keys(NOTES).find((k) => norm(NOTES[k].title).includes(norm(s.title)));
  if (notes) return { type: 'slide', src: slideOf(notes) };
  return s?.icon ? { type: 'icon', src: s.icon } : null;
}
// a letter's artwork: its cover, or its title on white
const letterArt = (e) => (e.img ? { type: 'slide', src: `/essays/${e.slug}.jpg` } : { type: 'text', text: e.title });
// the class notes that belong to a class, by its title
const notesSlugFor = (title) => { const t = norm(title); return t ? Object.keys(NOTES).find((k) => { const n = norm(NOTES[k].title); return n === t || t.startsWith(n) || n.startsWith(t); }) : null; };
function recentArt(e) {
  const [kind, ...rest] = String(e.id).split(':'); const key = rest.join(':');
  if (kind === 'notes') return { type: 'notes', text: NOTES[key]?.title || e.label };
  // a class looks the same wherever it shows: its own picture, else its slide or topic icon
  if ((kind === 'session' || kind === 'rec') && classThumb(e.label)) return { type: 'notes', text: e.label, video: kind === 'rec' ? key : null };
  if (kind === 'session') return sessionArt({ date: key, title: e.label });
  if (kind === 'rec') return sessionArt({ date: e.date, title: e.label });
  if (kind === 'res') { const r = findRes(key); return r ? (/class notes/i.test(r.kind || '') ? { type: 'notes', text: r.name } : { type: 'cover', src: artOf(r), file: r }) : null; }
  if (kind === 'letter') { const l = ESSAYS.find((x) => x.slug === key); return l ? letterArt(l) : null; }
  if (kind === 'tool') {
    const t = TOOLS.find((x) => x.name === key);
    return t ? toolArt(t) : null;
  }
  return null;
}
/* Search suggestions show the item's own artwork, whole (the user, 2026-12-13: "the search suggestions should be the
   complete icon"): a session's topic icon, a file's cover, a tool's logo, a class's picture, scaled to fit, never cropped. */
function SearchArt({ id, label }) {
  const art = recentArt({ id, label });
  if (!art) return null;
  const src = art.type === 'notes' ? classThumb(art.text) : art.src;
  return (
    <span className="ws-row-art" data-type={art.type} aria-hidden="true">
      {src ? <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />
        : art.type === 'mark' ? <b style={{ background: art.color }}>{art.text}</b> : <i>{(art.text || label || '')[0]}</i>}
    </span>
  );
}
/* Live now (2026-12-12, the user: "before recents, Live now, that shows the call happening, if applicable to the user,
   and displays a button for them to join in"). A class counts as live on its day from its start (6 PM WAT) for
   LIVE_HOURS, or whenever the admin's live switch is on for today. Only students of the current cohort, and admins,
   see it. `?live=demo` shows it with the next session, for reviewing the design. */
const LIVE_HOURS = 2.5;
const SOON_HOURS = 24; // the card appears this long before a class (the user, 2026-12-12: "tagged from 24 hours before")
const HOUR = 3600e3;
// a session's start as a moment: "6 PM WAT" on its date (WAT is UTC+1 all year)
function startOf(key, label) {
  const m = /(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i.exec(label || '6 PM');
  let h = m ? +m[1] % 12 + (/pm/i.test(m[3]) ? 12 : 0) : 18;
  return Date.UTC(+key.slice(0, 4), +key.slice(5, 7) - 1, +key.slice(8, 10), h - 1, m ? +(m[2] || 0) : 0);
}
// The class the card is about: the next one that hasn't finished, for students of the current cohort and admins.
// Testers (set in the Worker) and ?live=demo see it whatever the time, so the card can be checked outside class.
function nextCall(me) {
  const tester = new URLSearchParams(location.search).get('live') === 'demo' || !!me?.liveTest;
  const mine = me && (me.role === 'admin' || (COHORT.number != null && String(me.cohort) === String(COHORT.number)));
  if (!mine && !tester) return null;
  const now = Date.now();
  const today = new Date(now + HOUR).toISOString().slice(0, 10);
  // the admin's live switch puts today's class live whatever the clock says
  if (LIVE_SESSION.live && LIVE_SESSION.date === today) {
    const s = SESSIONS[today];
    return { key: today, title: LIVE_SESSION.title || s?.title || 'Class', time: s?.time || '', start: startOf(today, s?.time), forced: true, tester };
  }
  const key = Object.keys(SESSIONS).sort().find((k) => startOf(k, SESSIONS[k].time) + LIVE_HOURS * HOUR > now);
  if (!key) return null;
  return { key, title: SESSIONS[key].title, time: SESSIONS[key].time || '6 PM WAT', start: startOf(key, SESSIONS[key].time), tester };
}
const span = (ms) => {
  const m = Math.max(0, Math.round(ms / 60000));
  if (m < 1) return 'less than a minute';
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
};
// the countdown before a class is in whole hours, no minutes (the user, 2026-12-12); only the last hour counts minutes
const hoursLeft = (ms) => Math.floor(ms / HOUR);
const shortSpan = (ms) => (hoursLeft(ms) >= 1 ? `${hoursLeft(ms)}h` : `${Math.max(1, Math.ceil(ms / 60000))}m`);
const longSpan = (ms) => (hoursLeft(ms) >= 1 ? `${hoursLeft(ms)} h` : `${Math.max(1, Math.ceil(ms / 60000))} min`);
// Before the class: a countdown ("Starts in 5 h 12 min") from 24 hours out. During it: LIVE and how long it has run.
function LiveNow({ call, onDetails }) {
  const toast = useToast();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);
  const live = call.forced || (now >= call.start && now < call.start + LIVE_HOURS * HOUR);
  const soon = !live && now < call.start && (call.start - now <= SOON_HOURS * HOUR || call.tester);
  if (!live && !soon) return null;
  const at = new Date(call.start + HOUR);
  const today = new Date(now + HOUR).toISOString().slice(0, 10);
  const tomorrow = new Date(now + HOUR + 24 * HOUR).toISOString().slice(0, 10);
  const dayWord = call.key === today ? 'Today' : call.key === tomorrow ? 'Tomorrow' : at.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const line = live
    ? (now - call.start < 60000 ? 'Just started' : `Started ${span(now - call.start)} ago`)
    : `Starts in ${longSpan(call.start - now)} · ${dayWord}, ${call.time}`;
  const art = sessionArt({ date: call.key, title: call.title });
  return (
    // no "Live now" heading above the card (the user, 2026-12-12): the tag on the picture says it
    <section className="fm flat live-now" aria-label={live ? 'Live now' : undefined} aria-labelledby={live ? undefined : 'soon-h'} data-phase={live ? 'live' : 'soon'}>
      {/* before the class, a "Coming up" heading outside the card, like Recent's (the user, 2026-12-12); none while live */}
      {!live && <div className="fm-bar"><div className="fm-loc"><h2 id="soon-h" className="fm-title">Coming up</h2></div></div>}
      <div className="live-call" onContextMenu={(e) => openMenu(e, [
        { label: 'Join call', hidden: !MEET_LINK, onSelect: () => window.open(MEET_LINK, '_blank', 'noreferrer') },
        { label: 'Session details', onSelect: () => onDetails(call.key) },
        { label: 'Save date', hidden: Date.now() >= call.start, onSelect: () => emailInvite(call.key, toast) },
        { label: 'Copy Meet link', hidden: !MEET_LINK, onSelect: () => copyText(MEET_LINK, toast, 'Meet link') },
      ])}>
        <span className="live-art" aria-hidden="true">
          {art?.type === 'slide' ? <img src={art.src} alt="" /> : <span>{art?.src && <img src={art.src} alt="" />}</span>}
          <em>{live ? 'Live' : `In ${shortSpan(call.start - now)}`}</em>
        </span>
        <span className="live-text">
          <span className="live-kind">Class · Google Meet</span>
          <b className="live-title">{call.title}</b>
          <span className="live-since">{line}</span>
        </span>
        <span className="live-actions">
          <button type="button" className="live-details" onClick={() => onDetails(call.key)}>Details</button>
          {MEET_LINK && <a className="live-join" href={MEET_LINK} target="_blank" rel="noreferrer">Join call</a>}
        </span>
      </div>
    </section>
  );
}

// Recent looks like the other file views (the user, 2026-12-12: "i dont want the recent in a div, i want it just like
// the other instances"): a title bar, then tiles with no card around them or around each item.
function Recent({ items, onOpen, onClear, onRemove, onOpenFile, selected, pinned = [], onUnpin }) {
  return (
    <section className="fm flat recent" aria-labelledby="recent-h">
      <div className="fm-bar">
        <div className="fm-loc"><h2 id="recent-h" className="fm-title">Recent</h2></div>
        <div className="fm-tools"><button type="button" className="recent-clear" onClick={onClear}>Clear<span className="recent-clear-x" aria-hidden="true"><Icon icon={Cancel01Icon} size={10} /></span></button></div>
      </div>
      <CardSet label="Recent" items={items} render={(e) => {
        // notes opened before 2026-12-13 were saved as "Day 1 · …": no day in titles now
        const name = String(e.label).replace(/^Day \d+\s*·\s*/, '');
        const file = String(e.id).startsWith('res:') ? findRes(e.id.slice(4)) : null;
        return (
          <ItemCard key={e.id} artHref={file?.href && file.href !== '#' ? file.href : undefined} onArtOpen={() => onOpenFile(file)} selected={!!selected && e.id === selected} name={name} meta={`${e.kind} · ${ago(e.at)}`} thumb={<ItemArt art={recentArt(e)} />} onOpen={() => onOpen(e)}
            pinned={pinned.includes(e.id)} onUnpin={() => onUnpin(e.id)} menu={[
              { label: 'Open', onSelect: () => onOpen(e) },
              { label: 'Remove from Recent', onSelect: () => onRemove(e.id) },
              '-',
              { label: 'Clear Recent', danger: true, onSelect: onClear },
            ]} />
        );
      }} />
    </section>
  );
}

/* ---------- Sessions in date order ---------- */
const sessionKeys = () => Object.keys(SESSIONS).sort();

/* ---------- Inspector content ---------- */
// the top of every details panel: the picture, its title, a line about it; no words above the title (the user, 2026-12-21)
function DetailsHead({ thumb, cover, title, lead }) {
  return (
    <>
      <div className="res-preview" data-notes={cover || undefined} aria-hidden="true">{thumb}</div>
      <div className="res-head">
        <h2 className="res-title">{title}</h2>
        {lead && <p className="res-lead">{lead}</p>}
      </div>
    </>
  );
}

/* Day details: shown in the inspector when a calendar day or session is picked */
function DayDetails({ dayKey, onOpenDay, onOpenPage }) {
  const toast = useToast();
  const [copied, copy] = useCopy();
  const s = SESSIONS[dayKey];
  const d = fromKey(dayKey);
  const next = sessionKeys().find((k) => k > dayKey);
  // live: the admin's switch for today, or the class's own hours (from its start for LIVE_HOURS), as on the Live card
  const startsAt = s ? startOf(dayKey, s.time) : 0;
  const isLive = (LIVE_SESSION.live && dayKey === LIVE_SESSION.date && dayKey === keyOf(new Date()))
    || (!!s && Date.now() >= startsAt && Date.now() < startsAt + LIVE_HOURS * HOUR);
  // Save date sends a calendar invitation to the student's email, so they can say yes in Gmail or their calendar
  // (the user, 2026-12-12). If that fails, the calendar file downloads as before.
  const [sending, setSending] = useState(false);
  const saveIcs = async () => {
    if (sending) return;
    setSending(true);
    try { await emailInvite(dayKey, toast); } finally { setSending(false); }
  };
  if (!s) {
    return (
      <div className="ws-detail" key={dayKey}>
        <p className="ws-note">
          No session on {d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}.
          {next ? <> Next up is <strong>{SESSIONS[next].title}</strong> on {fromKey(next).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}.</> : ' There are no more sessions scheduled.'}
        </p>
        {next && <div className="ws-actions"><button type="button" className="ws-btn primary" onClick={() => onOpenDay(next)}>See next session</button></div>}
      </div>
    );
  }
  return (
    <div className="ws-detail res-detail" key={dayKey}>
      <DetailsHead title={s.title} cover thumb={<NotesCover title={s.title} />} />
      <Facts rows={[
        ['Date', d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })],
        ['Time', s.time],
        ['Topics', s.tags.map((t) => t.label).join(', ')],
        ['Status', isLive ? <span className="ws-live"><span className="pulse" aria-hidden="true" />Live now</span> : dayKey < keyOf(new Date()) ? 'Done' : 'Upcoming'],
      ]} />
      <div className="ws-actions">
        {/* when the class is on, Copy link takes Save date's place (the user, 2026-12-12) */}
        {isLive && MEET_LINK
          ? <button type="button" className="ws-btn" onClick={() => copy(MEET_LINK, 'Meet link')}>{copied ? 'Link copied' : 'Copy link'}</button>
          : <button type="button" className="ws-btn" onClick={saveIcs} disabled={sending} aria-busy={sending || undefined} title="Email me a calendar invitation">{sending ? 'Sending…' : 'Save date'}</button>}
        {/* Join Meet only works while the class is on, and once a Meet link is saved (the user, 2026-12-12) */}
        {isLive && MEET_LINK
          ? <a className="ws-btn primary" href={MEET_LINK} target="_blank" rel="noreferrer">Join Meet</a>
          : <button type="button" className="ws-btn primary" disabled title={MEET_LINK ? 'Opens when the class starts' : 'The Meet link isn’t up yet'}>Join Meet</button>}
      </div>
      <div className="ws-sublinks">
        {onOpenPage && <button type="button" className="ws-sublink" onClick={onOpenPage}>Read the session page</button>}
      </div>
    </div>
  );
}

/* Resource details: shown in the inspector when a file is picked.
   Structured (the user, 2026-12-20: "individual resource element ... not structured yet"): a preview, the title and
   its kind, a one-line summary when there is one, then only true facts (no made-up file name or sharing line), the
   class it belongs to for class notes, and the actions. */
const FORMAT_OF = (href = '') => (/\.pdf($|\?)/i.test(href) ? 'PDF' : /\.zip($|\?)/i.test(href) ? 'ZIP archive' : /\.(mp4|mov|webm)($|\?)/i.test(href) ? 'Video' : 'Web page');
const sessionFor = (title) => {
  const t = String(title || '').toLowerCase();
  return Object.keys(SESSIONS).find((k) => { const s = String(SESSIONS[k].title || '').toLowerCase().replace(/^day \d+\s*·\s*/, ''); return s && (s === t || s.startsWith(t) || t.startsWith(s)); }) || null;
};
function ResourceDetails({ item, pinned, onTogglePin, onOpenDay }) {
  const [copied, copy] = useCopy();
  const link = item.href && item.href !== '#' ? item.href : location.origin + '/#' + encodeURIComponent(item.name);
  const notesSlug = /\/notes\/([a-z0-9-]+)/.exec(item.href || '')?.[1];
  const note = notesSlug ? NOTES[notesSlug] : null;
  const isClassNotes = /class notes/i.test(item.kind || '');
  const day = isClassNotes ? sessionFor(item.name) : null;
  const added = item.added ? new Date(item.added) : null;
  const addedLabel = added && !isNaN(added) ? added.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : item.when;
  return (
    <div className="ws-detail res-detail" key={fileKey(item)}>
      <DetailsHead title={item.name} lead={note?.lead} cover={isClassNotes || isWide(item)}
        thumb={isClassNotes ? <NotesCover title={item.name} /> : isWide(item) ? <img className="notes-thumb" src={artOf(item)} alt="" draggable={false} /> : <img src={artOf(item)} alt="" draggable={false} />} />
      <Facts rows={[
        ['Kind', item.kind || 'Resource'],
        ['Format', FORMAT_OF(item.href)],
        note?.slides ? ['Slides', String(note.slides)] : null,
        day ? ['Class', <button type="button" className="res-inline" onClick={() => onOpenDay?.(day)}>{fromKey(day).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</button>] : null,
        note?.date && !day ? ['Class', note.date] : null,
        ['Added', <span title={item.when}>{addedLabel}</span>],
      ]} />
      <div className="ws-actions">
        <button type="button" className="ws-btn" onClick={() => copy(link)}>{copied ? 'Copied' : 'Copy link'}</button>
        <a className="ws-btn primary" href={item.href} target="_blank" rel="noreferrer">Open</a>
      </div>
      <div className="ws-sublinks">
        {note?.pdf && <a className="ws-sublink" href={note.pdf} target="_blank" rel="noreferrer">Download the PDF</a>}
        {onTogglePin && <button type="button" className="ws-sublink" onClick={onTogglePin}>{pinned ? 'Unpin from sidebar' : 'Pin to sidebar'}</button>}
      </div>
    </div>
  );
}

/* ---------- 404 ---------- */
/* How to join class (the user, 2026-12-13: "move the guide into the dashboard itself"). Three steps with shots of
   the dashboard itself; the class email links here. Images live in public/emails/join/. */
const JOIN_STEPS = [
  { title: 'Open your dashboard', body: 'From 24 hours before a class, it shows at the top of your Overview, with a countdown.', img: '1-dashboard.png', w: 1200 },
  { title: 'Click Join call', body: 'When class starts the card turns black. Click Join call and you’re in.', img: '2-join-call.png', w: 1200 },
  { title: 'Or open the details', body: 'Click Details on the card, or the day in your Calendar, and use Join Meet. Copy link is there if you’d rather join on another device.', img: '3-details.png', w: 600 },
];
function JoiningGuide({ go }) {
  return (
    <Block id="blk-joining" title="Joining class" desc="Every class can be joined from here. No need to look for the link in your inbox." wide>
      <ol className="join-guide">
        {JOIN_STEPS.map((s, i) => (
          <li key={s.img}>
            <p className="join-step"><span>{i + 1}</span>{s.title}</p>
            <p className="join-body">{s.body}</p>
            <img src={'/joining-class/' + s.img} alt="" loading="lazy" decoding="async" style={{ maxWidth: s.w / 2 }} />
          </li>
        ))}
      </ol>
      <p className="join-body">After each class, its recording and notes go up here too, under Recordings and Resources.</p>
      <button type="button" className="ws-btn primary" onClick={() => go('overview')}>Go to Overview</button>
    </Block>
  );
}
// Any address the dashboard doesn't know (the user, 2026-12-03). Keeps the address in the bar so it can be checked.
function NotFound({ path, go }) {
  return (
    <Block id="blk-404" title="Page not found" desc="There’s nothing at this address. It may have moved, or the link has a typo." wide>
      <div className="nf">
        <span className="nf-code" aria-hidden="true">404</span>
        <code className="nf-path">{path}</code>
        <div className="nf-links">
          <button type="button" className="ws-btn primary" onClick={() => go('overview')}>Go to Overview</button>
        </div>
      </div>
    </Block>
  );
}

/* ---------- App ---------- */

/* ---------- Routes: every page has its own address, so a refresh stays put ---------- */
// The cohort space lives under /dashboard since 2026-11-27 (the front page is the public landing page)
const BASE = '/dashboard';
const pathOf = (v) => BASE + (v === 'overview' ? '' : v.startsWith('session:') ? '/sessions/' + v.slice('session:'.length) : v.startsWith('notes:') ? '/notes/' + v.slice('notes:'.length) : '/' + v);
function viewOf(pathname) {
  const p = (pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname).replace(/\/+$/, '') || '/';
  if (p === '/') return 'overview';
  const m = p.match(/^\/sessions\/(\d{4}-\d{2}-\d{2})$/);
  if (m) return SESSIONS[m[1]] && SESSION_PAGES[m[1]] ? 'session:' + m[1] : null;
  const nm = p.match(/^\/notes\/([a-z0-9-]+)$/); // class notes, open to anyone with the link (2026-12-09)
  if (nm) return NOTES[nm[1]] ? 'notes:' + nm[1] : null;
  const rm = p.match(/^\/resources\/([a-z0-9-]+)$/); // one set of resources in full (2026-12-21)
  if (rm) return setOf(rm[1], RESOURCES) ? 'resources/' + rm[1] : null;
  const k = p.slice(1);
  return VIEWS[k] && k !== 'overview' ? k : null;
}

const setHref = (slug) => pathOf('resources/' + slug);

export default function App({ me: meProp }) {
  // the profile page changes the name and photo; the sidebar follows without a reload
  const [me, setMe] = useState(meProp);
  useEffect(() => setMe(meProp), [meProp]);
  useEffect(() => {
    const on = (e) => setMe((cur) => (cur ? { ...cur, ...e.detail } : cur));
    window.addEventListener('dt-profile', on);
    return () => window.removeEventListener('dt-profile', on);
  }, []);
  const todayKey = keyOf(new Date());
  const call = nextCall(me);
  // The URL is the source of truth. `depth` counts in-app steps, so Back only shows when there is one.
  // Unknown addresses show a 404 page (the user, 2026-12-03) instead of quietly falling back to the overview.
  const [route, setRoute] = useState(() => ({ view: viewOf(location.pathname) || 'notfound', depth: history.state?.depth || 0 }));
  useEffect(() => {
    history.replaceState({ depth: route.depth }, '', location.pathname + location.search);
    const onPop = (e) => {
      setRoute({ view: viewOf(location.pathname) || 'notfound', depth: e.state?.depth || 0 });
      setPanel(null);
      requestAnimationFrame(() => { document.querySelector('.ws-center')?.scrollTo?.({ top: 0 }); window.scrollTo?.({ top: 0 }); });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [anatomyTerm, setAnatomyTerm] = useState(ANATOMY[0]);
  const [todos, setTodos] = useState(() => load('cohort-todos', DEFAULT_TODOS));
  const [panel, setPanel] = useState(null); // null | { type: 'resource', item } | { type: 'day', key }
  const [searchOpen, setSearchOpen] = useState(false);
  const [railOpen, setRailOpen] = useState(false);
  // the sidebar folds down to its icons, and stays as it was left (the user, 2026-12-21)
  const [slim, setSlim] = useState(() => load('cohort-rail-slim', false));
  useEffect(() => save('cohort-rail-slim', slim), [slim]);
  const [toasts, setToasts] = useState([]);
  const dismiss = useCallback((id) => setToasts((cur) => cur.filter((t) => t.id !== id)), []);
  const toast = useCallback((t) => setToasts((cur) => [...cur.slice(-2), { id: Date.now() + Math.random(), ...t }]), []);

  const [opened, setOpened] = useState(() => load('cohort-opened', []).map((k) => { const r = findRes(k); return r ? fileKey(r) : k; }));
  useEffect(() => save('cohort-opened', opened), [opened]);
  useEffect(() => save('cohort-todos', todos), [todos]);
  useEffect(() => {
    const onKey = (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
      if (!typing && (e.key === '/' || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)))) { e.preventDefault(); setSearchOpen(true); }
      if (e.key === 'Escape' && !typing) { setPanel(null); setRailOpen(false); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const view = route.view;
  const isSession = view.startsWith('session:');
  const notesSlug = view.startsWith('notes:') ? view.slice('notes:'.length) : null;
  // signed out, only notes pages are open: moving anywhere else reloads into the sign-in page (src/main.jsx)
  useEffect(() => { if (!me && !notesSlug) location.reload(); }, [me, notesSlug]);
  const resSet = view.startsWith('resources/') ? setOf(view.slice('resources/'.length), RESOURCES) || { title: 'Resources', files: [] } : null;
  const sessionKey = isSession ? view.slice('session:'.length) : null;

  // Recent (2026-12-12, the user: "overview should be the most recent things the particular user interacted with"):
  // what this person opened last (pages, sessions, notes, files, recordings, tools), newest first. Kept per signed-in
  // email in this browser, so two people on one computer each see their own.
  const recentKey = 'cohort-recent:' + (me?.email || 'guest').toLowerCase();
  // only actual things (files, recordings, notes, sessions, tools), not section pages (the user: "recents should be the
  // actual files/ resources and not the groups"); page visits saved before that are dropped
  const [recent, setRecent] = useState(() => load(recentKey, []).filter((e) => !String(e.id).startsWith('view:')));
  const [autoplay, setAutoplay] = useState(null);
  useEffect(() => save(recentKey, recent), [recentKey, recent]);
  // What the Recent shelf shows is fixed on arrival, so opening something doesn't shuffle the cards under the pointer;
  // it catches up the next time Overview is visited (the user, 2026-12-21). Removing and clearing show at once.
  const [shelf, setShelf] = useState(recent);
  useLayoutEffect(() => { if (view === 'overview') setShelf(recent); }, [view]); // eslint-disable-line react-hooks/exhaustive-deps
  const editRecent = (fn) => { setRecent(fn); setShelf(fn); };
  // clearing says so, and can be taken back (the user, 2026-12-21); anything opened in the meantime stays on top
  const clearRecent = () => {
    const was = recent;
    editRecent(() => []);
    toast({ tone: 'info', icon: Delete02Icon, title: 'Recent cleared', desc: `${was.length} ${was.length === 1 ? 'item' : 'items'} removed`, duration: 6000,
      action: { label: 'Undo', onClick: () => editRecent((cur) => [...cur, ...was.filter((x) => !cur.some((y) => y.id === x.id))].slice(0, 12)) } });
  };
  const track = useCallback((e) => setRecent((cur) => [{ ...e, at: Date.now() }, ...cur.filter((x) => x.id !== e.id)].slice(0, 12)), []);
  useEffect(() => {
    if (view === 'overview' || view === 'notfound') return;
    if (isSession) { if (SESSIONS[sessionKey]) track({ id: 'session:' + sessionKey, kind: 'Session', label: SESSIONS[sessionKey].title }); return; }
    if (notesSlug) { track({ id: 'notes:' + notesSlug, kind: 'Class notes', label: NOTES[notesSlug]?.title || 'Class notes' }); return; }
  }, [view]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const name = isSession ? SESSIONS[sessionKey]?.title : view === 'notfound' ? 'Page not found' : resSet ? resSet.title : VIEWS[view];
    document.title = `${name || 'Overview'} · Cohort | ${BRAND}`;
  }, [view, isSession, sessionKey]);

  const toTop = () => requestAnimationFrame(() => {
    document.querySelector('.ws-center')?.scrollTo?.({ top: 0 });
    window.scrollTo?.({ top: 0 });
  });
  const go = (v) => {
    if (v === view) return;
    const depth = route.depth + 1;
    history.pushState({ depth }, '', pathOf(v));
    setRoute({ view: v, depth });
    toTop();
  };
  const back = () => history.back();
  // The overview (homepage) holds only Resources and To-dos; the other cards live on their own pages.
  const ON_OVERVIEW = ['live', 'recent', 'resources', 'tools']; // 2026-12-12 (the user): Pinned out of the main pane, it stays in the left rail. // 2026-12-03 (the user): Pinned, then Shared in DesignTales, then external tools. Overview order follows `blocks`. // 2026-12-03: calendar and to-dos hidden for now (the user); add 'calendar' back first once dates exist
  const visible = (k) => (view === 'overview' ? ON_OVERVIEW.includes(k) && !(shelf.length > 0 && (k === 'resources' || k === 'tools')) : view === k);
  const openDay = (key) => setPanel((cur) => (cur?.type === 'day' && cur.key === key ? null : { type: 'day', key }));
  const showDay = (key) => setPanel({ type: 'day', key });
  const openSession = (key) => {
    if (SESSIONS[key]) track({ id: 'session:' + key, kind: 'Session', label: SESSIONS[key].title });
    if (!SESSION_PAGES[key]) { showDay(key); return; }
    setPanel(null);
    go('session:' + key);
  };
  const markOpened = (item) => setOpened((cur) => (cur.includes(fileKey(item)) ? cur : [...cur, fileKey(item)]));
  const showResource = (item) => { markOpened(item); track({ id: 'res:' + fileKey(item), kind: item.kind || 'File', label: item.name }); setPanel({ type: 'resource', item }); };
  // a file opened straight from its picture: noted, without its details
  const openedFile = (item) => { markOpened(item); track({ id: 'res:' + fileKey(item), kind: item.kind || 'File', label: item.name }); };
  const openedLetter = (e) => track({ id: 'letter:' + e.slug, kind: 'Letter', label: e.title });
  // reopen something from Recent
  const reopen = (e) => {
    const [kind, ...rest] = e.id.split(':'); const key = rest.join(':');
    if (kind === 'view') go(key);
    else if (kind === 'session') openSession(key);
    else if (kind === 'notes') go('notes:' + key);
    else if (kind === 'rec') { setAutoplay(key); go('recordings'); }
    else if (kind === 'res') { const r = findRes(key); if (r) showResource(r); }
    else if (kind === 'letter') { track(e); window.open(essayUrl(key), '_blank', 'noreferrer'); }
    else if (kind === 'tool') { const t = TOOLS.find((x) => x.name === key); if (t) { track(e); window.open(t.href, '_blank', 'noreferrer'); } }
  };

  // Pinned replaces Recents (the user, 2026-12-03): the two handbooks start pinned; files are pinned or unpinned
  // from their details panel.
  // pins saved by name before files were keyed by id (2026-12-12) are moved over to ids
  const [pinned, setPinned] = useState(() => load('cohort-pinned', ['res:directing-type', 'res:ai-literacy'])
    .map((id) => { if (!id.startsWith('res:')) return id; const r = findRes(id.slice(4)); return r ? 'res:' + fileKey(r) : id; }));
  useEffect(() => save('cohort-pinned', pinned), [pinned]);
  const togglePin = useCallback((id) => setPinned((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id])), []);
  // two-finger click on a file, in Resources, Pinned and the left rail
  const fileMenu = (f) => {
    const id = 'res:' + fileKey(f);
    const href = f.href && f.href !== '#' ? f.href : null;
    return [
      { label: 'Open', onSelect: () => (href ? (track({ id, kind: f.kind || 'File', label: f.name }), window.open(href, '_blank', 'noreferrer')) : showResource(f)) },
      { label: 'Show details', onSelect: () => showResource(f) },
      '-',
      { label: pinned.includes(id) ? 'Unpin' : 'Pin', onSelect: () => togglePin(id) },
      { label: 'Copy link', hidden: !href, onSelect: () => copyText(href, toast) },
    ];
  };

  // Live session announcement, once per browser session
  useEffect(() => {
    if (!LIVE_SESSION.live || LIVE_SESSION.date !== todayKey) return;
    try { if (sessionStorage.getItem('live-toast')) return; sessionStorage.setItem('live-toast', '1'); } catch (e) { /* storage unavailable */ }
    const t = setTimeout(() => toast({
      tone: 'live', icon: Video01Icon, duration: Infinity,
      title: LIVE_SESSION.title + ' is live', desc: 'Today · Google Meet',
      action: { label: 'Join', href: MEET_LINK }, secondary: { label: 'Details', onClick: () => showDay(LIVE_SESSION.date) },
    }), 600);
    return () => clearTimeout(t);
  }, []);

  // the Frames perk, once per browser for a signed-in student: which email unlocks Pro, and where to open it
  useEffect(() => {
    const frames = TOOLS.find(isFrames);
    if (!me || me.role === 'admin' || !frames) return;
    try { if (localStorage.getItem('frames-perk-toast')) return; } catch (e) { return; }
    // the flag is set when the note shows, not before: the dashboard remounts once fresh data arrives, which cancels the timer
    const t = setTimeout(() => { try { localStorage.setItem('frames-perk-toast', '1'); } catch (e) { /* storage unavailable */ } toast({
      tone: 'info', icon: SparklesIcon, duration: 12000,
      title: 'Frames Pro is on us for a month',
      desc: 'Open Frames from Tools and sign in with Google using ' + me.email + '.',
      action: { label: 'Open Frames', href: frames.href }, secondary: { label: 'How it works', onClick: () => { location.href = '/frames'; } },
    }); }, 1400);
    return () => clearTimeout(t);
  }, [me]);

  const shortD = (k) => fromKey(k).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  /* Left rail: a basic menu, then pinned items. */
  // UI elements, Type anatomy and Input playground left out of the menu (the user, 2026-12-03); their pages still exist
  const MENU = [['overview', 'Overview'], ['calendar', 'Calendar'], ['resources', 'Resources'], ['letters', 'Letters'], ['recordings', 'Recordings']]; // Recordings below Letters (the user, 2026-12-22)   // Timeline removed 2026-12-13
  // To-dos and Tools sit in their own group above Pinned (the user, 2026-12-03)
  const MORE = [['todos', 'To-dos'], ['tools', 'Tools'], ['joining', 'Cohort']]; // named Cohort in the sidebar, as the user drew it (2026-12-22)
  const menuItem = ([k, label]) => ({ key: k, label, icon: NAV_ICONS[k], art: k, current: view === k || (k === 'resources' && !!resSet), onClick: () => { setPanel(null); go(k); },
    menu: [{ label: 'Open', onSelect: () => { setPanel(null); go(k); } }, { label: 'Open in new tab', onSelect: () => window.open(pathOf(k), '_blank') },
      { label: 'Copy link', onSelect: () => copyText(location.origin + pathOf(k), toast) }] });
  const unpinMenu = (id, open) => [{ label: 'Open', onSelect: open }, '-', { label: 'Unpin', onSelect: () => togglePin(id) }];
  const pinnedItems = pinned.map((id) => {
    const i = id.indexOf(':'); const kind = id.slice(0, i); const key = id.slice(i + 1);
    if (kind === 'view' && VIEWS[key]) return { key: id, label: VIEWS[key], icon: NAV_ICONS[key], art: key, current: view === key, onClick: () => { setPanel(null); go(key); }, menu: unpinMenu(id, () => { setPanel(null); go(key); }) };
    if (kind === 'session' && SESSIONS[key] && SESSION_PAGES[key]) return { key: id, label: SESSIONS[key].title, icon: Mortarboard01Icon, current: view === id, onClick: () => openSession(key), menu: unpinMenu(id, () => openSession(key)) };
    if (kind === 'day' && SESSIONS[key]) return { key: id, label: SESSIONS[key].title, icon: Calendar03Icon, count: shortD(key), current: panel?.type === 'day' && panel.key === key, onClick: () => showDay(key), menu: unpinMenu(id, () => showDay(key)) };
    if (kind === 'res') {
      const r = findRes(key);
      if (r) { const ic = /class notes/i.test(r.kind || '') ? Note01Icon : KIND_ICONS[r.icon] || Book02Icon; return { key: id, label: r.name, icon: ic, art: ic === Book02Icon ? 'book' : undefined, current: panel?.type === 'resource' && fileKey(panel.item) === fileKey(r), onClick: () => showResource(r), menu: fileMenu(r) }; }
    }
    return null;
  }).filter(Boolean);
  const groups = [
    { label: 'Menu', items: MENU.map(menuItem) },
    { label: 'Workspace', showLabel: true, items: MORE.map(menuItem) },
    { label: 'Pinned', showLabel: true, items: pinnedItems, empty: 'Pin a file from its details to keep it here.' },
  ];

  const rightMeta = [
    { icon: 'type', text: `${COHORT.name} #${COHORT.number}` },
    { icon: 'clock', text: fromKey(todayKey).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) },
  ];

  const crumbs = isSession
    ? [{ label: 'Sessions', onClick: () => go('overview') }, { label: SESSIONS[sessionKey]?.title }]
    : view === 'overview' ? []
      : notesSlug ? [{ label: 'Resources', onClick: () => go('resources') }, { label: NOTES[notesSlug].title + ' · notes' }]
      : resSet ? [{ label: 'Resources', onClick: () => go('resources') }, { label: resSet.title }]
      : [{ label: view === 'notfound' ? 'Page not found' : VIEWS[view] }];

  const menuFor = (k) => (view === k ? null : (
    <CardMenu label={VIEWS[k] + ' options'} items={[{ label: 'Open ' + VIEWS[k], onClick: () => go(k) }]} />
  ));

  const searchIndex = useMemo(() => [
    ...Object.entries(VIEWS).map(([k, label]) => ({ id: 'view:' + k, group: 'Pages', label, onPick: () => go(k) })),
    ...sessionKeys().map((k) => ({ id: 'session:' + k, group: 'Sessions', label: SESSIONS[k].title, hint: shortD(k), art: <SearchArt id={'session:' + k} label={SESSIONS[k].title} />,
      keywords: SESSIONS[k].tags.map((t) => t.label).join(' '), onPick: () => openSession(k) })),
    ...RESOURCES.map((r) => ({ id: 'res:' + fileKey(r), group: 'Resources', label: r.name, hint: r.kind,
      card: { meta: r.when, thumb: <FileThumb file={r} />, artHref: r.href && r.href !== '#' ? r.href : undefined, onArtOpen: () => openedFile(r), menu: fileMenu(r), pinned: pinned.includes('res:' + fileKey(r)), onUnpin: () => togglePin('res:' + fileKey(r)) },
      onPick: () => { go('resources'); showResource(r); } })),
    ...ESSAYS.map((e) => ({ id: 'letter:' + e.slug, group: 'Letters', label: e.title, hint: e.date, card: { meta: e.date, thumb: <ItemArt art={letterArt(e)} /> }, keywords: e.dek + ' ' + e.topic,
      onPick: () => { openedLetter(e); window.open(essayUrl(e), '_blank', 'noreferrer'); } })),
    ...todos.map((t) => ({ id: 'todo:' + t.id, group: 'To-dos', label: t.text, hint: t.done ? 'Done' : 'Open', onPick: () => go('todos') })),
    ...TOOLS.map((t) => ({ id: 'tool:' + t.name, group: 'Tools', label: t.name, art: <SearchArt id={'tool:' + t.name} label={t.name} />, hint: isFrames(t) ? FRAMES_PERK + ' · opens in a new tab' : 'Opens in a new tab', onPick: () => window.open(t.href, '_blank', 'noreferrer') })),
  ], [todos, pinned]);

  // the pinned files, as their own shelf on the overview (above the shared files)
  const pinnedFiles = RESOURCES.filter((r) => pinned.includes('res:' + fileKey(r)));
  const blocks = [
    ['live', call && <LiveNow call={call} onDetails={showDay} />],
    ['recent', shelf.length > 0 && <Recent items={shelf} onOpenFile={openedFile} selected={panel?.type === 'resource' ? 'res:' + fileKey(panel.item) : panel?.type === 'day' ? 'session:' + panel.key : null} pinned={pinned} onUnpin={togglePin} onOpen={reopen} onClear={clearRecent} onRemove={(id) => editRecent((cur) => cur.filter((x) => x.id !== id))} />],
    ['pinned', pinnedFiles.length > 0 && <FileManager menuFor={fileMenu} onOpenFile={openedFile} pinned={pinned} onPin={(f) => togglePin('res:' + fileKey(f))} files={pinnedFiles} title="Pinned" label="Pinned" selected={panel?.type === 'resource' ? fileKey(panel.item) : null} onSelect={showResource} compact />],
    ['calendar', <Calendar big={view === 'calendar'} todayKey={todayKey} onOpenDay={openDay} selectedKey={panel?.type === 'day' ? panel.key : null} />],
    ['resources', <FileManager menuFor={fileMenu} onOpenFile={openedFile} pinned={pinned} onPin={(f) => togglePin('res:' + fileKey(f))} files={RESOURCES} selected={panel?.type === 'resource' ? fileKey(panel.item) : null} onSelect={showResource} compact={view === 'overview'} flat={view === 'resources'} setHref={setHref} onShowAll={(s) => go('resources/' + s)} />],
    ['todos', <Todos todos={todos} setTodos={setTodos} query="" />],
    ['tools', <Tools menu={menuFor('tools')} title={view === 'overview' ? 'External tools' : 'Bookmarked tools'} onOpen={(t) => track({ id: 'tool:' + t.name, kind: 'Tool', label: t.name })} />],
  ];

  const inspectorOpen = !!panel;
  return (
    <ToastCtx.Provider value={toast}>
    <div className="ws-app" data-slim={slim || undefined}>
      <LeftRail groups={groups} tail={me ? menuItem(['community', VIEWS.community]) : null} slim={slim} onSlim={() => setSlim((v) => !v)} open={railOpen} onClose={() => setRailOpen(false)} foot={!me ? (
        <a className="ws-me ws-me-in" href="/dashboard?signin=start"><span className="ws-me-face" aria-hidden="true">→</span><span className="ws-me-text"><b>Sign in</b><i>with Google or email</i></span></a>
      ) : (
        <div className="ws-me">
          <button type="button" className="ws-me-open" aria-current={view.startsWith('profile') ? 'page' : undefined} onClick={() => { setRailOpen(false); setPanel(null); go('profile'); }} title="Your profile">
            <MeFace me={me} />
            <span className="ws-me-text"><b>{me.name || me.email.split('@')[0]}</b><i>{planOf(me)}</i></span>
          </button>
        </div>
      )} />

      <main className="ws-center main">
        <TopBar canBack={route.depth > 0} onBack={back} crumbs={crumbs} onSearch={() => setSearchOpen(true)} onMenu={() => setRailOpen(true)} onSettings={() => setPanel((p) => (p?.type === 'settings' ? null : { type: 'settings' }))} settingsOpen={panel?.type === 'settings'} />
        <div className="ws-col" data-view={resSet ? 'resources' : view}>
          {isSession && SESSION_PAGES[sessionKey] && (
            <SessionPage dayKey={sessionKey} onOpenDay={showDay} onOpenSession={openSession} onBack={() => go('overview')} />
          )}
          {notesSlug && <Notes slug={notesSlug} />}
          {view === 'recordings' && <Recordings me={me} toast={toast} autoplay={autoplay} notesFor={(r) => { const s = notesSlugFor(r.title); return s ? () => go('notes:' + s) : null; }} onPlay={(r) => track({ id: 'rec:' + r.id, kind: 'Recording', label: r.title, date: r.date })} />}
          {view.startsWith('profile') && (me ? <Profile me={me} Face={MeFace} tab={view} onTab={(k) => go(k)} /> : <NotFound path={location.pathname} go={go} />)}
          {view === 'notfound' && <NotFound path={location.pathname} go={go} />}
          {resSet && (
            <div key={view} className="ws-app-panel" id="blk-resource-set">
              <FileManager full title={resSet.title} label={resSet.title} menuFor={fileMenu} onOpenFile={openedFile} pinned={pinned} onPin={(f) => togglePin('res:' + fileKey(f))} files={resSet.files}
                selected={panel?.type === 'resource' ? fileKey(panel.item) : null} onSelect={showResource} />
            </div>
          )}
          {view === 'letters' && <Letters onOpen={openedLetter} />}
          {view === 'community' && <Community me={me} />}
          {view === 'joining' && <JoiningGuide go={go} />}
          {view === 'elements' && <ElementsPage />}
          {view === 'anatomy' && <Block id="blk-anatomy" title="Type anatomy" desc="The named parts of a letter, measured from the live font. Pick a term to see it drawn." wide><TypeAnatomy query="" selected={anatomyTerm} onSelect={setAnatomyTerm} /></Block>}
          {view === 'inputs' && <Block id="blk-inputs" title="Input playground" desc="Every input in one place. Change the settings and the preview updates." wide><InputPlayground query="" /></Block>}
          {/* Tools and the lobby are apps, not articles: their panels sit straight in the column. */}
          {!isSession && !notesSlug && !['elements', 'anatomy', 'inputs', 'recordings', 'letters', 'joining', 'community', 'profile', 'profile/billing', 'notfound'].includes(view) && blocks.filter(([k, node]) => node && visible(k)).map(([k, node]) => (
            <div key={k} className="ws-app-panel" id={'blk-' + k}>{node}</div>
          ))}
        </div>
      </main>

      <Inspector open={inspectorOpen} onClose={() => setPanel(null)} meta={rightMeta}
        label={panel?.type === 'resource' ? 'Resource details' : panel?.type === 'day' ? 'Session details' : panel?.type === 'settings' ? 'Settings' : 'Details'}>
        {/* Settings draws out the right panel instead of replacing the page (the user, 2026-12-22) */}
        {panel?.type === 'settings' && <SettingsPage />}
        {panel?.type === 'resource' && <ResourceDetails item={panel.item} pinned={pinned.includes('res:' + fileKey(panel.item))} onTogglePin={() => togglePin('res:' + fileKey(panel.item))} onOpenDay={showDay} />}
        {panel?.type === 'day' && (
          <DayDetails dayKey={panel.key} onOpenDay={showDay}
            onOpenPage={SESSION_PAGES[panel.key] && view !== 'session:' + panel.key ? () => openSession(panel.key) : null} />
        )}
      </Inspector>

      {(railOpen || inspectorOpen) && (
        <div className={'ws-scrim' + (railOpen ? ' for-left' : ' for-right')} aria-hidden="true"
          onClick={() => { setRailOpen(false); setPanel(null); }} />
      )}
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} index={searchIndex} onPick={(it) => it.onPick()} />
      <Toaster toasts={toasts} onDismiss={dismiss} />
      <ContextMenuHost />
    </div>
    </ToastCtx.Provider>
  );
}
