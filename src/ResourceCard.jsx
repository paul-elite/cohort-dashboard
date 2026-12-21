/* Resource cards (2026-12-20, the user: "lets have our resource in design tales dashboard like this" — the Azusa
   invitation card at attendazusa.site — "each one and every one should be templatized with the differences in their
   cover controlled").

   One template for every resource: an A-series card with a notched frame, filled corners, a kicker line, the title,
   a ruled ornament and a Design Tales foot. What differs between covers lives in the data (resources.cover_* in D1,
   edited in /admin): background, text colour, accent (frame, corners, rule, pattern), pattern and kicker. Anything left
   empty falls back to the resource type's default below.

   Like the invitation, the card tilts under the pointer with a sheen, and flips to a back that says what it is. */

// Defaults by type, in the Design Tales colour order (yellow, pink, orange, green, then blue).
const BY_TYPE = {
  notes: { bg: '#17181c', ink: '#f4ead6', accent: '#FBA523', pattern: 'maze' },
  handbook: { bg: '#FBA523', ink: '#1c1a16', accent: '#1c1a16', pattern: 'lines' },
  guide: { bg: '#FF4D8C', ink: '#1c1a16', accent: '#ffffff', pattern: 'dots' },
  recording: { bg: '#FE5722', ink: '#1c1a16', accent: '#1c1a16', pattern: 'rings' },
  other: { bg: '#00AC3A', ink: '#0f1a12', accent: '#0f1a12', pattern: 'grid' },
};
export const PATTERNS = ['maze', 'lines', 'grid', 'dots', 'rings', 'plain'];

const typeOf = (f) => {
  const k = String(f.kind || '').toLowerCase();
  if (/class notes/.test(k)) return 'notes';
  if (/handbook/.test(k)) return 'handbook';
  if (/guide/.test(k)) return 'guide';
  if (f.icon === 'recording' || /video|recording/.test(k)) return 'recording';
  return 'other';
};

/** The cover settings a resource is drawn with: its own, else its type's. */
export function coverOf(f) {
  const base = BY_TYPE[typeOf(f)];
  const c = f.cover || {};
  const pick = (v, d) => (v && String(v).trim() ? String(v).trim() : d);
  return {
    bg: pick(c.bg, base.bg),
    ink: pick(c.ink, base.ink),
    accent: pick(c.accent, base.accent),
    pattern: PATTERNS.includes(c.pattern) ? c.pattern : base.pattern,
    kicker: pick(c.kicker, f.kind || 'Resource'),
  };
}

const vars = (c) => ({ '--rc-bg': c.bg, '--rc-ink': c.ink, '--rc-accent': c.accent });
const monthYear = (iso) => {
  const d = iso ? new Date(iso) : null;
  return d && !isNaN(d) ? d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '';
};

/* The frame: an inset outline with V notches at the middle of each edge (as on the invitation), a dashed inner line
   and four filled corners. Drawn in a 100 × 141.4 box stretched to the card; strokes stay hairline-thin. */
function Frame() {
  const W = 100, H = 141.4;
  const notched = (i, n) => {
    const x0 = i, y0 = i, x1 = W - i, y1 = H - i, mx = W / 2, my = H / 2;
    return `M${x0} ${y0} H${mx - n} L${mx} ${y0 + n} L${mx + n} ${y0} H${x1} V${my - n} L${x1 - n} ${my} L${x1} ${my + n} V${y1} H${mx + n} L${mx} ${y1 - n} L${mx - n} ${y1} H${x0} V${my + n} L${x0 + n} ${my} L${x0} ${my - n} Z`;
  };
  const c = 9; // corner size
  return (
    <svg className="rc-frame" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <path d={notched(6, 4)} />
      <path className="rc-frame-dash" d={notched(8.4, 4)} />
      <path className="rc-corner" d={`M6 6 h${c} L6 ${6 + c} Z`} />
      <path className="rc-corner" d={`M${W - 6} 6 h-${c} L${W - 6} ${6 + c} Z`} />
      <path className="rc-corner" d={`M6 ${H - 6} h${c} L6 ${H - 6 - c} Z`} />
      <path className="rc-corner" d={`M${W - 6} ${H - 6} h-${c} L${W - 6} ${H - 6 - c} Z`} />
    </svg>
  );
}

function Rule() {
  return <span className="rc-rule" aria-hidden="true"><i /><b /><i /></span>;
}

/** The front cover on its own: for the details panel, list rows and anywhere a still cover is wanted. */
export function ResourceCover({ item, className = '' }) {
  const c = coverOf(item);
  return (
    <span className={'rc rc-still ' + className} style={vars(c)}>
      <span className="rc-face rc-front" data-pattern={c.pattern}><CoverFace item={item} c={c} /></span>
    </span>
  );
}

function CoverFace({ item, c }) {
  return (
    <>
      <Frame />
      <span className="rc-kicker">{c.kicker}</span>
      <span className="rc-title">{item.name}</span>
      <Rule />
      <span className="rc-foot"><span>Design Tales</span><span>{monthYear(item.added)}</span></span>
    </>
  );
}

/** The interactive card: tilt + sheen under the pointer, flips to its back when `flipped`. */
export default function ResourceCard({ item, flipped, blurb, onOpen, onDetails }) {
  const c = coverOf(item);
  return (
    <span className={'rc' + (flipped ? ' flipped' : '')} style={vars(c)}>
      <span className="rc-tilt">
        <span className="rc-flip">
          <span className="rc-face rc-front" data-pattern={c.pattern}>
            <CoverFace item={item} c={c} />
            <span className="rc-sheen" aria-hidden="true" />
          </span>
          <span className="rc-face rc-back" data-pattern={c.pattern} aria-hidden={!flipped}>
            <Frame />
            <span className="rc-kicker">{c.kicker}</span>
            <span className="rc-back-title">{item.name}</span>
            <Rule />
            {blurb && <span className="rc-blurb">{blurb}</span>}
            <span className="rc-actions">
              {item.href && item.href !== '#' && (
                <a className="rc-btn primary" href={item.href} target="_blank" rel="noreferrer" tabIndex={flipped ? 0 : -1}
                  onClick={(e) => { e.stopPropagation(); onOpen?.(); }}>Open</a>
              )}
              <button type="button" className="rc-btn" tabIndex={flipped ? 0 : -1}
                onClick={(e) => { e.stopPropagation(); onDetails?.(); }}>Details</button>
            </span>
            <span className="rc-sheen" aria-hidden="true" />
          </span>
        </span>
      </span>
    </span>
  );
}

/** Pointer tilt, set on the tile (the tile itself never moves; only the card inside it does). */
export function tiltHandlers() {
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return {};
  const set = (el, x, y) => {
    el.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(50 + x * 60).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(50 + y * 60).toFixed(1)}%`);
    el.style.setProperty('--glare', x || y ? '1' : '0');
  };
  return {
    onPointerMove: (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = e.currentTarget.getBoundingClientRect();
      set(e.currentTarget, (e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
    },
    onPointerLeave: (e) => set(e.currentTarget, 0, 0),
  };
}
