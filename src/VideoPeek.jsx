import { useEffect, useRef, useState } from 'react';

/* A recording plays silently inside its card's picture while the card is pointed at (the user, 2026-12-21). Used where
   the picture isn't the recording's own frame (Recent): the video is only fetched once the pointer rests on the card, and
   if this person can't watch it, the picture simply stays. */
export default function VideoPeek({ id }) {
  const box = useRef(null);
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const card = box.current?.closest('.ic'); if (!card) return undefined;
    let t = 0;
    const enter = (e) => { if (e.pointerType === 'mouse' && !matchMedia('(prefers-reduced-motion: reduce)').matches) t = setTimeout(() => setOn(true), 200); };
    const leave = () => { clearTimeout(t); setOn(false); setReady(false); };
    card.addEventListener('pointerenter', enter); card.addEventListener('pointerleave', leave);
    return () => { clearTimeout(t); card.removeEventListener('pointerenter', enter); card.removeEventListener('pointerleave', leave); };
  }, []);
  return (
    <span ref={box} className={'vp' + (ready ? ' on' : '')} aria-hidden="true">
      {on && <video src={`/api/recordings/${id}/video#t=480`} muted playsInline autoPlay preload="metadata" tabIndex={-1} onPlaying={() => setReady(true)} onError={() => setOn(false)} />}
    </span>
  );
}
