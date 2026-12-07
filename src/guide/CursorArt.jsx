import React from 'react';

/* Pictures of the cursors, for the Better Cursors book (the user, 2026-12-07: "the type of cursors should match with
   their actual pic depiction", then three Figma community files of macOS and GUI cursors: "infer all these and make
   necessary updates").
   The hands, text beams, crosshair, cell, move, resize arrows, zoom, alias and help are macOS's own shapes from
   "Mac cursors" by Rasmus Andersson (rsms.me), CC BY 4.0, saved as files in public/cursors.
   The arrow is the one without a tail (the user's choice), drawn here; copy, progress, not-allowed and the contextual
   menu are that arrow with macOS's badge at its foot, and wait is the spinning wheel, as those files show them. */

const FILES = {
  pointer: [21, 22], grab: [21, 22], grabbing: [19, 20], text: [13, 22], 'vertical-text': [22, 13], crosshair: [21, 21],
  cell: [20, 20], move: [22, 22], 'col-resize': [24, 22], 'ew-resize': [22, 19], 'ns-resize': [18, 22],
  'nwse-resize': [20, 20], 'zoom-in': [22, 22], 'zoom-out': [22, 22], alias: [16, 21], help: [16, 20],
};

// The default arrow, without a tail: the plain pointed head, black with a white edge, its tip at the top left.
export function Arrow() {
  return (
    <svg height="24" width="24" viewBox="0 0 24 24" fill="none">
      <path d="M5 3 19.5 9.2 12.9 11.6 10.4 18.2Z" fill="#fff" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
      <path d="M5 3 19.5 9.2 12.9 11.6 10.4 18.2Z" fill="#000" stroke="#000" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
}

// the arrow with a badge at its foot
function WithBadge({ children }) {
  return (
    <span style={{ position: 'relative', display: 'inline-block', width: 24, height: 24 }}>
      <Arrow />
      <span style={{ position: 'absolute', left: 12, top: 12, lineHeight: 0 }}>{children}</span>
    </span>
  );
}
// macOS's spinning wheel: six coloured wedges
const WEDGES = ['#FF5E57', '#FFB02E', '#FFE14D', '#5BD778', '#3FA9F5', '#B36BE6'];
function Wheel({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="-8 -8 16 16">
      <circle r="7.6" fill="#fff" />
      {WEDGES.map((c, i) => {
        const a = (i * 60 - 90) * (Math.PI / 180), b = ((i + 1) * 60 - 90) * (Math.PI / 180);
        return <path key={c} d={`M0 0L${(7 * Math.cos(a)).toFixed(2)} ${(7 * Math.sin(a)).toFixed(2)}A7 7 0 0 1 ${(7 * Math.cos(b)).toFixed(2)} ${(7 * Math.sin(b)).toFixed(2)}Z`} fill={c} />;
      })}
      <circle r="7" fill="none" stroke="rgba(0,0,0,.25)" strokeWidth=".6" />
    </svg>
  );
}
const Copy = () => (<WithBadge><svg width="13" height="13" viewBox="-8 -8 16 16"><circle r="7" fill="#2DB24A" stroke="#fff" strokeWidth="1.6" /><path d="M-3.4 0H3.4M0-3.4V3.4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" /></svg></WithBadge>);
const Progress = () => (<WithBadge><Wheel size={13} /></WithBadge>);
const NotAllowed = () => (<WithBadge><svg width="13" height="13" viewBox="-8 -8 16 16"><circle r="7" fill="#fff" stroke="#fff" strokeWidth="1.6" /><circle r="5.6" fill="#fff" stroke="#8E8E93" strokeWidth="2" /><path d="M-3.9-3.9 3.9 3.9" stroke="#8E8E93" strokeWidth="2" strokeLinecap="round" /></svg></WithBadge>);
const ContextMenu = () => (<WithBadge><svg width="13" height="13" viewBox="-8 -8 16 16"><rect x="-6.5" y="-6.5" width="13" height="13" rx="2" fill="#fff" stroke="#000" strokeWidth="1.2" /><path d="M-3.6-3H3.6M-3.6 0H3.6M-3.6 3H3.6" stroke="#000" strokeWidth="1.3" strokeLinecap="round" /></svg></WithBadge>);

const DRAWN = { default: Arrow, copy: Copy, progress: Progress, wait: Wheel, 'not-allowed': NotAllowed, 'context-menu': ContextMenu };

export default function CursorArt({ name }) {
  const Drawn = DRAWN[name];
  if (Drawn) return <Drawn />;
  const f = FILES[name];
  return f ? <img src={`/cursors/${name}.svg`} width={f[0]} height={f[1]} alt="" draggable={false} /> : null;
}
