import { createElement } from 'react';
import {
  Book02Icon, BoxesIcon, Calendar03Icon, CheckmarkCircle02Icon, DashboardSquare01Icon, Film01Icon, Mail01Icon, Mortarboard01Icon, Note01Icon,
  Wrench01Icon,
} from '@hugeicons/core-free-icons';

/* The sidebar's icons: outlined, and solid for the selected item (the user, 2026-12-21). Hugeicons' free set has no
   solid style, so each is filled from its own shapes. Per icon, by the order of its shapes: `body` is filled, `cut` is
   drawn in the ground's colour so it reads as a gap, `edge` is filled with a gap around it; the rest stay lines. An
   icon that isn't listed keeps its outline. */
const SOLID = new Map([
  [DashboardSquare01Icon, { body: [0, 1, 2, 3] }],
  [Calendar03Icon, { body: [1], cut: [2, 3] }],
  [Film01Icon, { body: [0], cut: [1, 2, 3, 4, 5] }],
  // three packages: their outline as one shape, then the edges between them
  [BoxesIcon, { body: [0], cut: [1], shapes: [['path', { d: 'M3.6 21.5H17.6L22 17V11.8C22 10.4 21.6 10 20.2 10H18V4.2C18 2.9 17.6 2.5 16.3 2.5H10.4L6 6.6V10.4L2 14.6V19.9C2 21.1 2.4 21.5 3.6 21.5Z' }], ['path', { d: 'M2.6 14H18V21M10 14V21M6.6 6H14V14M14 6L17.4 2.9M18 14L21.4 10.6' }]] }],
  [Mail01Icon, { body: [1], cut: [0] }],
  [CheckmarkCircle02Icon, { body: [0], cut: [1] }],
  [Wrench01Icon, { body: [0, 1], cut: [2] }],
  [Mortarboard01Icon, { body: [1], edge: [0] }],
  // the outline leaves the pages open at the foot, so the solid book is drawn whole, with one line for the pages
  [Book02Icon, { body: [0], cut: [1, 2], shapes: [['path', { d: 'M20 22H6C4.9 22 4 21.1 4 20V8C4 5.17 4 3.76 4.88 2.88C5.76 2 7.17 2 10 2H16C17.89 2 18.83 2 19.41 2.59C20 3.17 20 4.11 20 6V22Z' }], ['path', { d: 'M6.5 18H20.5' }], ['path', { d: 'M15.5 7H8.5M12.5 11H8.5' }]] }],
  [Note01Icon, { body: [1], cut: [2] }],
]);
const GROUND = 'var(--ws-nav-on)';

export default function NavIcon({ icon, solid = false, size = 14 }) {
  const how = solid ? SOLID.get(icon) : null;
  const part = (i) => (how?.body?.includes(i) ? 'body' : how?.edge?.includes(i) ? 'edge' : how?.cut?.includes(i) ? 'cut' : 'line');
  const paint = {
    line: { fill: 'none', stroke: 'currentColor' },
    body: { fill: 'currentColor', stroke: 'currentColor' },
    edge: { fill: 'currentColor', stroke: GROUND },
    cut: { fill: 'none', stroke: GROUND },
  };
  const order = { body: 0, line: 1, edge: 2, cut: 3 };
  return (
    <svg className="ws-link-ic" viewBox="0 0 24 24" width={size} height={size} fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" data-solid={!!how || undefined}>
      {(how?.shapes || icon).map(([tag, { key, stroke, strokeWidth, fill, ...a }], i) => ({ i, tag, a, p: part(i) })) // eslint-disable-line no-unused-vars
        .sort((x, y) => order[x.p] - order[y.p] || x.i - y.i)
        .map(({ i, tag, a, p }) => createElement(tag, { ...a, ...paint[p], key: i }))}
    </svg>
  );
}
