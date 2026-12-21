import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/* A book on a card opens while its card is pointed at (the user, 2026-12-21): the cover turns to two facing pages, and
   a page turns every five seconds until the pointer leaves, when it closes. Every page carries one of the book's real
   chapters; at this size the text under it is drawn as lines, so nothing of the paid guides is shipped here. */
const CHAPTERS = {
  'directing-type': ['Why type, why now', 'The words', 'Choosing a typeface', 'The paragraph', 'Scale and hierarchy', 'Rhythm and spacing', 'Pairing typefaces', 'Every screen', 'The details', 'Ligatures', 'Small caps and figures', 'Drop caps', 'Briefing the AI', 'Reviewing the output'],
  'ai-literacy': ['Why the words', 'The basics', 'Talking to a model', 'When it gets it wrong', 'Giving it knowledge', 'Models that do things', 'The landscape'],
  color: ['Colour is the first thing people feel', 'What a colour is made of', 'How screens write colour', 'A palette that holds together', 'Contrast: can people read it?', 'Using colour well', 'Directing an AI on colour'],
  'prompt-engineering': ['What it is', 'Anatomy', 'The shape of the ask', 'Examples', 'Thinking in steps', 'Explore first', 'Let it help', 'Grounding and tools', 'Voice and viewpoint', 'Limits and risks', 'Practice'],
  'design-systems': ['Agent-first', 'Source of truth', 'Structure', 'Tokens and variables', 'Components and props', 'Naming', 'Documentation for agents', 'Guardrails', 'Asking well'],
  cursors: ['Small cursor, big job', 'Why a cursor changes', 'When to change', 'How the change looks', 'Bar, underscore or block', 'Moving in demos', 'Which way it faces', 'Getting the size right', 'Between the moves', 'Finishing a product video', 'Custom cursors', 'Directing an AI'],
  'claude-vscode': ['What you need', 'Install', 'Trust your folder', 'Open Claude', 'Sign in', 'First request', 'Review the change', 'Modes', 'Shortcuts and the terminal', 'If something goes wrong'],
};
const EVERY = 5000;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// page 0 is the title page; the rest are chapters, round and round
function Page({ id, n, name, side }) {
  const list = CHAPTERS[id] || [];
  const at = n === 0 ? -1 : (n - 1) % Math.max(1, list.length);
  if (at < 0 || !list.length) return <span className="bf-page bf-first" data-side={side}><b>{n === 0 ? name : ''}</b>{n > 0 && <Lines seed={n} />}</span>;
  return <span className="bf-page" data-side={side}><i>{at + 1}</i><b>{list[at]}</b><Lines seed={at} /></span>;
}
const WIDTHS = [100, 94, 98, 62, 100, 91, 97, 44];
const Lines = ({ seed }) => (
  <span className="bf-lines">
    {seed % 3 === 1 && <em />}
    {WIDTHS.slice(0, seed % 3 === 1 ? 5 : 8).map((w, i) => <u key={i} style={{ width: WIDTHS[(i + seed * 3) % 8] + '%' }} />)}
  </span>
);

export default function BookFlip({ id, name, src }) {
  const box = useRef(null), leaf = useRef(null), stage = useRef(null), run = useRef(null);
  const [s, setS] = useState(null); // null: closed · { left, right, leaf: { front, back, kind } | null }; 'cover' is the cover
  const over = useRef(false);

  useEffect(() => {
    const card = box.current?.closest('.ic'); if (!card) return undefined;
    let wait = 0;
    const enter = (e) => {
      if (e.pointerType !== 'mouse' || calm()) return;
      over.current = true;
      if (run.current?.kind === 'close') { run.current.kind = 'open'; run.current.anims.forEach((a) => a.reverse()); return; }
      // a short wait, so passing over the cards doesn't set every book going
      wait = setTimeout(() => setS((cur) => cur || { left: null, right: 1, leaf: { front: 'cover', back: 0, kind: 'open' } }), 120);
    };
    const leave = () => {
      clearTimeout(wait); over.current = false;
      const r = run.current;
      if (r?.kind === 'open') { r.kind = 'close'; r.anims.forEach((a) => a.reverse()); return; }
      if (r) r.anims.forEach((a) => a.finish());
      setS((cur) => cur && { ...cur, leaf: { front: 'cover', back: cur.leaf ? cur.leaf.back : cur.left, kind: 'close' }, left: null });
    };
    card.addEventListener('pointerenter', enter); card.addEventListener('pointerleave', leave);
    return () => { clearTimeout(wait); card.removeEventListener('pointerenter', enter); card.removeEventListener('pointerleave', leave); };
  }, []);

  const kind = s?.leaf?.kind, turn = s?.leaf?.back;
  useLayoutEffect(() => {
    if (!s?.leaf || !leaf.current) return;
    const shut = 'rotateY(0deg)', open = 'rotateY(-180deg)';
    const o = { duration: kind === 'turn' ? 800 : kind === 'open' ? 700 : 420, easing: 'cubic-bezier(.45, .05, .25, 1)', fill: 'both' };
    const anims = [leaf.current.animate(kind === 'close' ? [{ transform: open }, { transform: shut }] : [{ transform: shut }, { transform: open }], o)];
    // each side of the leaf shows for its own half of the turn (browsers disagree on hiding the far side of a moving 3D face)
    const seen = [{ opacity: 1, offset: 0 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.5 }, { opacity: 0, offset: 1 }];
    const unseen = [{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1, offset: 0.5 }, { opacity: 1, offset: 1 }];
    const [front, back] = leaf.current.children;
    anims.push(front.animate(kind === 'close' ? unseen : seen, o), back.animate(kind === 'close' ? seen : unseen, o));
    const apart = 'translateX(50%) scale(.93)';
    if (kind === 'open') anims.push(stage.current.animate([{ transform: 'none' }, { transform: apart }], o));
    if (kind === 'close') anims.push(stage.current.animate([{ transform: apart }, { transform: 'none' }], o));
    const r = { kind, anims }; run.current = r;
    anims[0].onfinish = () => {
      if (run.current !== r) return;
      run.current = null;
      if (r.kind === 'close') setS(null);
      else setS((cur) => cur && cur.leaf && { left: cur.leaf.back, right: cur.right, leaf: null });
    };
  }, [kind, turn]); // eslint-disable-line react-hooks/exhaustive-deps

  // resting open: turn a page every five seconds
  const rest = !!s && !s.leaf;
  useEffect(() => {
    if (!rest) return undefined;
    if (!over.current) { setS((cur) => cur && { ...cur, leaf: { front: 'cover', back: cur.left, kind: 'close' }, left: null }); return undefined; }
    const t = setTimeout(() => setS((cur) => cur && !cur.leaf && { left: cur.left, right: cur.right + 2, leaf: { front: cur.right, back: cur.right + 1, kind: 'turn' } }), EVERY);
    return () => clearTimeout(t);
  }, [rest, s?.left]);

  const face = (n, side) => (n === 'cover' ? <img src={src} alt="" /> : <Page id={id} n={n} name={name} side={side} />);
  return (
    <span className="bf" ref={box} data-open={s ? '' : undefined}>
      <img src={src} width="59" height="82" alt="" draggable={false} />
      {s && (
        <span className="bf-stage" ref={stage} aria-hidden="true" data-rest={rest || undefined}>
          {s.left !== null && <span className="bf-left">{face(s.left, 'left')}</span>}
          <span className="bf-right">{face(s.right, 'right')}</span>
          {s.leaf && (
            <span className="bf-leaf" ref={leaf} key={s.leaf.kind === 'close' ? 'c' : s.leaf.back}>
              <span className="bf-front">{face(s.leaf.front, 'right')}</span>
              <span className="bf-back">{face(s.leaf.back, 'left')}</span>
            </span>
          )}
        </span>
      )}
    </span>
  );
}
