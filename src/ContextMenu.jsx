import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/* Two-finger click (right-click) menus (the user, 2026-12-13: "lets account for two finger click for all/most
   scenarios"). Anything can call openMenu(event, items) from its onContextMenu; one host draws the menu where the
   pointer is (or under the focused element when the menu key or Shift+F10 opened it), kept inside the window.
   Items: { label, onSelect, danger?, hidden?, checked? } or { heading } or '-' for a divider. checked (true or false)
   makes it one of a set of choices, ticked when true. Arrow keys move, Enter picks, Esc closes;
   a click elsewhere, scrolling, resizing or leaving the window closes it too. */

let push = null;
/** Open a menu under a button, right edges lined up. A second press on the button closes it. */
let anchor = null;
let shut = { on: null, at: 0 };
export function openMenuUnder(button, items) {
  if (shut.on && button.contains(shut.on) && Date.now() - shut.at < 500) { shut = { on: null, at: 0 }; return; }
  const r = button.getBoundingClientRect();
  openMenu({ clientX: r.right, clientY: r.bottom + 6, alignRight: true, preventDefault() {}, stopPropagation() {} }, items);
}
export function openMenu(e, items) {
  const list = (items || []).filter((it) => it && (it === '-' || !it.hidden));
  // drop dividers at the ends and doubled ones
  const clean = list.filter((it, i) => it !== '-' || (i > 0 && i < list.length - 1 && list[i + 1] !== '-'));
  if (!clean.some((it) => it !== '-' && !it.heading) || !push) return;
  e.preventDefault();
  e.stopPropagation();
  let x = e.clientX, y = e.clientY;
  if (!x && !y && e.currentTarget?.getBoundingClientRect) {
    const r = e.currentTarget.getBoundingClientRect();
    x = r.left + 12; y = r.bottom - 4;
  }
  push({ x, y, card: anchor?.rect, cardEl: anchor?.cardEl, hover: !!anchor?.hover, right: !!e.alignRight, items: clean, from: document.activeElement });
}

/** Open a menu beside a card: clear of it, with one of its edges in line with one of the card's (the user, 2026-12-21).
    Right of the card if there's room, else left, tops in line (or bottoms, near the foot of the window); on a phone,
    where neither side has room, under or over it with the right edges in line. */
// on: a menu opened by resting on ⋮ follows the pointer: it stays while the pointer is on the card or the menu, and
// goes shortly after it leaves both. A click on ⋮ then keeps it.
let live = null;
export function openMenuBeside(e, card, items, { hover = false } = {}) {
  if (live?.cardEl === card) {
    if (hover) return;
    if (e.type === 'click' && live.hover) { live.hover = false; e.stopPropagation(); return; }
  }
  if (e.type === 'click' && shut.on && e.currentTarget.contains(shut.on) && Date.now() - shut.at < 500) { shut = { on: null, at: 0 }; e.stopPropagation(); return; }
  anchor = { rect: card.getBoundingClientRect(), cardEl: card, hover };
  openMenu(e, items);
  anchor = null;
}
const GAP = 8;
function beside(c, r, pad) {
  const fitsRight = c.right + GAP + r.width <= window.innerWidth - pad, fitsLeft = c.left - GAP - r.width >= pad;
  if (fitsRight || fitsLeft) {
    const down = c.top >= pad && c.top + r.height <= window.innerHeight - pad;
    return { x: fitsRight ? c.right + GAP : c.left - GAP - r.width, y: down ? c.top : c.bottom - r.height, origin: `${down ? 'top' : 'bottom'} ${fitsRight ? 'left' : 'right'}` };
  }
  const under = c.bottom + GAP + r.height <= window.innerHeight - pad;
  return { x: Math.max(pad, c.right - r.width), y: under ? c.bottom + GAP : c.top - GAP - r.height, origin: `${under ? 'top' : 'bottom'} right` };
}

export function copyText(text, toast, what = 'Link') {
  const done = () => toast?.({ tone: 'success', title: what + ' copied', desc: text });
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, () => {});
  else {
    const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); done(); } catch { /* nothing to do */ }
    t.remove();
  }
}

export function ContextMenuHost() {
  const [menu, setMenu] = useState(null);
  const [pos, setPos] = useState(null);
  const ref = useRef(null);
  useEffect(() => { live = menu; }, [menu]);
  useEffect(() => { push = (m) => { setPos(null); setMenu(m); }; return () => { push = null; }; }, []);

  const close = (refocus = true) => {
    const from = menu?.from;
    setMenu(null);
    if (refocus && from?.focus) from.focus({ preventScroll: true });
  };

  // place it inside the window, then focus the first item
  useLayoutEffect(() => {
    if (!menu || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const pad = 8;
    if (menu.card) { const p = beside(menu.card, r, pad); setPos({ ...p, y: Math.max(pad, Math.min(p.y, window.innerHeight - pad - r.height)) }); return; }
    const x = Math.min(menu.right ? menu.x - r.width : menu.x, window.innerWidth - r.width - pad);
    const y = menu.y + r.height > window.innerHeight - pad ? Math.max(pad, menu.y - r.height) : menu.y;
    setPos({ x: Math.max(pad, x), y });
  }, [menu]);
  // focus the first item once it's visible (a hidden element can't take focus)
  useEffect(() => { if (menu && pos && !menu.hover) ref.current?.querySelector('[role^="menuitem"]')?.focus({ preventScroll: true }); }, [menu, pos]);

  useEffect(() => {
    if (!menu) return;
    const outside = (e) => { if (menu.hover && menu.cardEl.contains(e.target) && e.target.closest('.ic-btn')) return; if (!ref.current?.contains(e.target)) { shut = { on: e.target, at: Date.now() }; close(false); } };
    const away = () => close(false);
    let gone = 0;
    const follow = (e) => {
      if (!menu.hover || ref.current?.contains(e.target) || menu.cardEl.contains(e.target)) { clearTimeout(gone); gone = 0; return; }
      if (!gone) gone = setTimeout(() => { if (menu.hover) close(false); }, 220);
    };
    if (menu.hover) document.addEventListener('pointermove', follow, { passive: true });
    document.addEventListener('pointerdown', outside, true);
    window.addEventListener('scroll', away, true);
    window.addEventListener('resize', away);
    window.addEventListener('blur', away);
    return () => {
      clearTimeout(gone); document.removeEventListener('pointermove', follow);
      document.removeEventListener('pointerdown', outside, true);
      window.removeEventListener('scroll', away, true);
      window.removeEventListener('resize', away);
      window.removeEventListener('blur', away);
    };
  }, [menu]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!menu) return null;
  const onKey = (e) => {
    const items = [...ref.current.querySelectorAll('[role^="menuitem"]')];
    const i = items.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
    else if (e.key === 'Home') { e.preventDefault(); items[0]?.focus(); }
    else if (e.key === 'End') { e.preventDefault(); items[items.length - 1]?.focus(); }
    else if (e.key === 'Tab') { e.preventDefault(); close(); }
  };
  return (
    <ul ref={ref} className="ws-pop ctx-menu" role="menu" onKeyDown={onKey} onContextMenu={(e) => e.preventDefault()}
      style={{ left: (pos || menu).x, top: (pos || menu).y, visibility: pos ? 'visible' : 'hidden', transformOrigin: pos?.origin }}>
      {menu.items.map((it, i) => (it === '-'
        ? <li key={'d' + i} role="separator" className="ctx-sep" />
        : it.heading ? <li key={'h' + i} role="presentation" className="ctx-head">{it.heading}</li> : (
          <li key={i + it.label} role="none">
            <button type="button" role={it.checked === undefined ? 'menuitem' : 'menuitemradio'} aria-checked={it.checked} className={it.danger ? 'danger' : undefined}
              onClick={() => { close(false); it.onSelect(); }}>{it.label}{it.checked && <span className="ctx-tick" aria-hidden="true">✓</span>}</button>
          </li>
        )))}
    </ul>
  );
}
