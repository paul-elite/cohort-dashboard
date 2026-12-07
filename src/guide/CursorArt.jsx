import React from 'react';

/* Pictures of the cursors, for the Better Cursors book.
   2026-12-07, in order: "the type of cursors should match with their actual pic depiction"; three Figma community
   files of cursors ("infer all these"); "update all the pointers to the current more minimalistic version"; "let the
   loading pointers load on hover".
   The set is the minimal one from the "GUI - Cursors" community file (charcoal, a soft white edge): hand, grabbing
   hand, move, resizes, text beam, crosshair, zoom, copy and not-allowed, saved as files in public/cursors. The open
   hand, alias and help have no drawing in that set and stay from "Mac cursors" by Rasmus Andersson; both CC BY 4.0.
   The arrow is the user's tail-less one, drawn here in the set's charcoal; the cell and the contextual menu are drawn
   to match. Progress and wait carry a wheel that turns while its tile is hovered (article.css .cur-spin). */

const FILES = {
  pointer: [22, 25], grabbing: [21, 22], move: [26, 26], 'col-resize': [26, 24], 'ew-resize': [29, 19], 'ns-resize': [19, 29],
  'nwse-resize': [22, 22], text: [16, 24], 'vertical-text': [16, 24], crosshair: [24, 24], 'zoom-in': [25, 25], 'zoom-out': [25, 25],
  copy: [29, 33], 'not-allowed': [29, 33], grab: [21, 22], alias: [16, 21], help: [16, 20],
};
const INK = '#363B3E';
const SOFT = { filter: 'drop-shadow(0 1px 1.5px rgba(0,0,0,.25))' };

// The default arrow, without a tail: the plain pointed head in the set's charcoal with its soft white edge.
export function Arrow() {
  return (
    <svg height="24" width="24" viewBox="0 0 24 24" fill="none" style={SOFT}>
      <path d="M5 3 19.5 9.2 12.9 11.6 10.4 18.2Z" fill="#fff" stroke="#fff" strokeOpacity=".9" strokeWidth="3" strokeLinejoin="round" />
      <path d="M5 3 19.5 9.2 12.9 11.6 10.4 18.2Z" fill={INK} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
}
function WithBadge({ children }) {
  return (
    <span style={{ position: 'relative', display: 'inline-block', width: 26, height: 26 }}>
      <Arrow />
      <span style={{ position: 'absolute', left: 11, top: 11, lineHeight: 0 }}>{children}</span>
    </span>
  );
}
// the loading wheel: a blue disc in quarters, as the set draws it; it turns while hovered
function Wheel({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="-9 -9 18 18" style={SOFT}>
      <circle r="8.4" fill="#fff" />
      <g className="cur-spin">
        <path d="M0 0V-7A7 7 0 0 1 7 0Z" fill="#1976D2" /><path d="M0 0H7A7 7 0 0 1 0 7Z" fill="#0D47A1" />
        <path d="M0 0V7A7 7 0 0 1 -7 0Z" fill="#1976D2" /><path d="M0 0H-7A7 7 0 0 1 0 -7Z" fill="#42A5F5" />
      </g>
    </svg>
  );
}
const Progress = () => (<WithBadge><Wheel size={15} /></WithBadge>);
const ContextMenu = () => (<WithBadge><svg width="14" height="14" viewBox="-8 -8 16 16" style={SOFT}><rect x="-6.5" y="-6.5" width="13" height="13" rx="2" fill="#fff" stroke={INK} strokeWidth="1.4" /><path d="M-3.6-3H3.6M-3.6 0H3.6M-3.6 3H3.6" stroke={INK} strokeWidth="1.4" strokeLinecap="round" /></svg></WithBadge>);
const Cell = () => (<svg width="22" height="22" viewBox="-11 -11 22 22" style={SOFT}><path d="M-2.5-8.5h5v6h6v5h-6v6h-5v-6h-6v-5h6Z" fill="#fff" stroke="#fff" strokeOpacity=".9" strokeWidth="2.4" strokeLinejoin="round" /><path d="M-2.5-8.5h5v6h6v5h-6v6h-5v-6h-6v-5h6Z" fill="#fff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" /></svg>);

const DRAWN = { default: Arrow, progress: Progress, wait: Wheel, 'context-menu': ContextMenu, cell: Cell };

export default function CursorArt({ name }) {
  const Drawn = DRAWN[name];
  if (Drawn) return <Drawn />;
  const f = FILES[name];
  return f ? <img src={`/cursors/${name === 'vertical-text' ? 'text' : name}.svg?v=2`} width={f[0]} height={f[1]} alt="" draggable={false} style={name === 'vertical-text' ? { transform: 'rotate(90deg)' } : undefined} /> : null;
}
