import { createElement } from 'react';
import {
  Book02Icon, Calendar03Icon, CheckListIcon, DashboardSquare01Icon, MailOpenIcon, Mortarboard01Icon, Note01Icon, PackageIcon, Tv01Icon,
  UserMultiple02Icon, Wrench01Icon,
} from '@hugeicons/core-free-icons';

/* The sidebar's icons: outlined, and solid for the selected item (the user, 2026-12-21). Hugeicons' free set has no
   solid style, so each is filled from its own shapes. Per icon, by the order of its shapes: `body` is filled, `cut` is
   drawn in the ground's colour so it reads as a gap, `edge` is filled with a gap around it; the rest stay lines. An
   icon that isn't listed keeps its outline. */
const SOLID = new Map([
  [DashboardSquare01Icon, { body: [0, 1, 2, 3] }],
  [Calendar03Icon, { body: [1], cut: [2, 3] }],
  // the set, its aerial, then the edge of the screen and two knobs
  [Tv01Icon, { body: [0], cut: [2, 3], shapes: [Tv01Icon[0], Tv01Icon[1], ['path', { d: 'M16.3 9.6V18.4' }], ['path', { d: 'M19 12H19.01M19 15.5H19.01' }]] }],
  // one box: closed at rest, open when Resources is (the user, 2026-12-21)
  [PackageIcon, { body: [0], cut: [1], shapes: [['path', { d: 'M3.4 8.6V17C3.4 18.3 5.3 19.2 9 20.8C10.5 21.5 11.3 21.8 12 21.8C12.7 21.8 13.5 21.5 15 20.8C18.7 19.2 20.6 18.3 20.6 17V8.6L12 12.4Z' }], ['path', { d: 'M12 13V21' }], ['path', { d: 'M3.4 8.4L6.6 6.8M20.6 8.4L17.4 6.8M12 2V4.2M16.2 2.8L14.8 4.8M7.8 2.8L9.2 4.8' }]] }],
  // a letter coming out of its envelope
  [MailOpenIcon, { body: [0], cut: [1], edge: [2], shapes: [['path', { d: 'M5 13V6C5 4.1 5 3.2 5.6 2.6C6.2 2 7.1 2 9 2H15C16.9 2 17.8 2 18.4 2.6C19 3.2 19 4.1 19 6V13L12 16Z' }], ['path', { d: 'M9.5 6H14.5M9.5 9.6H14.5' }], ['path', { d: 'M1.6 9.6L8.9 13.9C11 15.1 13 15.1 15.1 13.9L22.4 9.6V14.5C22.4 18.3 22.3 20 21.1 21.2C19.9 22.4 18.1 22.4 14.3 22.4H9.7C5.9 22.4 4.1 22.4 2.9 21.2C1.7 20 1.6 18.3 1.6 14.5Z' }]] }],
  [CheckListIcon, { bold: true }], // a list has nothing to fill: its lines thicken instead
  [UserMultiple02Icon, { body: [0, 2] }],
  [Wrench01Icon, { body: [0, 1], cut: [2] }],
  [Mortarboard01Icon, { body: [1], edge: [0] }],
  // the outline leaves the pages open at the foot, so the solid book is drawn whole, with one line for the pages
  [Book02Icon, { body: [0], cut: [1, 2], shapes: [['path', { d: 'M20 22H6C4.9 22 4 21.1 4 20V8C4 5.17 4 3.76 4.88 2.88C5.76 2 7.17 2 10 2H16C17.89 2 18.83 2 19.41 2.59C20 3.17 20 4.11 20 6V22Z' }], ['path', { d: 'M6.5 18H20.5' }], ['path', { d: 'M15.5 7H8.5M12.5 11H8.5' }]] }],
  [Note01Icon, { body: [1], cut: [2] }],
]);
const GROUND = 'var(--ws-nav-on)';

export default function NavIcon({ icon, solid = false, size = 18 }) {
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
    <svg className="ws-link-ic" viewBox="0 0 24 24" width={size} height={size} fill="none" strokeWidth={how?.bold ? 2.75 : 1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" data-solid={!!how || undefined}>
      {(how?.shapes || icon).map(([tag, { key, stroke, strokeWidth, fill, ...a }], i) => ({ i, tag, a, p: part(i) })) // eslint-disable-line no-unused-vars
        .sort((x, y) => order[x.p] - order[y.p] || x.i - y.i)
        .map(({ i, tag, a, p }) => createElement(tag, { ...a, ...paint[p], key: i }))}
    </svg>
  );
}
