import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/* Two-finger click (right-click) menus (the user, 2026-12-13: "lets account for two finger click for all/most
   scenarios"). Anything can call openMenu(event, items) from its onContextMenu; one host draws the menu where the
   pointer is (or under the focused element when the menu key or Shift+F10 opened it), kept inside the window.
   Items: { label, onSelect, danger?, hidden? } or '-' for a divider. Arrow keys move, Enter picks, Esc closes;
   a click elsewhere, scrolling, resizing or leaving the window closes it too. */

let push = null;
export function openMenu(e, items) {
  const list = (items || []).filter((it) => it && (it === '-' || !it.hidden));
  // drop dividers at the ends and doubled ones
  const clean = list.filter((it, i) => it !== '-' || (i > 0 && i < list.length - 1 && list[i + 1] !== '-'));
  if (!clean.some((it) => it !== '-') || !push) return;
  e.preventDefault();
  e.stopPropagation();
  let x = e.clientX, y = e.clientY;
  if (!x && !y && e.currentTarget?.getBoundingClientRect) {
    const r = e.currentTarget.getBoundingClientRect();
    x = r.left + 12; y = r.bottom - 4;
  }
  push({ x, y, items: clean, from: document.activeElement });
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
    const x = Math.min(menu.x, window.innerWidth - r.width - pad);
    const y = menu.y + r.height > window.innerHeight - pad ? Math.max(pad, menu.y - r.height) : menu.y;
    setPos({ x: Math.max(pad, x), y });
  }, [menu]);
  // focus the first item once it's visible (a hidden element can't take focus)
  useEffect(() => { if (menu && pos) ref.current?.querySelector('[role="menuitem"]')?.focus({ preventScroll: true }); }, [menu, pos]);

  useEffect(() => {
    if (!menu) return;
    const outside = (e) => { if (!ref.current?.contains(e.target)) close(false); };
    const away = () => close(false);
    document.addEventListener('pointerdown', outside, true);
    window.addEventListener('scroll', away, true);
    window.addEventListener('resize', away);
    window.addEventListener('blur', away);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      window.removeEventListener('scroll', away, true);
      window.removeEventListener('resize', away);
      window.removeEventListener('blur', away);
    };
  }, [menu]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!menu) return null;
  const onKey = (e) => {
    const items = [...ref.current.querySelectorAll('[role="menuitem"]')];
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
      style={{ left: (pos || menu).x, top: (pos || menu).y, visibility: pos ? 'visible' : 'hidden' }}>
      {menu.items.map((it, i) => (it === '-'
        ? <li key={'d' + i} role="separator" className="ctx-sep" />
        : (
          <li key={it.label} role="none">
            <button type="button" role="menuitem" className={it.danger ? 'danger' : undefined}
              onClick={() => { close(false); it.onSelect(); }}>{it.label}</button>
          </li>
        )))}
    </ul>
  );
}
