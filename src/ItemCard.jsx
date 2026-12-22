import { hit } from './Workspace.jsx';
import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { MoreVerticalIcon, StarIcon } from '@hugeicons/core-free-icons';
import { openMenuBeside } from './ContextMenu.jsx';
import './item-card.css';

/* ==========================================================================
   The dashboard's one card and the set it sits in (2026-12-21). Everything
   you can open (a file, a class, a recording, a tool, something recent) is
   an ItemCard: a top row (a star when pinned, a ⋮ menu), the picture in a
   fixed box, then the name and one line about it.

     <CardSet items={…} render={(x) => <ItemCard key={…} … />} />

   lays cards three across (two on phones) and keeps a long set to six
   places, the sixth being Show more. Use these for any new list of things;
   styles are in item-card.css, dark mode included.
   ========================================================================== */

const Icon = ({ icon, size = 14 }) => <HugeiconsIcon icon={icon} size={size} color="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false" />;
// an email too long for one line breaks before its @, not mid-word
const atBreaks = (t) => String(t).split(/(?=@)/).flatMap((x, i) => (i ? [<wbr key={i} />, x] : [x]));
// the details on the second line stand apart: the dot between them carries its own room (the user, 2026-12-21)
const details = (meta, wrap) => (typeof meta !== 'string' ? meta : meta.split(' · ').map((x, i) => (
  <span key={i}>{i > 0 && <span className="ic-dot"> · </span>}{wrap ? atBreaks(x) : x}</span>
)));
let resting = 0;
const stop = (e) => e.stopPropagation();

/* A name too long for its line runs round in a loop while the card is pointed at (or reached by keyboard) (the user,
   2026-12-21). A second copy follows the first after a gap (.ic-name > span::after), so one lap ends exactly where it
   began. At rest it ends in …; the name's tooltip steps aside while it runs. */
const LOOP_GAP = 32; // px between the end of the name and its next start; the same as in item-card.css
const reading = new WeakMap(); // card → the scroll under way
const xOf = (el) => new DOMMatrix(getComputedStyle(el).transform).m41;
function readName(li) {
  const box = li.querySelector('.ic-name'); const text = box?.firstElementChild;
  const was = reading.get(li); // on its way back: carry on from where it is
  if (!text || was?.out || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!was && box.scrollWidth - box.clientWidth < 1) return;
  const from = was ? xOf(text) : 0;
  was?.anim.cancel();
  const tip = was ? was.tip : li.title === text.textContent ? li.title : null;
  if (tip) li.removeAttribute('title');
  text.dataset.text = text.textContent;
  box.dataset.reading = '';
  const lap = (text.offsetWidth + LOOP_GAP) / 2; // the name and its gap
  const duration = lap * 50; // 20px a second
  const anim = text.animate([{ transform: 'none' }, { transform: `translateX(${-lap}px)` }], { duration, delay: 250, iterations: Infinity, easing: 'linear' });
  if (was) anim.currentTime = 250 + duration * Math.min(1, Math.max(0, -from / lap));
  reading.set(li, { anim, out: true, tip, lap });
}
function restName(li) {
  const r = reading.get(li); if (!r?.out) return;
  const box = li.querySelector('.ic-name'); const text = box.firstElementChild;
  const x = xOf(text);
  r.anim.cancel();
  // home by the shorter way: back to the start, or on to the second copy, which looks the same
  const home = -x > r.lap / 2 ? -r.lap : 0;
  const anim = text.animate([{ transform: `translateX(${x}px)` }, { transform: `translateX(${home}px)` }], { duration: 250, easing: 'ease-out' });
  reading.set(li, { ...r, anim, out: false });
  anim.onfinish = () => { delete box.dataset.reading; if (r.tip) li.title = r.tip; reading.delete(li); };
}

/** What goes in a card's picture box.
    fit: 'whole' stands the picture in the box (book covers), 'cover' fills it (class pictures, video), 'mark' centres a logo. */
export function ItemThumb({ fit = 'whole', className = '', children }) {
  return <span className={'ic-thumb ' + className} data-fit={fit}>{children}</span>;
}

/** One card.
    name, meta      the two lines of text (cut to one line each; the name is also the tooltip)
    thumb           an <ItemThumb>
    menu            items for the ⋮ button and the two-finger click
    pinned, onUnpin a solid star, which unpins; badge puts something else in that corner
    selected        the yellow ring, while its details are open
    wrap            lets the words run onto more lines (email addresses, which are no use cut off)
    artHref         a file's address: clicking the picture itself opens it, while the rest of the card does onOpen (selects it)
    onOpen / href   what a click does. Leave both out when the parent handles clicks itself (a listbox): the rest of
                    the props go on the <li>. */
export default function ItemCard({ name, meta, thumb, menu, pinned, onUnpin, badge, selected, onOpen, href, artHref, onArtOpen, disabled, label, hiddenText, wrap, highlight, className = '', ...li }) {
  const has = menu && menu.length > 0;
  const text = (
    <>
      <span className={'ic-name' + (hiddenText ? ' is-scrambled' : '')} aria-hidden={hiddenText || undefined}>{wrap ? atBreaks(name) : <span>{highlight ? hit(name, highlight) : name}</span>}</span>
      {meta && <span className="ic-meta">{details(meta, wrap)}</span>}
    </>
  );
  // the picture as its own link, outside the card's button (one can't sit inside the other)
  const art = artHref && (
    <a className="ic-art" href={artHref} target="_blank" rel="noreferrer" aria-label={`Open ${name}`} tabIndex={li.role === 'option' ? -1 : undefined} draggable={false}
      onClick={(e) => { stop(e); onArtOpen?.(); }} onDoubleClick={stop}>{thumb}</a>
  );
  const body = <>{!art && thumb}{text}</>;
  const tip = hiddenText ? undefined : name;
  return (
    <li data-item="" title={tip} {...li} className={'ic' + (selected ? ' on' : '') + (disabled ? ' is-off' : '') + (wrap ? ' is-wrap' : '') + (!onOpen && !href && !li.role ? ' is-static' : '') + (className ? ' ' + className : '')}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse' && !wrap && !hiddenText) readName(e.currentTarget); }}
      onPointerLeave={(e) => restName(e.currentTarget)}
      onFocus={(e) => { if (!wrap && !hiddenText && e.target.matches(':focus-visible')) readName(e.currentTarget); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) restName(e.currentTarget); }}
      onContextMenu={has ? (e) => openMenuBeside(e, e.currentTarget, menu) : undefined}>
      <span className="ic-top">
        {pinned && onUnpin
          ? <button type="button" className="ic-btn ic-star" tabIndex={-1} aria-label={`Unpin ${name}`} title="Unpin" onClick={(e) => { stop(e); onUnpin(); }} onDoubleClick={stop}><Icon icon={StarIcon} /></button>
          : badge || <span />}
        {has && <button type="button" className="ic-btn" tabIndex={li.role === 'option' ? -1 : 0} aria-label={`More for ${name}`} title="More" aria-haspopup="menu" onClick={(e) => { clearTimeout(resting); openMenuBeside(e, e.currentTarget.closest('.ic'), menu); }}
          onPointerEnter={(e) => { // resting on it opens the menu (the user, 2026-12-21); a pass over it doesn't
            if (e.pointerType !== 'mouse') return;
            const b = e.currentTarget, at = { type: 'hover', clientX: e.clientX, clientY: e.clientY, preventDefault() {}, stopPropagation() {} };
            clearTimeout(resting); resting = setTimeout(() => { if (b.matches(':hover')) openMenuBeside(at, b.closest('.ic'), menu, { hover: true }); }, 120);
          }} onDoubleClick={stop}><Icon icon={MoreVerticalIcon} size={18} /></button>}
      </span>
      {art}
      {href ? <a className="ic-hit" href={href} target="_blank" rel="noreferrer" aria-label={label} onClick={onOpen}>{body}</a>
        : onOpen ? <button type="button" className="ic-hit" disabled={disabled} aria-label={label} aria-pressed={selected === undefined ? undefined : !!selected} onClick={onOpen}>{body}</button>
          : <span className="ic-hit">{body}</span>}
    </li>
  );
}

/* A set takes at most six places (the user, 2026-12-20); opened, at most twelve when it has a page of its own to go to. */
export const SET_MAX = 6;
export const SET_OPEN_MAX = 12;
/** Which of a set's items show, and whether it needs a last card. */
export function cutSet(items, { isOpen = false, hasPage = false, full = false } = {}) {
  const long = !full && items.length > SET_MAX;
  const toPage = isOpen && hasPage && items.length >= SET_OPEN_MAX;
  const shown = !long ? items : !isOpen ? items.slice(0, SET_MAX - 1) : toPage ? items.slice(0, SET_OPEN_MAX - 1) : items;
  return { shown, long, toPage, hidden: items.length - shown.length };
}

/** The last place of a long set: Show more, Show less, or Show all (a link to the set's page). */
export function MoreCard({ isOpen, hidden, total, href, onShowAll, onToggle, noun = 'items', row = false }) {
  return (
    <li role="presentation" className={'ic-more' + (row ? ' ic-more-row' : '')}>
      {href ? (
        <a href={href} onKeyDown={(e) => { if (e.key === 'Enter') stop(e); }}
          onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); onShowAll(); }}>
          <span>Show all</span>
          <span className="ic-meta">{total} {noun}</span>
        </a>
      ) : (
        <button type="button" aria-expanded={isOpen} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') stop(e); }}
          onClick={(e) => {
            // The set only ever grows downwards (the user, 2026-12-21): the page keeps its place, and focus moves to the
            // first card revealed without scrolling.
            const ul = e.currentTarget.closest('ul');
            const panes = [ul.closest('.ws-center'), document.scrollingElement].filter(Boolean).map((el) => [el, el.scrollTop]);
            onToggle();
            requestAnimationFrame(() => {
              const first = ul.querySelectorAll('[data-item], [data-file]')[SET_MAX - 1];
              const next = isOpen ? ul.querySelector('.ic-more button') : first?.matches('[tabindex]') ? first : first?.querySelector('button.ic-hit, a.ic-hit');
              next?.focus({ preventScroll: true });
              panes.forEach(([el, top]) => { el.scrollTop = top; });
              // closing a long set can leave its end above the screen: bring it back into view, no further than needed
              if (isOpen && next && next.getBoundingClientRect().top < 0) next.scrollIntoView({ block: 'center' });
            });
          }}>
          <span>{isOpen ? 'Show less' : 'Show more'}</span>
          {!isOpen && <span className="ic-meta">{hidden} more</span>}
        </button>
      )}
    </li>
  );
}

/** A grid of cards. full shows everything; startOpen opens a long set from the start. */
export function CardSet({ items, render, label, full = false, startOpen = false, className = '' }) {
  const [isOpen, setOpen] = useState(startOpen);
  const { shown, long, hidden } = cutSet(items, { isOpen, full });
  return (
    <ul className={'ic-grid' + (className ? ' ' + className : '')} aria-label={label}>
      {shown.map(render)}
      {long && <MoreCard isOpen={isOpen} hidden={hidden} total={items.length} onToggle={() => setOpen((v) => !v)} />}
    </ul>
  );
}
