import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../supabase.js';
import { WsIcon, TopRight } from '../Workspace.jsx';
import ItemCard, { CardSet } from '../ItemCard.jsx';
import ItemArt, { toolArt } from '../ItemArt.jsx';
import { FileThumb } from '../FileManager.jsx';
import { ContextMenuHost } from '../ContextMenu.jsx';
import '../styles.css';
import '../workspace.css';
import './admin.css';

/* ==========================================================================
   Admin: edit everything the public site shows. Sign-in is a one-time link by
   email, sent only to addresses on the admins list; the site's Worker
   (worker/index.js) lets only signed-in admins write.
   ========================================================================== */

const ICONS = ['recording', 'font', 'audio', 'zip', 'book'];
const pad = (n) => String(n).padStart(2, '0');
const toLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const fromLocalInput = (v) => (v ? new Date(v).toISOString() : new Date().toISOString());
const cardDate = (k) => new Date(k + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(k.slice(0, 4) === String(new Date().getFullYear()) ? {} : { year: 'numeric' }) });
const errText = (e) => e?.message || String(e);

/* ---------- Collections: one config per table ---------- */
const COLLECTIONS = {
  students: {
    table: 'cohort_students', label: 'Students', one: 'student',
    desc: 'Everyone with access to the dashboard: this cohort’s students and past ones. They sign in with Google or an email link, using the address listed here, and can watch their cohort’s recordings. One card per person per cohort; delete it to remove their access.',
    order: [['cohort_number', false], ['email', true]],
    blank: () => ({ email: '', cohort_number: '1', full_name: '', added_at: new Date().toISOString() }),
    title: (r) => r.full_name || r.email || 'New student',
    meta: (r) => [r.full_name ? r.email : null, `Cohort ${r.cohort_number}`].filter(Boolean).join(' · '),
    thumb: (r) => <ItemArt art={{ type: 'person', text: r.full_name || r.email }} />, wrap: true,
    fields: [
      { key: 'email', label: 'Email', type: 'text', required: true, hint: 'The address they’ll sign in with (Google or an email link).' },
      { key: 'cohort_number', label: 'Cohort', type: 'text', required: true, placeholder: '1' },
      { key: 'full_name', label: 'Name', type: 'text' },
    ],
  },
  recordings: {
    table: 'recordings', label: 'Recordings', one: 'recording',
    desc: 'Class recordings on the dashboard’s Recordings page. Only that cohort’s students (and admins) can play them. The video files themselves are uploaded separately.',
    order: [['cohort_number', false], ['date', true]],
    blank: () => ({ title: '', cohort_number: '1', date: '', file_key: '', published: true }),
    title: (r) => r.title || 'Untitled recording',
    meta: (r) => [`Cohort ${r.cohort_number}`, r.date ? cardDate(r.date) : null].filter(Boolean).join(' · '),
    thumb: (r) => <ItemArt art={{ type: 'notes', text: r.title }} />,
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'cohort_number', label: 'Cohort', type: 'text', required: true },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'file_key', label: 'Video file', type: 'text', hint: 'Where the video sits in storage, e.g. cohort-1/2026-03-14.mp4.' },
      { key: 'published', label: 'Show on the dashboard', type: 'bool' },
    ],
  },
  sessions: {
    table: 'sessions', label: 'Sessions', one: 'session',
    desc: 'Each session shows on the home page, the calendar and in search. Add a page to give it a long-form reading page.',
    order: [['date', true]],
    blank: () => ({ date: '', title: '', time_label: '6:00 PM WAT', tags: [], page: null, published: true }),
    title: (r) => r.title || 'Untitled session',
    meta: (r) => [r.date ? cardDate(r.date) : 'No date', r.time_label, r.page ? 'Has page' : null].filter(Boolean).join(' · '),
    thumb: (r) => <ItemArt art={{ type: 'notes', text: r.title }} />,
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'date', label: 'Date', type: 'date', required: true, hint: 'One session per day. The date is its address on the site.' },
      { key: 'time_label', label: 'Time', type: 'text', placeholder: '6:00 PM WAT' },
      { key: 'tags', label: 'Topics', type: 'tags' },
      { key: 'published', label: 'Show on the site', type: 'bool' },
      { key: 'page', label: 'Session page', type: 'json', hint: 'The long-form page as JSON. Leave empty for sessions without a page.' },
    ],
  },
  resources: {
    table: 'resources', label: 'Resources', one: 'resource', sortable: true,
    desc: 'Files and links shared with the cohort. The order here is the order on the site.',
    order: [['position', true], ['added_at', false]],
    blank: () => ({ name: '', kind: '', icon: 'zip', href: '', added_at: new Date().toISOString(), published: true }),
    title: (r) => r.name || 'Untitled resource',
    meta: (r) => r.kind || r.icon,
    thumb: (r) => <FileThumb file={r} />,
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'kind', label: 'Type', type: 'text', placeholder: 'Font, Video, ZIP archive…' },
      { key: 'icon', label: 'Icon', type: 'select', options: ICONS },
      { key: 'href', label: 'Link', type: 'url', placeholder: 'https://' },
      { key: 'added_at', label: 'Added', type: 'datetime', hint: 'Shown as “4 days ago” on the site.' },
      { key: 'published', label: 'Show on the site', type: 'bool' },
    ],
  },
  tools: {
    table: 'tools', label: 'Tools', one: 'tool', sortable: true,
    desc: 'Bookmarked tools on the Tools card and in search.',
    order: [['position', true]],
    blank: () => ({ name: '', mark: '', color: '#1d1d1f', href: '', published: true }),
    title: (r) => r.name || 'Untitled tool',
    meta: (r) => (r.href || '').replace(/^https?:\/\/(www\.)?/, ''),
    thumb: (r) => <ItemArt art={toolArt(r)} />,
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'mark', label: 'Letter', type: 'text', placeholder: 'F', max: 2 },
      { key: 'color', label: 'Colour', type: 'color' },
      { key: 'href', label: 'Link', type: 'url', placeholder: 'https://' },
      { key: 'published', label: 'Show on the site', type: 'bool' },
    ],
  },
  starter_todos: {
    table: 'starter_todos', label: 'Starter to-dos', one: 'to-do', sortable: true,
    desc: 'The list a new visitor starts with. After that, each person’s to-dos live in their own browser.',
    order: [['position', true]],
    blank: () => ({ text: '', done: false }),
    title: (r) => r.text || 'Untitled to-do',
    meta: (r) => (r.done ? 'Starts ticked' : 'Starts open'),
    thumb: (r) => <ItemArt art={{ type: 'text', text: r.text }} />,
    fields: [
      { key: 'text', label: 'To-do', type: 'text', required: true },
      { key: 'done', label: 'Starts ticked', type: 'bool' },
    ],
  },
};

const NAV = [
  { group: 'Site', items: [['settings', 'Settings']] },
  { group: 'Content', items: [['sessions', 'Sessions'], ['resources', 'Resources'], ['tools', 'Tools'], ['starter_todos', 'Starter to-dos']] },
  { group: 'Past cohorts', items: [['recordings', 'Recordings'], ['students', 'Past students']] },
  { group: 'People', items: [['registrations', 'Registrations'], ['signups', 'Newsletter signups'], ['newsletter', 'Newsletter'], ['free-class', 'Free class'], ['feedback', 'Feedback']] },
  { group: 'Access', items: [['admins', 'Admins']] },
];

/* ---------- Toasts ---------- */
function useToasts() {
  const [list, setList] = useState([]);
  const push = useCallback((t) => {
    const id = Math.random();
    setList((l) => [...l.slice(-2), { id, ...t }]);
    setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), t.tone === 'error' ? 6000 : 3000);
  }, []);
  const node = (
    <ol className="adm-toasts" aria-live="polite">
      {list.map((t) => <li key={t.id} className={'adm-toast ' + (t.tone || '')}>{t.text}</li>)}
    </ol>
  );
  return [push, node];
}

/* ---------- Fields ---------- */
function Field({ f, value, onChange, error }) {
  const id = 'f-' + f.key;
  const common = { id, 'aria-invalid': !!error || undefined, 'aria-describedby': f.hint || error ? id + '-h' : undefined };
  let control;
  if (f.type === 'bool') {
    return (
      <label className="adm-check">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
        <span className={'check' + (value ? ' on' : '')} aria-hidden="true">{value && '✓'}</span>
        {f.label}
      </label>
    );
  }
  if (f.type === 'select') {
    control = <select {...common} className="adm-input adm-select" value={value || ''} onChange={(e) => onChange(e.target.value)}>{f.options.map((o) => <option key={o} value={o}>{o}</option>)}</select>;
  } else if (f.type === 'color') {
    control = (
      <div className="adm-color">
        <input type="color" aria-label={f.label + ' picker'} value={/^#[0-9a-f]{6}$/i.test(value || '') ? value : '#000000'} onChange={(e) => onChange(e.target.value)} />
        <input {...common} className="adm-input" value={value || ''} onChange={(e) => onChange(e.target.value)} />
      </div>
    );
  } else if (f.type === 'datetime') {
    control = <input {...common} type="datetime-local" className="adm-input" value={toLocalInput(value)} onChange={(e) => onChange(fromLocalInput(e.target.value))} />;
  } else if (f.type === 'tags') {
    control = <TagsField value={value || []} onChange={onChange} />;
  } else if (f.type === 'json') {
    control = <JsonField value={value} onChange={onChange} id={id} />;
  } else {
    control = (
      <input {...common} className="adm-input" type={f.type === 'url' ? 'url' : f.type === 'date' ? 'date' : 'text'}
        value={value ?? ''} placeholder={f.placeholder} maxLength={f.max}
        onChange={(e) => onChange(e.target.value)} />
    );
  }
  return (
    <div className={'adm-field' + (f.type === 'json' ? ' wide' : '')}>
      <label htmlFor={id}>{f.label}{f.required && <span className="adm-req" aria-hidden="true"> *</span>}</label>
      {control}
      {(error || f.hint) && <p id={id + '-h'} className={'adm-hint' + (error ? ' err' : '')}>{error || f.hint}</p>}
    </div>
  );
}

function TagsField({ value, onChange }) {
  const set = (i, patch) => onChange(value.map((t, j) => (j === i ? { ...t, ...patch } : t)));
  return (
    <div className="adm-tags">
      {value.map((t, i) => (
        <div className="adm-tag" key={i}>
          <input type="color" aria-label={`Topic ${i + 1} colour`} value={/^#[0-9a-f]{6}$/i.test(t.color) ? t.color : '#6A45FF'} onChange={(e) => set(i, { color: e.target.value })} />
          <input className="adm-input" aria-label={`Topic ${i + 1} name`} value={t.label} onChange={(e) => set(i, { label: e.target.value })} />
          <button type="button" className="adm-x" aria-label={`Remove topic ${t.label || i + 1}`} onClick={() => onChange(value.filter((_, j) => j !== i))}>×</button>
        </div>
      ))}
      <button type="button" className="adm-add" onClick={() => onChange([...value, { label: '', color: '#6A45FF', ink: '#ffffff' }])}>Add topic</button>
    </div>
  );
}

function JsonField({ value, onChange, id }) {
  const [text, setText] = useState(() => (value ? JSON.stringify(value, null, 2) : ''));
  const [err, setErr] = useState('');
  const last = useRef(value);
  useEffect(() => { if (value !== last.current) { last.current = value; setText(value ? JSON.stringify(value, null, 2) : ''); setErr(''); } }, [value]);
  const edit = (t) => {
    setText(t);
    if (!t.trim()) { setErr(''); last.current = null; onChange(null); return; }
    try {
      const v = JSON.parse(t);
      if (typeof v !== 'object' || Array.isArray(v) || v === null) throw new Error('The page must be a JSON object { … }.');
      setErr(''); last.current = v; onChange(v);
    } catch (e) { setErr(e.message); onChange(undefined); }
  };
  return (
    <>
      <textarea id={id} className="adm-input adm-json" spellCheck="false" value={text} onChange={(e) => edit(e.target.value)} placeholder="{ }" rows={14} />
      {err && <p className="adm-hint err" role="alert">JSON error: {err}</p>}
    </>
  );
}

/* ---------- Collection: list in the column, editor in the inspector ---------- */
function Collection({ cfg, toast, setInspector }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null); // row id or 'new'

  const load = useCallback(async () => {
    let q = supabase.from(cfg.table).select('*');
    cfg.order.forEach(([col, asc]) => { q = q.order(col, { ascending: asc }); });
    const { data, error: e } = await q;
    if (e) setError(errText(e)); else { setRows(data); setError(''); }
  }, [cfg]);
  useEffect(() => { setRows(null); setSelected(null); load(); }, [load]);
  useEffect(() => {
    const close = () => setSelected(null);
    window.addEventListener('adm-close-editor', close);
    return () => window.removeEventListener('adm-close-editor', close);
  }, []);

  // take the card at i and put it `by` places along
  const move = async (i, by) => {
    if (!by || !rows[i] || !rows[i + by]) return;
    const next = rows.slice(); next.splice(i + by, 0, next.splice(i, 1)[0]);
    setRows(next);
    const updates = next.map((r, idx) => (r.position === idx ? null : supabase.from(cfg.table).update({ position: idx }).eq('id', r.id))).filter(Boolean);
    const res = await Promise.all(updates);
    const bad = res.find((r) => r.error);
    if (bad) { toast({ tone: 'error', text: 'Couldn’t reorder: ' + errText(bad.error) }); }
    load();
  };

  const current = selected === 'new' ? cfg.blank() : rows?.find((r) => r.id === selected);
  useEffect(() => {
    if (!current) { setInspector(null); return; }
    setInspector(
      <Editor key={selected} cfg={cfg} row={current} isNew={selected === 'new'} toast={toast}
        onClose={() => setSelected(null)}
        onSaved={(id) => { load(); setSelected(id); }}
        onDeleted={() => { load(); setSelected(null); }}
        nextPosition={rows ? rows.length : 0}
      />,
    );
  }, [selected, rows]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="ws-block" aria-labelledby="adm-h">
      <div className="ws-block-head">
        <h2 id="adm-h">{cfg.label}</h2>
        <p>{cfg.desc}</p>
      </div>
      <div className="adm-list">
        <div className="card-head">
          <h2>{rows ? `${rows.length} ${rows.length === 1 ? cfg.one : cfg.label.toLowerCase()}` : 'Loading…'}</h2>
          <button type="button" className="ws-btn primary adm-new" onClick={() => setSelected('new')}>New {cfg.one}</button>
        </div>
        {error && <p className="adm-empty err">Couldn’t load: {error}</p>}
        {rows && rows.length === 0 && <p className="adm-empty">Nothing here yet. Add the first {cfg.one}.</p>}
        {rows && rows.length > 0 && (
          <CardSet label={cfg.label} full={cfg.sortable} items={rows} render={(r) => {
            const i = rows.indexOf(r);
            const name = cfg.title(r);
            return (
              <ItemCard key={r.id} name={name} meta={cfg.meta(r)} thumb={cfg.thumb(r)} wrap={cfg.wrap} selected={selected === r.id}
                onOpen={() => setSelected(selected === r.id ? null : r.id)}
                menu={[
                  { label: 'Edit', onSelect: () => setSelected(r.id) },
                  { label: 'Open link', hidden: !/^(https?:|\/)/.test(r.href || ''), onSelect: () => window.open(r.href, '_blank', 'noreferrer') },
                  ...(cfg.sortable ? ['-', { label: 'Move to the start', hidden: i === 0, onSelect: () => move(i, -i) }, { label: 'Move to the end', hidden: i === rows.length - 1, onSelect: () => move(i, rows.length - 1 - i) }] : []),
                ]}
                badge={(cfg.sortable || r.published === false) && (
                  <span className="adm-order">
                    {cfg.sortable && <>
                      <button type="button" className="ic-btn" aria-label={`Move ${name} earlier`} title="Move earlier" disabled={i === 0} onClick={() => move(i, -1)}>←</button>
                      <button type="button" className="ic-btn" aria-label={`Move ${name} later`} title="Move later" disabled={i === rows.length - 1} onClick={() => move(i, 1)}>→</button>
                    </>}
                    {r.published === false && <span className="ic-tag">Hidden</span>}
                  </span>
                )} />
            );
          }} />
        )}
      </div>
    </section>
  );
}

function Editor({ cfg, row, isNew, toast, onClose, onSaved, onDeleted, nextPosition }) {
  const [draft, setDraft] = useState(row);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(row);

  const save = async (e) => {
    e?.preventDefault();
    const errs = {};
    cfg.fields.forEach((f) => {
      if (f.required && !String(draft[f.key] ?? '').trim()) errs[f.key] = f.label + ' is required.';
      if (f.type === 'json' && draft[f.key] === undefined) errs[f.key] = 'Fix the JSON before saving.';
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const payload = {};
    cfg.fields.forEach((f) => { payload[f.key] = f.type === 'tags' ? (draft.tags || []).filter((t) => t.label.trim()) : draft[f.key]; });
    if (isNew && cfg.sortable) payload.position = nextPosition;
    const q = isNew
      ? supabase.from(cfg.table).insert(payload).select('id').single()
      : supabase.from(cfg.table).update(payload).eq('id', row.id).select('id').single();
    const { data, error } = await q;
    setBusy(false);
    if (error) {
      const msg = error.code === '23505' ? 'Another ' + cfg.one + ' already uses that date.' : errText(error);
      toast({ tone: 'error', text: 'Couldn’t save: ' + msg });
      return;
    }
    toast({ tone: 'ok', text: (isNew ? 'Added ' : 'Saved ') + cfg.title(draft) });
    onSaved(data.id);
  };

  const remove = async () => {
    setBusy(true);
    const { error } = await supabase.from(cfg.table).delete().eq('id', row.id);
    setBusy(false);
    if (error) { toast({ tone: 'error', text: 'Couldn’t delete: ' + errText(error) }); return; }
    toast({ tone: 'ok', text: 'Deleted ' + cfg.title(row) });
    onDeleted();
  };

  return (
    <form className="adm-editor" onSubmit={save} noValidate>
      <div className="adm-editor-head">
        <p className="adm-editor-kicker">{isNew ? 'New ' + cfg.one : 'Edit ' + cfg.one}</p>
        <button type="button" className="ws-close adm-close" onClick={onClose}>Close</button>
      </div>
      {cfg.fields.map((f) => (
        <Field key={f.key} f={f} value={draft[f.key]} error={errors[f.key]}
          onChange={(v) => setDraft((d) => ({ ...d, [f.key]: v }))} />
      ))}
      <div className="ws-actions adm-actions">
        <button type="button" className="ws-btn" onClick={onClose} disabled={busy}>Cancel</button>
        <button type="submit" className="ws-btn primary" disabled={busy || (!dirty && !isNew)} aria-busy={(busy) || undefined}>{busy ? 'Saving…' : isNew ? 'Add' : 'Save'}</button>
      </div>
      {!isNew && (
        <div className="adm-danger">
          {confirmDelete ? (
            <>
              <span>Delete “{cfg.title(row)}” for good?</span>
              <button type="button" className="adm-link danger" onClick={remove} disabled={busy}>Delete</button>
              <button type="button" className="adm-link" onClick={() => setConfirmDelete(false)}>Keep</button>
            </>
          ) : (
            <button type="button" className="adm-link danger" onClick={() => setConfirmDelete(true)}>Delete {cfg.one}</button>
          )}
        </div>
      )}
    </form>
  );
}

/* ---------- Settings: one row ---------- */
const SETTINGS_FIELDS = [
  { key: 'workspace', label: 'Workspace name', type: 'text', hint: 'Shown at the top of both rails.' },
  { key: 'brand', label: 'Brand', type: 'text', hint: 'Used in the browser tab title.' },
  { key: 'cohort_name', label: 'Cohort name', type: 'text' },
  { key: 'cohort_number', label: 'Cohort number', type: 'text' },
  { key: 'meet_link', label: 'Meet link', type: 'url', placeholder: 'https://meet.google.com/…' },
  { key: 'live_title', label: 'Live session title', type: 'text' },
  { key: 'live_date', label: 'Live session date', type: 'date', hint: 'On this day the site announces the session as live.' },
  { key: 'live_on', label: 'Announce the live session', type: 'bool' },
];
// What the front page (designtales.dev) shows; its long text is in src/register/copy.js
const FRONT_FIELDS = [
  { key: 'programme_name', label: 'Programme name', type: 'text', hint: 'The name at the top of the front page and in its tab title.' },
  { key: 'registration_open', label: 'Registration is open', type: 'bool' },
  { key: 'start_date', label: 'Cohort starts', type: 'date', hint: 'Leave empty to say it will be announced.' },
  { key: 'close_date', label: 'Registration closes', type: 'date' },
  { key: 'price', label: 'Price', type: 'text', placeholder: 'e.g. ₦150,000', hint: 'Shown as written. Leave empty to say it will be announced.' },
];

function Settings({ toast }) {
  const [row, setRow] = useState(null);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const { data, error } = await supabase.from('settings').select('*').eq('id', 1).single();
    if (error) toast({ tone: 'error', text: 'Couldn’t load settings: ' + errText(error) });
    else { setRow(data); setDraft(data); }
  }, [toast]);
  useEffect(() => { load(); }, [load]);
  if (!draft) return <p className="adm-empty">Loading settings…</p>;
  const dirty = JSON.stringify(draft) !== JSON.stringify(row);
  const save = async (e) => {
    e.preventDefault();
    const n = parseInt(draft.cohort_number, 10);
    if (!Number.isFinite(n) || n < 1) { toast({ tone: 'error', text: 'Cohort number must be a whole number.' }); return; }
    setBusy(true);
    const { id, updated_at, ...rest } = draft; // eslint-disable-line no-unused-vars
    const { error } = await supabase.from('settings').update({ ...rest, cohort_number: n, live_date: rest.live_date || null, start_date: rest.start_date || null, close_date: rest.close_date || null }).eq('id', 1);
    setBusy(false);
    if (error) toast({ tone: 'error', text: 'Couldn’t save: ' + errText(error) });
    else { toast({ tone: 'ok', text: 'Settings saved' }); load(); }
  };
  return (
    <section className="ws-block" aria-labelledby="adm-h">
      <div className="ws-block-head">
        <h2 id="adm-h">Settings</h2>
        <p>Names, the Meet link, the live-session announcement, and what the front page shows.</p>
      </div>
      <form className="card adm-card adm-form" onSubmit={save} noValidate>
        <div className="card-head"><h2>Site</h2></div>
        <div className="adm-form-grid">
          {SETTINGS_FIELDS.map((f) => (
            <Field key={f.key} f={f} value={draft[f.key]} onChange={(v) => setDraft((d) => ({ ...d, [f.key]: v }))} />
          ))}
        </div>
        <div className="card-head"><h2>Front page</h2></div>
        <div className="adm-form-grid">
          {FRONT_FIELDS.map((f) => (
            <Field key={f.key} f={f} value={draft[f.key]} onChange={(v) => setDraft((d) => ({ ...d, [f.key]: v }))} />
          ))}
        </div>
        <div className="ws-actions adm-actions">
          <button type="button" className="ws-btn" disabled={!dirty || busy} onClick={() => setDraft(row)}>Discard</button>
          <button type="submit" className="ws-btn primary" disabled={!dirty || busy} aria-busy={(busy) || undefined}>{busy ? 'Saving…' : 'Save settings'}</button>
        </div>
      </form>
    </section>
  );
}

/* ---------- Registrations ---------- */
// Everyone who filled in the form at /register (public.cohort_registrations; only admins can read it).
// Newest first, with a CSV download for spreadsheets and messaging tools.
function Registrations({ toast }) {
  const [rows, setRows] = useState(null);
  const load = useCallback(async () => {
    const { data, error } = await supabase.from('cohort_registrations').select('*').order('created_at', { ascending: false });
    if (error) toast({ tone: 'error', text: errText(error) }); else setRows(data);
  }, [toast]);
  useEffect(() => { load(); }, [load]);
  const remove = async (r) => {
    const { error } = await supabase.from('cohort_registrations').delete().eq('id', r.id);
    if (error) toast({ tone: 'error', text: errText(error) }); else { toast({ tone: 'ok', text: (r.full_name || r.email) + ' removed' }); load(); }
  };
  const csv = () => {
    const cols = ['created_at', 'cohort_number', 'full_name', 'email', 'whatsapp', 'location', 'level', 'link', 'goals', 'heard_from', 'paid_at', 'payment_ref'];
    const q = (x) => '"' + String(x ?? '').replace(/"/g, '""') + '"';
    const text = [cols.join(','), ...(rows || []).map((r) => cols.map((c) => q(r[c])).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
    a.download = 'cohort-registrations.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <section className="ws-block" aria-labelledby="reg-h">
      <div className="ws-block-head">
        <h2 id="reg-h">Registrations</h2>
        <p>Everyone who registered on the old cohort page, newest first.</p>
      </div>
      <div className="adm-list">
        <div className="card-head">
          <h2>{rows ? `${rows.length} ${rows.length === 1 ? 'registration' : 'registrations'}` : 'Loading…'}</h2>
          {rows && rows.length > 0 && <button type="button" className="ws-btn" onClick={csv}>Download CSV</button>}
        </div>
        <CardSet label="Registrations" items={rows || []} render={(r) => (
          <ItemCard key={r.id} name={r.full_name || r.email} wrap thumb={<ItemArt art={{ type: 'person', text: r.full_name || r.email }} />}
            badge={<span className="ic-tag">{r.paid_at ? 'Paid ' + new Date(r.paid_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Not paid'}</span>}
            meta={[r.full_name ? r.email : null, r.whatsapp, r.level, r.location, r.cohort_number ? '#' + r.cohort_number : null, new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })].filter(Boolean).join(' · ')}
            menu={[{ label: 'Remove', danger: true, onSelect: () => remove(r) }]} />
        )} />
      </div>
    </section>
  );
}

/* ---------- Newsletter signups (2026-12-20, the user: "lets also have an admin page for the newsletter signups") ----------
   Everyone who signed up: when, where on the site, and whether they're still subscribed. Reads the same list as the
   Newsletter page (GET /api/admin/newsletter); nothing here changes anyone's subscription. */
const SOURCE_LABEL = { cohort_3: 'Cohort 3 students', past_students: 'Past students', home_hero: 'Homepage (top)', home: 'Homepage (bottom)', article: 'Cohort article', newsletter_page: 'Newsletter page', subscribe: 'Subscribe page', footer: 'Page footer', owner: 'Added by you' };
const sourceLabel = (s) => SOURCE_LABEL[s] || (s ? s.replace(/_/g, ' ') : 'Unknown');
function Signups({ toast }) {
  const [subs, setSubs] = useState(null);
  const [q, setQ] = useState('');
  const [src, setSrc] = useState('all');
  const [status, setStatus] = useState('active');
  useEffect(() => { nlApi('').then((d) => setSubs(d.subscribers || [])).catch((e) => toast({ tone: 'error', text: e.message })); }, [toast]);
  const day = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
  const all = subs || [];
  const active = all.filter((s) => s.status === 'active');
  const week = active.filter((s) => Date.now() - new Date(s.created_at).getTime() < 7 * 864e5).length;
  const sources = [...new Set(all.map((s) => s.source || ''))].map((k) => [k, active.filter((s) => (s.source || '') === k).length]).sort((a, b) => b[1] - a[1]);
  const shown = all.filter((s) => (status === 'all' || (status === 'active') === (s.status === 'active'))
    && (src === 'all' || (s.source || '') === src) && (!q.trim() || s.email.toLowerCase().includes(q.trim().toLowerCase())));
  const csv = () => {
    const c = (x) => '"' + String(x ?? '').replace(/"/g, '""') + '"';
    const text = ['email,status,signed up at,signed up on,unsubscribed', ...shown.map((s) => [s.email, s.status, sourceLabel(s.source), s.created_at, s.unsubscribed_at].map(c).join(','))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = 'newsletter-signups.csv'; a.click(); URL.revokeObjectURL(a.href);
  };
  return (
    <section className="ws-block" aria-labelledby="su-h">
      <div className="ws-block-head">
        <h2 id="su-h">Newsletter signups</h2>
        <p>Everyone who signed up for the Design Tales newsletter, newest first. Write and send issues on the Newsletter page.</p>
      </div>
      <div className="adm-su-stats">
        <div className="card adm-su-stat"><span>Subscribed</span><strong>{subs ? active.length : '…'}</strong></div>
        <div className="card adm-su-stat"><span>New in the last 7 days</span><strong>{subs ? week : '…'}</strong></div>
        <div className="card adm-su-stat"><span>Unsubscribed</span><strong>{subs ? all.length - active.length : '…'}</strong></div>
      </div>
      <div className="adm-list">
        <div className="card-head adm-su-head">
          <input className="adm-input adm-su-search" type="search" placeholder="Search by email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search by email" />
          <select className="adm-input adm-su-select" value={src} onChange={(e) => setSrc(e.target.value)} aria-label="Where they signed up">
            <option value="all">Everywhere</option>
            {sources.map(([k, n]) => <option key={k} value={k}>{sourceLabel(k)} ({n})</option>)}
          </select>
          <select className="adm-input adm-su-select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
            <option value="active">Subscribed</option><option value="gone">Unsubscribed</option><option value="all">Everyone</option>
          </select>
          <button type="button" className="ws-btn" onClick={csv} disabled={!shown.length}>Download CSV</button>
        </div>
        {!subs ? <p className="adm-su-empty">Loading…</p> : !shown.length ? <p className="adm-su-empty">{all.length ? 'Nobody matches that.' : 'No signups yet.'}</p> : (
          <CardSet label="Signups" items={shown} render={(s) => (
            <ItemCard key={s.email} name={s.email} wrap thumb={<ItemArt art={{ type: 'person', text: s.email }} />}
              badge={s.status === 'active' ? undefined : <span className="ic-tag">Unsubscribed</span>}
              meta={[sourceLabel(s.source), day(s.created_at), s.status === 'active' ? null : 'left ' + day(s.unsubscribed_at)].filter(Boolean).join(' · ')} />
          )} />
        )}
      </div>
    </section>
  );
}

/* ---------- Newsletter (2026-12-09) ----------
   The Design Tales newsletter: who's subscribed, and issues written, previewed, tested and sent from here.
   The Worker does the work (worker/newsletter.js); sending goes in batches, so this calls it until none remain. */
const nlApi = async (path, body) => {
  const r = await fetch('/api/admin/newsletter' + path, body ? { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { credentials: 'same-origin' });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error?.message || 'Something went wrong. Try again.');
  return j.data;
};
const FORMAT_HINT = 'Blank line between paragraphs. ## for a heading, - for a list, **bold**, [link text](https://…).';

function Newsletter({ toast }) {
  const [data, setData] = useState(null);
  const [edit, setEdit] = useState(null); // { id?, subject, preheader, body, status }
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState('');
  const [showSubs, setShowSubs] = useState(false);
  const load = useCallback(() => nlApi('').then(setData).catch((e) => toast({ tone: 'error', text: e.message })), [toast]);
  useEffect(() => { load(); }, [load]);
  const active = (data?.subscribers || []).filter((s) => s.status === 'active');
  const gone = (data?.subscribers || []).length - active.length;
  const draft = edit && (!edit.status || edit.status === 'draft');

  const save = async (quiet) => {
    const d = await nlApi('/issue', { id: edit.id, subject: edit.subject, preheader: edit.preheader, body: edit.body });
    setEdit((e) => ({ ...e, id: d.id, status: e.status || 'draft' }));
    if (!quiet) toast({ tone: 'ok', text: 'Draft saved' });
    load();
    return d.id;
  };
  const run = (label, fn) => async () => { setBusy(label); try { await fn(); } catch (e) { toast({ tone: 'error', text: e.message }); } finally { setBusy(''); } };
  const showPreview = run('preview', async () => setPreview((await nlApi('/preview', edit)).html));
  const test = run('test', async () => { const id = draft ? await save(true) : edit.id; const d = await nlApi('/send', { id, test: true }); toast({ tone: 'ok', text: `Test sent to ${d.to}` }); });
  const sendAll = run('send', async () => {
    if (!edit.subject.trim() || !edit.body.trim()) throw new Error('Add a subject and some text first.');
    if (!window.confirm(`Send “${edit.subject}” to ${active.length} ${active.length === 1 ? 'subscriber' : 'subscribers'}? This can’t be undone.`)) return;
    const id = await save(true);
    let total = 0;
    for (let i = 0; i < 500; i++) {
      const d = await nlApi('/send', { id });
      total = d.total ?? total;
      if (d.done || !d.sent) break;
    }
    toast({ tone: 'ok', text: `Sent to ${total} ${total === 1 ? 'subscriber' : 'subscribers'}` });
    setEdit(null); setPreview(''); load();
  });
  const remove = run('delete', async () => { if (!window.confirm('Delete this draft?')) return; await nlApi('/delete', { id: edit.id }); setEdit(null); setPreview(''); load(); });
  const csv = () => {
    const q = (x) => '"' + String(x ?? '').replace(/"/g, '""') + '"';
    const text = ['email,status,source,subscribed,unsubscribed', ...data.subscribers.map((s) => [s.email, s.status, s.source, s.created_at, s.unsubscribed_at].map(q).join(','))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = 'newsletter-subscribers.csv'; a.click(); URL.revokeObjectURL(a.href);
  };
  const day = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

  if (edit) {
    return (
      <section className="ws-block" aria-labelledby="nl-ed-h">
        <div className="ws-block-head">
          <h2 id="nl-ed-h">{draft ? (edit.id ? 'Edit issue' : 'New issue') : 'Sent issue'}</h2>
          <p>{draft ? 'Write it, preview it, send yourself a test, then send it to everyone.' : `Sent ${day(edit.sent_at)} to ${edit.sent_count} subscribers.`}</p>
        </div>
        <div className="card adm-card adm-nl">
          <div className="adm-field"><label htmlFor="nl-subject">Subject (also the headline)</label>
            <input id="nl-subject" className="adm-input" value={edit.subject} disabled={!draft} onChange={(e) => setEdit({ ...edit, subject: e.target.value })} /></div>
          <div className="adm-field"><label htmlFor="nl-pre">Preview text (shown after the subject in the inbox)</label>
            <input id="nl-pre" className="adm-input" value={edit.preheader} disabled={!draft} onChange={(e) => setEdit({ ...edit, preheader: e.target.value })} /></div>
          <div className="adm-field"><label htmlFor="nl-body">Text</label>
            <textarea id="nl-body" className="adm-input adm-nl-body" rows={16} value={edit.body} disabled={!draft} onChange={(e) => setEdit({ ...edit, body: e.target.value })} />
            <span className="adm-nl-hint">{FORMAT_HINT}</span></div>
          <div className="adm-nl-actions">
            <button type="button" className="ws-btn" onClick={() => { setEdit(null); setPreview(''); }}>Back</button>
            {draft && <button type="button" className="ws-btn" disabled={!!busy} onClick={run('save', () => save())}>Save draft</button>}
            <button type="button" className="ws-btn" disabled={!!busy} onClick={showPreview}>{busy === 'preview' ? 'Loading…' : 'Preview'}</button>
            <button type="button" className="ws-btn" disabled={!!busy || !edit.subject.trim()} onClick={test}>{busy === 'test' ? 'Sending…' : 'Send me a test'}</button>
            {draft && <button type="button" className="ws-btn primary" disabled={!!busy || !active.length} onClick={sendAll}>{busy === 'send' ? 'Sending…' : `Send to ${active.length} ${active.length === 1 ? 'subscriber' : 'subscribers'}`}</button>}
            {draft && edit.id && <button type="button" className="adm-link danger" disabled={!!busy} onClick={remove}>Delete draft</button>}
          </div>
          {preview && <iframe className="adm-nl-preview" title="Email preview" srcDoc={preview} sandbox="" />}
        </div>
      </section>
    );
  }

  return (
    <section className="ws-block" aria-labelledby="nl-h">
      <div className="ws-block-head">
        <h2 id="nl-h">Newsletter</h2>
        <p>People sign up at the end of the article, on /newsletter and in the page footers.</p>
      </div>
      <div className="adm-list">
        <div className="card-head">
          <h2>{data ? `${active.length} ${active.length === 1 ? 'subscriber' : 'subscribers'}${gone ? ` · ${gone} unsubscribed` : ''}` : 'Loading…'}</h2>
          {data && data.subscribers.length > 0 && <span className="adm-nl-head-acts">
            <button type="button" className="ws-btn" onClick={() => setShowSubs((v) => !v)}>{showSubs ? 'Hide list' : 'Show list'}</button>
            <button type="button" className="ws-btn" onClick={csv}>Download CSV</button></span>}
        </div>
        {showSubs && <CardSet label="Subscribers" items={data.subscribers} render={(s) => (
          <ItemCard key={s.email} name={s.email} wrap thumb={<ItemArt art={{ type: 'person', text: s.email }} />}
            badge={s.status === 'active' ? undefined : <span className="ic-tag">Unsubscribed</span>}
            meta={[sourceLabel(s.source), day(s.status === 'active' ? s.created_at : s.unsubscribed_at)].filter(Boolean).join(' · ')} />
        )} />}
      </div>
      <div className="adm-list">
        <div className="card-head">
          <h2>Issues</h2>
          <span className="adm-nl-head-acts"><button type="button" className="ws-btn primary" onClick={() => setEdit({ subject: '', preheader: '', body: '' })}>New issue</button></span>
        </div>
        <CardSet label="Issues" items={data?.issues || []} render={(i) => (
          <ItemCard key={i.id} name={i.subject || 'Untitled draft'} thumb={<ItemArt art={{ type: 'text', text: i.subject || 'Untitled draft' }} />}
            onOpen={() => { setEdit({ ...i }); setPreview(''); }}
            badge={i.status === 'sent' ? undefined : <span className="ic-tag">{i.status === 'sending' ? 'Stopped part-way' : 'Draft'}</span>}
            meta={i.status === 'sent' ? `${day(i.sent_at)} · ${i.sent_count} ${i.sent_count === 1 ? 'person' : 'people'}` : i.status === 'sending' ? `${i.sent_count} sent so far` : day(i.created_at)} />
        )} />
        {data && !data.issues.length && <p className="adm-empty">No issues yet.</p>}
      </div>
    </section>
  );
}

/* ---------- Free class (2026-12-12) ----------
   Past students choose one Design Tales 3.0 class to attend free (/free-class, worker/freeclass.js). Who has booked
   which class, so they can be added to that day's invite and reminder; an admin can take a booking off. */
async function fcApi(path = '', body) {
  const r = await fetch('/api/admin/free-class' + path, body ? { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { credentials: 'same-origin' });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error?.message || 'Couldn’t load the free class bookings.');
  return j.data;
}

/* ---------- Feedback (2026-12-26): messages left on /help (worker/account.js) ----------
   Newest first. Each also arrives by email; Done only tidies this list. */
const FB_TOPIC = { question: 'Question', problem: 'Problem', idea: 'Idea', email: 'Email change', other: 'Other' };
function FeedbackAdmin({ toast }) {
  const [rows, setRows] = useState(null);
  const [show, setShow] = useState('new');
  const api = async (body) => {
    const r = await fetch('/api/admin/feedback', body ? { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { credentials: 'same-origin' });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw new Error(j.error?.message || 'Something went wrong.');
    return j.data;
  };
  useEffect(() => { api().then((d) => setRows(d.feedback || [])).catch((e) => toast({ tone: 'error', text: e.message })); }, [toast]);
  const mark = async (f, status) => {
    try { await api({ id: f.id, status }); setRows((all) => all.map((x) => (x.id === f.id ? { ...x, status } : x))); }
    catch (e) { toast({ tone: 'error', text: e.message }); }
  };
  const when = (d) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const all = rows || [];
  const shown = all.filter((f) => show === 'all' || f.status === show);
  return (
    <section className="ws-block" aria-labelledby="fb-h">
      <div className="ws-block-head">
        <h2 id="fb-h">Feedback</h2>
        <p>Messages people left on the Help page, newest first. Each one is also emailed to you.</p>
      </div>
      <div className="adm-list">
        <div className="card-head adm-su-head">
          <select className="adm-input adm-su-select" value={show} onChange={(e) => setShow(e.target.value)} aria-label="Which messages">
            <option value="new">New ({all.filter((f) => f.status === 'new').length})</option><option value="done">Done</option><option value="all">All</option>
          </select>
        </div>
        {!rows ? <p className="adm-su-empty">Loading…</p> : !shown.length ? <p className="adm-su-empty">{all.length ? 'Nothing here.' : 'No messages yet.'}</p> : (
          <ul className="adm-fb">{shown.map((f) => {
            const reply = f.email || f.account_email;
            return (
              <li key={f.id} className="card adm-fb-item">
                <div className="adm-fb-meta"><span className="ic-tag">{FB_TOPIC[f.topic] || f.topic}</span><span>{when(f.created_at)}</span>{f.page && <span>{f.page}</span>}</div>
                <p className="adm-fb-msg">{f.message}</p>
                <div className="adm-fb-foot">
                  <span>{[f.name, reply, f.account_email && f.account_email !== reply ? `signed in as ${f.account_email}` : null].filter(Boolean).join(' · ') || 'No name or email left'}</span>
                  <span className="adm-fb-acts">
                    {reply && <a className="ws-btn" href={`mailto:${reply}?subject=${encodeURIComponent('Re: your message to Design Tales')}`}>Reply</a>}
                    <button type="button" className="ws-btn" onClick={() => mark(f, f.status === 'new' ? 'done' : 'new')}>{f.status === 'new' ? 'Mark done' : 'Mark new'}</button>
                  </span>
                </div>
              </li>
            );
          })}</ul>
        )}
      </div>
    </section>
  );
}

function FreeClassAdmin({ toast }) {
  const [data, setData] = useState(null);
  const load = useCallback(() => fcApi().then(setData).catch((e) => toast({ tone: 'error', text: e.message })), [toast]);
  useEffect(() => { load(); }, [load]);
  const day = (d) => new Date(`${d}T12:00:00+01:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const when = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
  const of = (date) => (data?.picks || []).filter((p) => p.session_date === date);
  const copy = async (date) => {
    const list = of(date).map((p) => p.email).join(', ');
    try { await navigator.clipboard.writeText(list); toast({ tone: 'ok', text: `Copied ${of(date).length} ${of(date).length === 1 ? 'email' : 'emails'}` }); }
    catch { toast({ tone: 'error', text: 'Couldn’t copy. Select them from the list instead.' }); }
  };
  const remove = async (p) => {
    if (!window.confirm(`Take ${p.email} off ${day(p.session_date)}? They can book again with their link.`)) return;
    try { await fcApi('/remove', { email: p.email }); toast({ tone: 'ok', text: 'Booking removed' }); load(); }
    catch (e) { toast({ tone: 'error', text: e.message }); }
  };
  const csv = () => {
    const q = (x) => '"' + String(x ?? '').replace(/"/g, '""') + '"';
    const title = (d) => data.sessions.find((x) => x.date === d)?.title || d;
    const text = ['email,class,date,booked', ...data.picks.map((p) => [p.email, title(p.session_date), p.session_date, p.picked_at].map(q).join(','))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = 'free-class-bookings.csv'; a.click(); URL.revokeObjectURL(a.href);
  };

  return (
    <section className="ws-block" aria-labelledby="fc-h">
      <div className="ws-block-head">
        <h2 id="fc-h">Free class</h2>
        <p>Past students choose one class to attend free, at <a href="/free-class" target="_blank" rel="noreferrer">/free-class</a> (the banner on the front page). Add each day&rsquo;s bookings to that class&rsquo;s invite and reminder.</p>
      </div>
      <div className="adm-list">
        <div className="card-head">
          <h2>{data ? `${data.picks.length} ${data.picks.length === 1 ? 'booking' : 'bookings'} · ${data.asked} ${data.asked === 1 ? 'person' : 'people'} asked for a link` : 'Loading…'}</h2>
          {data && data.picks.length > 0 && <span className="adm-nl-head-acts"><button type="button" className="ws-btn" onClick={csv}>Download CSV</button></span>}
        </div>
      </div>
      {data && data.sessions.map((x) => (
        <div key={x.date} className={'adm-list' + (x.started ? ' adm-fc-past' : '')}>
          <div className="card-head">
            <h2>{day(x.date)} · {x.title}<span className="adm-row-meta"> {of(x.date).length} {of(x.date).length === 1 ? 'booked' : 'booked'}{x.started ? ' · started' : ''}</span></h2>
            {of(x.date).length > 0 && <span className="adm-nl-head-acts"><button type="button" className="ws-btn" onClick={() => copy(x.date)}>Copy emails</button></span>}
          </div>
          <CardSet label={`Booked for ${x.title}`} items={of(x.date)} render={(p) => (
            <ItemCard key={p.email} name={p.email} meta={'Booked ' + when(p.picked_at)} wrap thumb={<ItemArt art={{ type: 'person', text: p.email }} />}
              menu={x.started ? undefined : [{ label: 'Remove booking', danger: true, onSelect: () => remove(p) }]} />
          )} />
          {!of(x.date).length && <p className="adm-empty">No bookings yet.</p>}
        </div>
      ))}
    </section>
  );
}

/* ---------- Admins ---------- */
function Admins({ toast, me }) {
  const [rows, setRows] = useState(null);
  const [email, setEmail] = useState('');
  const load = useCallback(async () => {
    const { data, error } = await supabase.from('admins').select('email, created_at').order('created_at');
    if (error) toast({ tone: 'error', text: errText(error) }); else setRows(data);
  }, [toast]);
  useEffect(() => { load(); }, [load]);
  const add = async (e) => {
    e.preventDefault();
    const v = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { toast({ tone: 'error', text: 'Enter a valid email address.' }); return; }
    const { error } = await supabase.from('admins').insert({ email: v });
    if (error) toast({ tone: 'error', text: error.code === '23505' ? v + ' is already an admin.' : errText(error) });
    else { setEmail(''); toast({ tone: 'ok', text: v + ' can now edit' }); load(); }
  };
  const remove = async (v) => {
    const { error } = await supabase.from('admins').delete().eq('email', v);
    if (error) toast({ tone: 'error', text: errText(error) }); else { toast({ tone: 'ok', text: v + ' removed' }); load(); }
  };
  return (
    <section className="ws-block" aria-labelledby="adm-h">
      <div className="ws-block-head">
        <h2 id="adm-h">Admins</h2>
        <p>People who can sign in here and edit the site. They sign in with a link sent to their email.</p>
      </div>
      <div className="adm-list">
        <div className="card-head"><h2>{rows ? `${rows.length} ${rows.length === 1 ? 'admin' : 'admins'}` : 'Loading…'}</h2></div>
        <CardSet label="Admins" items={rows || []} render={(r) => (
          <ItemCard key={r.email} name={r.email} wrap thumb={<ItemArt art={{ type: 'person', text: r.email }} />}
            meta={r.email === me ? 'You' : 'Added ' + new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            menu={r.email === me ? undefined : [{ label: 'Remove', danger: true, onSelect: () => remove(r.email) }]} />
        )} />
        <form className="adm-inline" onSubmit={add}>
          <label className="sr-only" htmlFor="adm-new-admin">Email to add</label>
          <input id="adm-new-admin" className="adm-input" type="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button type="submit" className="ws-btn primary">Add admin</button>
        </form>
      </div>
    </section>
  );
}

/* ---------- Sign-in ---------- */
function Gate({ children }) {
  return (
    <div className="adm-gate">
      <div className="adm-gate-card">
        <div className="ws-brand"><WsIcon name="square-equal" /><span>Cohort admin</span></div>
        {children}
      </div>
    </div>
  );
}

// read once when the page loads: the shell rewrites the address (#view) before the sign-in form shows
const FIRST_SIGNIN = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('signin') : null;
function SignIn() {
  const [email, setEmail] = useState('');
  const why = FIRST_SIGNIN;
  const WHY = {
    expired: 'That sign-in link has expired or was already used. Send a new one.',
    not_admin: 'That Google account isn’t on the admins list. Ask an admin to add its email.',
    google_failed: 'Google sign-in didn’t go through. Try again, or use an email link.',
    google_off: 'Google sign-in isn’t set up yet. Use an email link.',
  };
  const [state, setState] = useState(WHY[why] ? 'error' : 'idle'); // idle | sending | sent | error
  const [msg, setMsg] = useState(WHY[why] || '');
  const send = async (e) => {
    e.preventDefault();
    const v = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { setState('error'); setMsg('Enter a valid email address.'); return; }
    setState('sending');
    const { error } = await supabase.auth.signInWithOtp({ email: v, options: { emailRedirectTo: location.origin + '/admin' } });
    if (error) { setState('error'); setMsg(errText(error)); } else setState('sent');
  };
  if (state === 'sent') {
    return (
      <Gate>
        <h1>Check your email</h1>
        <p>We sent a sign-in link to <strong>{email.trim().toLowerCase()}</strong>. Open it on this device to continue.</p>
        <button type="button" className="adm-link" onClick={() => setState('idle')}>Use a different email</button>
      </Gate>
    );
  }
  return (
    <Gate>
      <h1>Sign in to edit</h1>
      <p>Only admins can sign in, with Google or a one-time link by email.</p>
      <a className="ws-btn adm-google" href="/api/auth/google">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>
        Continue with Google
      </a>
      <p className="adm-or"><span>or</span></p>
      <form onSubmit={send} noValidate className="adm-gate-form">
        <label htmlFor="adm-email">Email</label>
        <input id="adm-email" className="adm-input" type="email" autoComplete="email" value={email}
          aria-invalid={state === 'error' || undefined} onChange={(e) => { setEmail(e.target.value); if (state === 'error') setState('idle'); }} />
        {state === 'error' && <p className="adm-hint err" role="alert">{msg}</p>}
        <button type="submit" className="ws-btn primary" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send sign-in link'}</button>
      </form>
      <a className="adm-link" href="/">Back to the site</a>
    </Gate>
  );
}

/* ---------- Shell ---------- */
export default function Admin() {
  const [session, setSession] = useState(undefined);
  const [isAdmin, setIsAdmin] = useState(null);
  const [view, setView] = useState(() => {
    const h = location.hash.slice(1);
    return h === 'settings' || h === 'admins' || h === 'registrations' || h === 'newsletter' || h === 'signups' || h === 'free-class' || h === 'feedback' || COLLECTIONS[h] ? h : 'sessions';
  });
  const [inspector, setInspector] = useState(null);
  const [railOpen, setRailOpen] = useState(false);
  const [toast, toasts] = useToasts();

  useEffect(() => {
    document.title = 'Admin · Cohort';
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);
  const email = session?.user?.email?.toLowerCase();
  useEffect(() => {
    if (!email) { setIsAdmin(null); return; }
    supabase.from('admins').select('email').eq('email', email).maybeSingle()
      .then(({ data, error }) => setIsAdmin(!error && !!data));
  }, [email]);
  useEffect(() => { history.replaceState(null, '', '/admin#' + view); setInspector(null); }, [view]);

  if (session === undefined || (session && isAdmin === null)) return <Gate><p>Loading…</p></Gate>;
  if (!session) return <SignIn />;
  if (!isAdmin) {
    return (
      <Gate>
        <h1>No edit access</h1>
        <p><strong>{email}</strong> isn’t on the admin list. Ask an admin to add you.</p>
        <button type="button" className="ws-btn" onClick={() => supabase.auth.signOut()}>Sign out</button>
      </Gate>
    );
  }

  const cfg = COLLECTIONS[view];
  return (
    <div className="ws-app adm-app">
      <nav className={'ws-rail ws-left' + (railOpen ? ' open' : '')} aria-label="Admin">
        <div className="ws-rail-top">
          <div className="ws-brand"><WsIcon name="square-equal" /><span>Cohort admin</span></div>
          <div className="ws-groups">
            {NAV.map((g) => (
              <div className="ws-group" key={g.group} role="group" aria-label={g.group}>
                <span className="ws-group-label">{g.group}</span>
                {g.items.map(([k, label]) => (
                  <button key={k} type="button" className={'ws-link' + (view === k ? ' on' : '')} aria-current={view === k ? 'page' : undefined}
                    onClick={() => { setView(k); setRailOpen(false); }}>
                    <span className="ws-link-text">{label}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="ws-rail-foot">
          <ul className="ws-meta"><li><WsIcon name="type" /><span title={email}>{email}</span></li></ul>
          <div className="adm-foot">
            <a className="adm-link" href="/" target="_blank" rel="noreferrer">View site</a>
            <button type="button" className="adm-link" onClick={() => supabase.auth.signOut()}>Sign out</button>
          </div>
        </div>
      </nav>

      <main className="ws-center">
        <header className="ws-top">
          <div className="ws-top-left">
            <button type="button" className="ws-menu" aria-label="Open navigation" onClick={() => setRailOpen(true)}><WsIcon name="square-equal" /></button>
            <ol className="ws-crumbs" aria-label="Breadcrumb"><li><span>Admin</span></li><li><span className="ws-sep" aria-hidden="true">/</span><span aria-current="page">{cfg ? cfg.label : view === 'settings' ? 'Settings' : view === 'registrations' ? 'Registrations' : view === 'newsletter' ? 'Newsletter' : view === 'signups' ? 'Newsletter signups' : view === 'free-class' ? 'Free class' : view === 'feedback' ? 'Feedback' : 'Admins'}</span></li></ol>
          </div>
          <TopRight />
        </header>
        <div className="ws-col">
          {view === 'settings' && <Settings toast={toast} />}
          {view === 'admins' && <Admins toast={toast} me={email} />}
          {view === 'registrations' && <Registrations toast={toast} />}
          {view === 'newsletter' && <Newsletter toast={toast} />}
          {view === 'signups' && <Signups toast={toast} />}
          {view === 'free-class' && <FreeClassAdmin toast={toast} />}
          {view === 'feedback' && <FeedbackAdmin toast={toast} />}
          {cfg && <Collection key={view} cfg={cfg} toast={toast} setInspector={setInspector} />}
        </div>
      </main>

      <aside className={'ws-rail ws-right adm-inspector' + (inspector ? ' open' : '')} aria-label="Editor">
        <div className="ws-rail-top ws-inspector">
          {inspector || (
            <div className="adm-idle">
              <p>{cfg ? `Pick a ${cfg.one} to edit it, or add a new one.` : 'Changes save straight to the live site.'}</p>
            </div>
          )}
        </div>
      </aside>
      {(railOpen || inspector) && <div className={'ws-scrim' + (railOpen ? ' for-left' : ' for-right')} aria-hidden="true" onClick={() => { setRailOpen(false); window.dispatchEvent(new Event('adm-close-editor')); }} />}
      {toasts}
      <ContextMenuHost />
    </div>
  );
}
