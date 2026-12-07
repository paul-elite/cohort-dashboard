import React from 'react';

/* Pictures of the cursors, for the Better Cursors book.
   2026-12-07: "lets have more minimalist more rounded version of the cursors, search all over the internet if you
   have to". The set is now Bibata Modern by Abdulkaiz Khatri (github.com/ful1e5/Bibata_Cursor, GPL-3.0): every shape
   has rounded ends and corners. (2026-12-07, the user: "use them in their popular colors") black with a white edge, the hands white with a black
   edge, the same in dark mode as real cursors are; the
   files live in public/cursors (made by a script from the set's svg/modern folder). Before it: the "GUI - Cursors"
   community file. Progress and wait carry a wheel that turns while its tile is hovered (article.css .cur-spin). */

const NAMES = ['progress', 'wait', 'default', 'pointer', 'text', 'vertical-text', 'grab', 'grabbing', 'move', 'col-resize', 'ew-resize', 'ns-resize',
  'nwse-resize', 'nesw-resize', 'row-resize', 'crosshair', 'cell', 'not-allowed', 'zoom-in', 'zoom-out', 'copy', 'alias', 'help', 'context-menu'];
const SOFT = { filter: 'drop-shadow(0 .5px 1px rgba(0,0,0,.12))' };   // lighter (the user, 2026-12-07: "reduce the shadow of the rendered cursors")
// both colourings are in the page; the stylesheet shows the dark one in dark mode (article.css, "cursors in dark mode")
const File = ({ name, size = 28 }) => (
  <span className="cur-img" style={{ width: size, height: size }}>
    <img className="cur-l" src={`/cursors/${name}.svg?v=7`} width={size} height={size} alt="" draggable={false} style={SOFT} />
    <img className="cur-d" src={`/cursors/dark/${name}.svg?v=7`} width={size} height={size} alt="" draggable={false} style={SOFT} />
  </span>
);

// The default arrow: the set's rounded, tail-less head.
export function Arrow() { return <File name="default" />; }
function WithBadge({ children }) {
  return (
    <span style={{ position: 'relative', display: 'inline-block', width: 28, height: 28 }}>
      <Arrow />
      <span style={{ position: 'absolute', left: 14, top: 14, lineHeight: 0 }}>{children}</span>
    </span>
  );
}
// the loading wheel: a blue disc in quarters, as the set draws it; it turns while hovered
function Wheel({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="-9 -9 18 18" style={SOFT}>
      <circle className="cur-wheel-ring" r="8.4" fill="#fff" />
      <g className="cur-spin">
        <path d="M0 0V-7A7 7 0 0 1 7 0Z" fill="#1976D2" /><path d="M0 0H7A7 7 0 0 1 0 7Z" fill="#0D47A1" />
        <path d="M0 0V7A7 7 0 0 1 -7 0Z" fill="#1976D2" /><path d="M0 0H-7A7 7 0 0 1 0 -7Z" fill="#42A5F5" />
      </g>
    </svg>
  );
}
const Progress = () => (<WithBadge><Wheel size={14} /></WithBadge>);
const Wait = () => (<Wheel size={22} />);

// progress and wait are Phinger's now, like the zooms and the hands (the user, 2026-12-07); the drawn wheels are kept unused
const DRAWN = {};

export default function CursorArt({ name }) {
  const Drawn = DRAWN[name];
  if (Drawn) return <Drawn />;
  return NAMES.includes(name) ? <File name={name} /> : null;
}
