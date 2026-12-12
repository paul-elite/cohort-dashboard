import React, { useEffect, useState } from 'react';
import { Block } from './Workspace.jsx';
import { COHORT } from './data.js';
import { TIMELINE } from './timeline/timeline.js';

/* Class recordings (2026-11-30: "upload all this videos on the cohort dashboard, only students of past cohorts can
   access this, lets have a way to seperate them"). One section per cohort, newest first. Everyone sees what each
   cohort covered; only that cohort's students (and admins) can play its recordings. The Worker checks again on
   every byte of video, so hiding the player here is a courtesy, not the lock. */
// each card's tile, in turn from the Design Tales logo's colours (2026-12-12: the recordings on a grid)
const TILES = ['#3B82F6', '#EC4899', '#F59E0B', '#10B981', '#8B5CF6', '#EF4444'];
const mins = (s) => (s ? `${Math.floor(s / 3600) ? `${Math.floor(s / 3600)}h ` : ''}${Math.round((s % 3600) / 60)}m` : '');
const day = (k) => (k ? new Date(k + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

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

export default function Recordings({ me, onPlay, autoplay }) {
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
            <ol>
              {rows.map((r, i) => (
                <li key={r.id} data-open={r.open || undefined} className={playing === r.id ? 'rec-playing' : undefined} style={{ '--tile': TILES[i % TILES.length] }}>
                  {playing === r.id ? (
                    <Player id={r.id} viewer={data.viewer} />
                  ) : (
                    <button type="button" className="rec-row" disabled={!r.open} onClick={() => { setPlaying(r.id); if (onPlay) onPlay(r); }} aria-label={r.open ? `Play ${r.title}` : `A cohort ${c} class, for its students`}>
                      <span className="rec-thumb" aria-hidden="true"><span className="rec-icon">{r.open ? '▶' : '🔒'}</span></span>
                      {r.open
                        ? <span className="rec-text"><b title={r.title}>{r.title}</b><i>{[day(r.date), mins(r.duration)].filter(Boolean).join(' · ')}</i></span>
                        /* locked: the Worker already sent noise in place of the title (see recordingsList) */
                        : <span className="rec-text rec-scrambled" aria-hidden="true"><b>{r.title}</b><i>Cohort {c} students only</i></span>}
                    </button>
                  )}
                </li>
              ))}
              {coming.map((t) => (
                <li key={'soon-' + t.title} className="rec-soon">
                  <div className="rec-row" aria-disabled="true">
                    <span className="rec-thumb" aria-hidden="true"><span className="rec-icon">◷</span></span>
                    <span className="rec-text"><b title={t.title}>{t.title}</b><i>{[day(t.date), 'Recording after the class'].filter(Boolean).join(' · ')}</i></span>
                  </div>
                </li>
              ))}
            </ol>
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
