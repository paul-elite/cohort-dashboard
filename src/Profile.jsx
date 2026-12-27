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
  if (!sub) return 'Free';
  const plan = 'Premium' + (sub.plan ? ' · ' + sub.plan[0].toUpperCase() + sub.plan.slice(1) : '');
  const when = sub.renews ? new Date(sub.renews).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  if (sub.status === 'active' || sub.status === 'trialing') return `${plan} · ${sub.cancelling ? 'ends' : 'renews'}${when ? ' ' + when : ''}`;
  return `${plan} · ${sub.status}`;
}

const money = (amount, currency) => {
  try { return new Intl.NumberFormat('en-GB', { style: 'currency', currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: Number(amount) % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(Number(amount)); }
  catch { return `${currency} ${amount}`; }
};
const short = (k) => (k ? new Date(k).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

function Tabs({ tab, onTab }) {
  return (
    <div className="pf-tabs" role="tablist" aria-label="Account sections">
      {[['profile', 'Profile'], ['profile/billing', 'Billing']].map(([k, label]) => (
        <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => onTab(k)}>{label}</button>
      ))}
    </div>
  );
}

/* Billing (2026-12-19): every payment this student has made, newest first, with a total per currency. */
function Billing() {
  const [b, setB] = useState(null);
  const [err, setErr] = useState('');
  // admins can fill the page with made-up payments to see it in use; they come from the Worker and are never stored
  const [sample, setSample] = useState(() => !!new URLSearchParams(location.search).get('sample'));
  useEffect(() => {
    fetch('/api/profile/billing' + (sample ? '?sample=1' : ''), { credentials: 'same-origin' }).then((r) => r.json()).then((j) => (j.data ? setB(j.data) : setErr(j.error?.message || 'Sign in to see your billing.')))
      .catch(() => setErr('Couldn’t load your billing. Check your connection and try again.'));
  }, [sample]);
  if (err) return <p className="pf-note">{err}</p>;
  if (!b) return <p className="pf-note">Loading…</p>;
  const none = !b.items.length && !b.subscription;
  return (
    <div className="pf-card">
      {b.sample && <p className="pf-sample"><span>Sample payments, only for previewing this page. Nothing here is real or saved.</span><button type="button" onClick={() => setSample(false)}>Hide</button></p>}
      {none ? (
        <p className="pf-note">{b.role === 'admin' ? 'No payments. You run the cohort.' : b.added ? 'No payments. You were added to the cohort directly.' : 'No payments yet.'}
          {b.role === 'admin' && <button type="button" className="ws-btn pf-try" onClick={() => setSample(true)}>Show sample payments</button>}</p>
      ) : (
        <>
          <div className="pf-total">
            <span>Paid so far</span>
            <b>{b.totals.length ? b.totals.map((t) => money(t.amount, t.currency)).join(' + ') : '—'}</b>
            {b.unrecorded > 0 && <i>{b.unrecorded === 1 ? 'One payment' : `${b.unrecorded} payments`} made through Selar {b.unrecorded === 1 ? 'has' : 'have'} no amount on record here.</i>}
          </div>
          {b.items.length > 0 && (
            <ol className="pf-pays">
              {b.items.map((i, n) => (
                <li key={n}>
                  <div className="pf-pay-main"><b>{i.for}</b><span>{short(i.date)} · {i.via}{i.ref ? ` · ${i.ref}` : ''}</span></div>
                  <div className="pf-pay-side"><b>{i.amount != null ? money(i.amount, i.currency) : 'Amount not recorded'}</b><span>{i.status}</span></div>
                </li>
              ))}
            </ol>
          )}
          {b.subscription && (
            <dl className="ws-facts pf-facts">
              <div className="ws-fact"><dt>Reading</dt><dd>{b.subscription.plan ? b.subscription.plan[0].toUpperCase() + b.subscription.plan.slice(1) : 'Subscription'}{b.subscription.price ? ` · ${money(b.subscription.price.amount, b.subscription.price.currency)} a ${b.subscription.price.per}` : ''} · {b.subscription.status}</dd></div>
              {b.subscription.renews && <div className="ws-fact"><dt>{b.subscription.cancelling ? 'Ends' : 'Renews'}</dt><dd>{short(b.subscription.renews)}</dd></div>}
            </dl>
          )}
        </>
      )}
    </div>
  );
}

// Laid out after Mobbin references (2026-12-20, the user: "take references for our account page"): Coinbase's
// identity header, Tally's underline tabs, Relume's titled sections in one card, rows with the label on the left
// and the value or action on the right.
// Row stays outside Profile: defined inside, every keystroke rebuilt the name field and dropped its focus.
const Row = ({ label, hint, children }) => (
  <div className="pf-row"><div className="pf-row-label"><b>{label}</b>{hint && <span>{hint}</span>}</div><div className="pf-row-value">{children}</div></div>
);

export default function Profile({ me, Face, tab = 'profile', onTab = () => {} }) {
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
    <Block id="blk-profile" title="Account" desc={tab === 'profile/billing' ? 'Everything you’ve paid for Design Tales so far.' : 'How you appear on the dashboard, and what your account includes.'}>
      <div className="pf-id">
        <Face me={view} size={72} />
        <div className="pf-id-text"><b>{p.name || p.registeredName || p.email.split('@')[0]}</b><span>{p.email}</span></div>
        <div className="pf-id-actions">
          <input ref={file} type="file" accept={TYPES.join(',')} hidden onChange={(e) => upload(e.target.files?.[0])} />
          <button type="button" className="ws-btn" onClick={() => file.current?.click()} disabled={busy} aria-busy={busy || undefined}>{busy ? 'Saving…' : p.photo ? 'Change photo' : 'Add a photo'}</button>
          {p.photo && <button type="button" className="pf-quiet" onClick={removePhoto} disabled={busy}>Remove</button>}
        </div>
      </div>
      {photoErr && <p className="pf-err" role="alert">{photoErr}</p>}
      <Tabs tab={tab} onTab={onTab} />
      {tab === 'profile/billing' ? <Billing /> : <div className="pf-card">
        <section className="pf-sec" aria-labelledby="pf-sec-profile">
          <h3 id="pf-sec-profile">Profile</h3>
          <Row label="Name" hint="Shown on the dashboard and in class.">
            <form className="pf-name-row" onSubmit={saveName}>
              <label htmlFor="pf-name" className="pf-sr">Name</label>
              <input id="pf-name" className="pf-input" value={name} maxLength={80} autoComplete="name"
                placeholder={p.registeredName || 'Your name'} onChange={(e) => { setName(e.target.value); setSaved(false); }} />
              <button type="submit" className="ws-btn primary" disabled={!dirty || saving} aria-busy={saving || undefined}>{saving ? 'Saving…' : saved && !dirty ? 'Saved' : 'Save'}</button>
            </form>
          </Row>
          <Row label="Email" hint="You sign in with this.">{p.email}{p.role !== 'admin' && <> · <a href="/change-email">Change</a></>}</Row>
          <Row label="Photo" hint="PNG, JPG, WebP or GIF, up to 2 MB.">{p.photo ? 'Added' : 'None yet'}</Row>
        </section>
        <section className="pf-sec" aria-labelledby="pf-sec-member">
          <h3 id="pf-sec-member">Membership</h3>
          <Row label="Cohort">{p.role === 'admin' ? 'Admin' : p.cohort ? `Cohort ${p.cohort}` : '—'}</Row>
          <Row label="Free class">{p.freeClass ? `${p.freeClass.title || 'Class'} · ${day(p.freeClass.date)}${p.freeClass.time ? ', ' + p.freeClass.time : ''}` : 'None picked'}</Row>
          <Row label="Reading">{p.role === 'admin' ? 'Every guide included' : p.cohort ? 'Cohort Pass · every guide included' : subLine(p.subscription)}{p.subscription && (p.role === 'admin' || p.cohort) ? ` · ${subLine(p.subscription)}` : ''}</Row>
        </section>
        <section className="pf-sec" aria-labelledby="pf-sec-session">
          <h3 id="pf-sec-session" className="pf-sr">Session</h3>
          <Row label="Sign out" hint="On this device only."><button type="button" className="ws-btn" onClick={signOut}>Sign out</button></Row>
        </section>
      </div>}
    </Block>
  );
}
