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

export default function Recordings({ me, onPlay, autoplay, notesFor }) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState(false);
  // opened from Recent: start that recording
  const [playing, setPlaying] = useState(autoplay || null);
  useEffect(() => {
    fetch('/api/recordings', { credentials: 'same-origin' }).then((r) => r.json()).then((j) => setData(j.data)).catch(() => setErr(true));
  }, []);
  if (err) return <Block id="blk-rec" title="Recordings" desc="Couldn’t load the recordings. Check your connection and try again." />;
  if (!data) return <Block id="blk-rec" title="Recordings" desc="Loading…" />;
  // Titled by cohort, recordings listed under (the user, 2026-12-03). The current cohort always has its section:
  // until a class is recorded, its sessions from the timeline sit there as what's coming.
  // as text throughout: settings hold the current cohort as a number, recordings as text, and 3 and '3' made two sections
  const current = COHORT.number != null ? String(COHORT.number) : '';
  const cohorts = [...new Set([current, ...data.rows.map((r) => String(r.cohort_number))].filter(Boolean))].sort((a, b) => b - a);
  return (
    <Block id="blk-rec" title="Recordings" wide
      desc={data.signedIn ? 'Each cohort’s classes, recorded. You can watch the cohorts you were in.' : 'Each cohort’s classes, recorded. Students of a cohort can watch its recordings once they sign in.'}>
      {!data.signedIn && <a className="rec-signin" href="/dashboard?signin=start">Sign in to watch</a>}

      {cohorts.map((c) => {
        const rows = data.rows.filter((r) => String(r.cohort_number) === c);
        const open = rows.some((r) => r.open);
        const recorded = new Set(rows.map((r) => r.date));
        const coming = c === current ? TIMELINE.sessions.filter((t) => !t.date || !recorded.has(t.date)) : [];
        return (
          <section key={c} className="rec-cohort" aria-label={`Cohort ${c}`}>
            <header><h3>Cohort {c}</h3><span>{rows.length ? `${rows.length} ${rows.length === 1 ? 'class' : 'classes'} recorded${!open ? ' · for its students' : ''}` : 'Recordings appear after each class'}</span></header>
            <CardSet label={`Cohort ${c} recordings`} startOpen={rows.findIndex((r) => r.id === autoplay) > 4}
              items={[...rows, ...coming.map((t) => ({ ...t, soon: true }))]} render={(r) => {
                if (r.soon) return <ItemCard key={'soon-' + r.title} name={r.title} meta={r.date ? day(r.date) : 'After the class'} disabled thumb={<ItemThumb fit="cover" className="rec-thumb is-shut"><span className="rec-icon">◷</span></ItemThumb>} />;
                if (playing === r.id) return <li key={r.id} data-item="" className="rec-playing"><Player id={r.id} viewer={data.viewer} /></li>;
                const play = () => { setPlaying(r.id); if (onPlay) onPlay(r); };
                const notes = r.open && notesFor?.(r);
                // locked: the Worker already sent noise in place of the title (see recordingsList)
                return (
                  <ItemCard key={r.id} name={r.title} hiddenText={!r.open} disabled={!r.open} onOpen={play}
                    label={r.open ? `Play ${r.title}` : `A cohort ${c} class, for its students`}
                    meta={r.open ? [day(r.date), mins(r.duration)].filter(Boolean).join(' · ') : `Cohort ${c} students only`}
                    menu={r.open ? [{ label: 'Play', onSelect: play }, { label: 'Open class notes', hidden: !notes, onSelect: notes || undefined }] : undefined}
                    thumb={<ItemThumb fit="cover" className={'rec-thumb' + (r.open ? '' : ' is-shut')}>{r.open && <RecPreview id={r.id} duration={r.duration} />}<span className="rec-icon">{r.open ? '▶' : '🔒'}</span></ItemThumb>} />
                );
              }} />
          </section>
        );
      })}
      {/* (2026-12-07, the user) the new cohort sees earlier cohorts' classes listed but cannot play them */}
      {me && !data.rows.some((r) => r.open) && data.rows.length > 0 && ((data.mine || []).length
        ? <p className="rec-none">You can see what earlier cohorts covered, but their recordings are kept for their own students. Your cohort’s classes will appear here, ready to watch, after each one.</p>
        : <p className="rec-none">You’re signed in as {me.email}, which isn’t on a past cohort’s list. If you were in one with another email, sign in with that.</p>)}
    </Block>
  );
}
