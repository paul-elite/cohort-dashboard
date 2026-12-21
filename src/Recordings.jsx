import React, { useEffect, useRef, useState } from 'react';
import { Block } from './Workspace.jsx';
import ItemCard, { CardSet, ItemThumb } from './ItemCard.jsx';
import { COHORT } from './data.js';
import { TIMELINE } from './timeline/timeline.js';

/* Class recordings (2026-11-30: "upload all this videos on the cohort dashboard, only students of past cohorts can
   access this, lets have a way to seperate them"). One section per cohort, newest first. Everyone sees what each
   cohort covered; only that cohort's students (and admins) can play its recordings. The Worker checks again on
   every byte of video, so hiding the player here is a courtesy, not the lock. */
/* Video previews (2026-12-20, the user: "let the preview of the videos load up with time"): each open recording's tile
   fetches one real frame, a fifth of the way in (past the setup), once the tile nears the screen. Two load at a time,
   so they arrive one after another; each fades in over its colour tile, which stays if a frame can't load. The Worker
   serves byte ranges, so only the start of the file and the bytes around that frame are fetched. */
const previewQueue = []; let previewsLoading = 0;
const nextPreview = () => { while (previewsLoading < 2 && previewQueue.length) { previewsLoading++; previewQueue.shift()(); } };
function RecPreview({ id, duration }) {
  const box = useRef(null);
  const [src, setSrc] = useState(null);
  const [ready, setReady] = useState(false);
  const finished = useRef(false);
  const finish = () => { if (!finished.current) { finished.current = true; previewsLoading--; nextPreview(); } };
  useEffect(() => {
    const el = box.current; if (!el) return undefined;
    let queued = null, timer = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      queued = () => {
        const t = duration ? Math.max(60, Math.round(duration * 0.2)) : 480;
        setSrc(`/api/recordings/${id}/video#t=${t}`);
        timer = setTimeout(finish, 20000);   // never hold the queue for a slow file
      };
      previewQueue.push(queued); nextPreview();
    }, { rootMargin: '200px' });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(timer); const i = previewQueue.indexOf(queued); if (i >= 0) previewQueue.splice(i, 1); else if (queued) finish(); };
  }, [id, duration]);
  // pointing at the card plays it, silently, from the frame it shows; leaving pauses it there (the user, 2026-12-21)
  useEffect(() => {
    const card = box.current?.closest('.ic'); if (!card) return undefined;
    let t = 0;
    const vid = () => box.current?.querySelector('video');
    const enter = (e) => {
      if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      t = setTimeout(() => { const v = vid(); if (v) { v.muted = true; v.play().then(() => { if (card.matches(':hover')) card.dataset.playing = ''; else v.pause(); }).catch(() => {}); } }, 150);
    };
    const leave = () => { clearTimeout(t); delete card.dataset.playing; vid()?.pause(); };
    card.addEventListener('pointerenter', enter); card.addEventListener('pointerleave', leave);
    return () => { clearTimeout(t); delete card.dataset.playing; card.removeEventListener('pointerenter', enter); card.removeEventListener('pointerleave', leave); };
  }, []);
  return (
    <span ref={box} className={'rec-preview' + (ready ? ' on' : '')} aria-hidden="true">
      {src && <video src={src} muted playsInline preload="metadata" tabIndex={-1}
        onLoadedData={() => { setReady(true); finish(); }} onSeeked={() => { setReady(true); finish(); }} onError={finish} />}
    </span>
  );
}

const mins = (s) => (s ? `${Math.floor(s / 3600) ? `${Math.floor(s / 3600)}h ` : ''}${Math.round((s % 3600) / 60)}m` : '');
const day = (k) => (k ? new Date(k + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '');

/* The player (2026-12-12, "make it impossible for anyone to download the videos"): no download, casting or
   picture-in-picture in the controls, no right-click menu, and the viewer's email drifting faintly over the picture,
   so a screen recording shows whose it was. The Worker only hands the file to a video element, in small pieces. */
function Player({ id, viewer }) {
  const [spot, setSpot] = useState(0);
  useEffect(() => { const t = setInterval(() => setSpot((n) => (n + 1) % 4), 9000); return () => clearInterval(t); }, []);
  return (
    <div className="rec-player" onContextMenu={(e) => e.preventDefault()}>
      <video className="rec-video" src={`/api/recordings/${id}/video`} controls autoPlay playsInline preload="metadata"
        controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture disableRemotePlayback
        draggable={false} onContextMenu={(e) => e.preventDefault()} />
      {viewer && <span className={'rec-mark rec-mark-' + spot} aria-hidden="true">{viewer}</span>}
    </div>
  );
}

/* A cohort this person wasn't in: one locked set, with the chance to buy it (the user, 2026-12-21), rather than a card per class. */
const hours = (s) => { const h = Math.round(s / 3600); return h > 1 ? `About ${h} hours` : h === 1 ? 'About an hour' : ''; };
const money = (p) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: p.currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: Number(p.amount) % 1 ? 2 : 0 }).format(Number(p.amount));
function LockedCohort({ set, signedIn }) {
  return (
    <div className="rec-locked">
      <span className="rec-stack" aria-hidden="true"><i /><i /><i><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="4.5" y="10.5" width="15" height="10.5" rx="3" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5M12 14.6v2.3" /></svg></i></span>
      <span className="rec-locked-text">
        <b>{set.count} recorded {set.count === 1 ? 'class' : 'classes'}</b>
        <span>{[hours(set.duration), set.price ? 'watch them whenever you like' : 'for this cohort’s students'].filter(Boolean).join(' · ')}</span>
      </span>
      {set.price ? <a className="ws-btn primary rec-buy" href={`/api/recordings/buy?cohort=${encodeURIComponent(set.cohort)}`}>Buy for {money(set.price)}</a>
        : signedIn && <button type="button" className="ws-btn rec-buy" disabled>Not on sale yet</button>}
    </div>
  );
}

export default function Recordings({ me, onPlay, autoplay, notesFor, toast }) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState(false);
  // opened from Recent: start that recording
  const [playing, setPlaying] = useState(autoplay || null);
  useEffect(() => {
    const load = () => fetch('/api/recordings', { credentials: 'same-origin' }).then((r) => r.json()).then((j) => setData(j.data)).catch(() => setErr(true));
    // back from checkout: ask whether it was paid, then show what it unlocked
    const q = new URLSearchParams(location.search), ref = q.get('bought');
    if (ref || q.get('buy')) history.replaceState(history.state, '', location.pathname);
    if (q.get('buy') === 'failed') toast?.({ tone: 'danger', title: 'The checkout didn’t open', desc: 'Nothing was charged. Try again in a minute.' });
    if (!ref) { load(); return; }
    fetch('/api/pay/confirm?ref=' + encodeURIComponent(ref), { credentials: 'same-origin' }).then((r) => r.json()).then((j) => {
      if (j.data?.status === 'paid') toast?.({ tone: 'success', title: 'It’s yours', desc: 'The recordings are unlocked below.' });
      else toast?.({ tone: 'info', title: 'Payment not in yet', desc: 'If you paid, reload this page in a minute.', duration: 8000 });
    }).catch(() => {}).finally(load);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (err) return <Block id="blk-rec" title="Recordings" desc="Couldn’t load the recordings. Check your connection and try again." />;
  if (!data) return <Block id="blk-rec" title="Recordings" desc="Loading…" />;
  // Titled by cohort, recordings listed under (the user, 2026-12-03). The current cohort always has its section:
  // until a class is recorded, its sessions from the timeline sit there as what's coming.
  // as text throughout: settings hold the current cohort as a number, recordings as text, and 3 and '3' made two sections
  const current = COHORT.number != null ? String(COHORT.number) : '';
  const locked = data.locked || [];
  const cohorts = [...new Set([current, ...data.rows.map((r) => String(r.cohort_number)), ...locked.map((l) => l.cohort)].filter(Boolean))].sort((a, b) => b - a);
  return (
    <Block id="blk-rec" title="Recordings" wide
      desc={data.signedIn ? 'Each cohort’s classes, recorded. You can watch the cohorts you were in.' : 'Each cohort’s classes, recorded. Students of a cohort can watch its recordings once they sign in.'}>
      {!data.signedIn && <a className="rec-signin" href="/dashboard?signin=start">Sign in to watch</a>}

      {cohorts.map((c) => {
        const shut = locked.find((l) => l.cohort === c);
        if (shut) return (
          <section key={c} className="rec-cohort" aria-label={`Cohort ${c}, locked`}>
            <header><h3>Cohort {c}</h3></header>
            <LockedCohort set={shut} signedIn={data.signedIn} />
          </section>
        );
        const rows = data.rows.filter((r) => String(r.cohort_number) === c);
        const recorded = new Set(rows.map((r) => r.date));
        const coming = c === current ? TIMELINE.sessions.filter((t) => !t.date || !recorded.has(t.date)) : [];
        return (
          <section key={c} className="rec-cohort" aria-label={`Cohort ${c}`}>
            <header><h3>Cohort {c}</h3><span>{rows.length ? `${rows.length} ${rows.length === 1 ? 'class' : 'classes'} recorded` : 'Recordings appear after each class'}</span></header>
            <CardSet label={`Cohort ${c} recordings`} startOpen={rows.findIndex((r) => r.id === autoplay) > 4}
              items={[...rows, ...coming.map((t) => ({ ...t, soon: true }))]} render={(r) => {
                if (r.soon) return <ItemCard key={'soon-' + r.title} name={r.title} meta={r.date ? day(r.date) : 'After the class'} disabled thumb={<ItemThumb fit="cover" className="rec-thumb is-shut"><span className="rec-icon">◷</span></ItemThumb>} />;
                if (playing === r.id) return <li key={r.id} data-item="" className="rec-playing"><Player id={r.id} viewer={data.viewer} /></li>;
                const play = () => { setPlaying(r.id); if (onPlay) onPlay(r); };
                const notes = notesFor?.(r);
                return (
                  <ItemCard key={r.id} name={r.title} onOpen={play} label={`Play ${r.title}`} meta={[day(r.date), mins(r.duration)].filter(Boolean).join(' · ')}
                    menu={[{ label: 'Play', onSelect: play }, { label: 'Open class notes', hidden: !notes, onSelect: notes || undefined }]}
                    thumb={<ItemThumb fit="cover" className="rec-thumb"><RecPreview id={r.id} duration={r.duration} /><span className="rec-icon">▶</span></ItemThumb>} />
                );
              }} />
          </section>
        );
      })}
    </Block>
  );
}
