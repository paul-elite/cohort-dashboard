import React, { useEffect, useRef, useState } from 'react';
import { Block } from './Workspace.jsx';

/* Profile (2026-12-19, the user: "lets have a profile page on Design Tales", a student's own account page).
   The signed-in student edits the name and photo the dashboard shows for them, and sees their email, cohort,
   free class and reading subscription. Changes go to the sidebar at once through a 'dt-profile' event. */
const PHOTO_MAX = 2 * 1024 * 1024;
const TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const day = (k) => (k ? new Date(k + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : '');
const announce = (detail) => window.dispatchEvent(new CustomEvent('dt-profile', { detail }));

function subLine(sub) {
  if (!sub) return 'Not subscribed';
  const plan = sub.plan ? sub.plan[0].toUpperCase() + sub.plan.slice(1) : 'Reader';
  const when = sub.renews ? new Date(sub.renews).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  if (sub.status === 'active' || sub.status === 'trialing') return `${plan} · ${sub.cancelling ? 'ends' : 'renews'}${when ? ' ' + when : ''}`;
  return `${plan} · ${sub.status}`;
}

export default function Profile({ me, Face }) {
  const [p, setP] = useState(null);
  const [err, setErr] = useState('');
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [photoErr, setPhotoErr] = useState('');
  const file = useRef(null);

  useEffect(() => {
    fetch('/api/profile', { credentials: 'same-origin' }).then((r) => r.json()).then((j) => {
      if (!j.data) { setErr(j.error?.message || 'Sign in to see your profile.'); return; }
      setP(j.data); setName(j.data.name || '');
    }).catch(() => setErr('Couldn’t load your profile. Check your connection and try again.'));
  }, []);

  if (err) return (
    <Block id="blk-profile" title="Profile" desc={err}>
      <a className="rec-signin" href="/dashboard?signin=start">Sign in</a>
    </Block>
  );
  if (!p) return <Block id="blk-profile" title="Profile" desc="Loading…" />;

  const dirty = name.trim() !== (p.name || '');
  const saveName = async (e) => {
    e.preventDefault();
    if (!dirty || saving) return;
    setSaving(true); setSaved(false);
    try {
      const j = await (await fetch('/api/profile', { method: 'POST', headers: { 'content-type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ name }) })).json();
      if (j.error) throw new Error(j.error.message);
      setP((cur) => ({ ...cur, name: j.data.name })); setName(j.data.name || ''); setSaved(true);
      announce({ name: j.data.name });
    } catch (e2) { setPhotoErr(e2.message || 'Couldn’t save your name.'); }
    setSaving(false);
  };
  const upload = async (f) => {
    setPhotoErr('');
    if (!f) return;
    if (!TYPES.includes(f.type)) { setPhotoErr('Use a PNG, JPG, WebP or GIF image.'); return; }
    if (f.size > PHOTO_MAX) { setPhotoErr('Choose an image under 2 MB.'); return; }
    setBusy(true);
    try {
      const j = await (await fetch('/api/profile/photo', { method: 'PUT', headers: { 'content-type': f.type }, credentials: 'same-origin', body: f })).json();
      if (j.error) throw new Error(j.error.message);
      setP((cur) => ({ ...cur, photo: j.data.photo })); announce({ photo: j.data.photo });
    } catch (e) { setPhotoErr(e.message || 'Couldn’t upload that image.'); }
    setBusy(false);
    if (file.current) file.current.value = '';
  };
  const removePhoto = async () => {
    setBusy(true); setPhotoErr('');
    try {
      await fetch('/api/profile/photo', { method: 'DELETE', credentials: 'same-origin' });
      setP((cur) => ({ ...cur, photo: null })); announce({ photo: null });
    } catch { setPhotoErr('Couldn’t remove the photo.'); }
    setBusy(false);
  };
  const signOut = async () => {
    await fetch(p.role === 'admin' ? '/api/auth/logout' : '/api/me/logout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
    location.href = '/dashboard';
  };
  const view = { ...me, name: p.name, photo: p.photo };

  return (
    <Block id="blk-profile" title="Profile" desc="How you appear on the dashboard, and what your account includes.">
      <div className="pf-card">
        <div className="pf-photo">
          <Face me={view} size={64} />
          <div className="pf-photo-text">
            <b>Photo</b>
            <span>PNG, JPG, WebP or GIF, up to 2 MB.</span>
          </div>
          <div className="pf-photo-actions">
            <input ref={file} type="file" accept={TYPES.join(',')} hidden onChange={(e) => upload(e.target.files?.[0])} />
            <button type="button" className="ws-btn" onClick={() => file.current?.click()} disabled={busy} aria-busy={busy || undefined}>{busy ? 'Saving…' : p.photo ? 'Change' : 'Upload'}</button>
            {p.photo && <button type="button" className="ws-btn" onClick={removePhoto} disabled={busy}>Remove</button>}
          </div>
        </div>
        {photoErr && <p className="pf-err" role="alert">{photoErr}</p>}

        <form className="pf-name" onSubmit={saveName}>
          <label htmlFor="pf-name">Name</label>
          <div className="pf-name-row">
            <input id="pf-name" className="pf-input" value={name} maxLength={80} autoComplete="name"
              placeholder={p.registeredName || 'Your name'} onChange={(e) => { setName(e.target.value); setSaved(false); }} />
            <button type="submit" className="ws-btn primary" disabled={!dirty || saving} aria-busy={saving || undefined}>{saving ? 'Saving…' : saved && !dirty ? 'Saved' : 'Save'}</button>
          </div>
        </form>

        <dl className="ws-facts pf-facts">
          <div className="ws-fact"><dt>Email</dt><dd>{p.email}</dd></div>
          <div className="ws-fact"><dt>Cohort</dt><dd>{p.role === 'admin' ? 'Admin' : p.cohort ? `Cohort ${p.cohort}` : '—'}</dd></div>
          <div className="ws-fact"><dt>Free class</dt><dd>{p.freeClass ? `${p.freeClass.title || 'Class'} · ${day(p.freeClass.date)}${p.freeClass.time ? ', ' + p.freeClass.time : ''}` : 'None picked'}</dd></div>
          <div className="ws-fact"><dt>Reading</dt><dd>{p.role === 'admin' || p.cohort ? 'Every guide included with the cohort' : subLine(p.subscription)}{p.subscription && (p.role === 'admin' || p.cohort) ? ` · ${subLine(p.subscription)}` : ''}</dd></div>
        </dl>

        <div className="pf-foot">
          <button type="button" className="ws-btn" onClick={signOut}>Sign out</button>
        </div>
      </div>
    </Block>
  );
}
