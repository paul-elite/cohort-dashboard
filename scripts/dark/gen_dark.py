#!/usr/bin/env python3
"""Generate src/dark-auto.css: dark-mode overrides for the stylesheets that were built light-only
(2026-12-20, the user: "let the dark mode extend everywhere"). Every rule is scoped to
html[data-tone="neutral"], the site's dark switch. Light surfaces become the site's warm near-black,
dark text becomes light, faint black hairlines become faint light ones; saturated accents stay.
Re-run after editing any of the source stylesheets:  python3 scripts/dark/gen_dark.py"""
import re, colorsys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
SOURCES = ['src/workspace.css', 'src/styles.css', 'src/admin/admin.css', 'src/freeclass/freeclass.css',
           'src/subscribe/subscribe.css', 'src/input-playground.css', 'src/playground-components.css', 'src/type-anatomy.css']
SCOPE = 'html[data-tone="neutral"]'
# public pages (html.lp-doc) have their own dark mode; the app stylesheets also load there, so keep their overrides off them
APP_SCOPE = 'html[data-tone="neutral"]:not(.lp-doc)'
PUBLIC = {'src/freeclass/freeclass.css', 'src/subscribe/subscribe.css'}
PROPS = re.compile(r'^(background(-color)?|background-image|border(-(top|right|bottom|left))?(-color)?|outline(-color)?|box-shadow|color|fill|stroke|caret-color|text-decoration-color|--[\w-]+)$')
NAMED = {'white': (255, 255, 255), 'black': (0, 0, 0)}
# the dark palette (matches guide.css's dark mode)
PAGE, CARD, TEXT = (0x19, 0x18, 0x15), (0x23, 0x21, 0x1D), (0xED, 0xEA, 0xE2)
FILL_LO, FILL_HI, TEXT_LO = (0x30, 0x2e, 0x29), (0x4a, 0x47, 0x40), (0x8a, 0x86, 0x7c)
# Chebu's dark greys for the app (dashboard, admin): canvas #141414, raised #1e1e1e, fill #262626, ink #e4e4e4, mute #969696
# (2026-12-20, the user: "lets use chebus greys"). The public pages keep the warm palette above.
CHEBU = dict(PAGE=(0x14, 0x14, 0x14), CARD=(0x1e, 0x1e, 0x1e), TEXT=(0xe4, 0xe4, 0xe4), FILL_LO=(0x26, 0x26, 0x26), FILL_HI=(0x3a, 0x3a, 0x3a), TEXT_LO=(0x96, 0x96, 0x96))
WARM = dict(PAGE=PAGE, CARD=CARD, TEXT=TEXT, FILL_LO=FILL_LO, FILL_HI=FILL_HI, TEXT_LO=TEXT_LO)
PAL = dict(CHEBU)
def use(pal):
    global PAGE, CARD, TEXT, FILL_LO, FILL_HI, TEXT_LO
    PAGE, CARD, TEXT, FILL_LO, FILL_HI, TEXT_LO = (pal[k] for k in ('PAGE', 'CARD', 'TEXT', 'FILL_LO', 'FILL_HI', 'TEXT_LO'))

def parse(c):
    c = c.strip().lower()
    if c in NAMED: return NAMED[c] + (1.0,)
    m = re.fullmatch(r'#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})', c)
    if m:
        h = m.group(1)
        if len(h) == 3: h = ''.join(x * 2 for x in h)
        a = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
        return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)
    m = re.fullmatch(r'rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)', c)
    if m:
        a = m.group(4); a = (float(a[:-1]) / 100 if a and a.endswith('%') else float(a)) if a else 1.0
        return (int(m.group(1)), int(m.group(2)), int(m.group(3)), a)
    return None

def fmt(r, g, b, a=1.0):
    r, g, b = (max(0, min(255, round(x))) for x in (r, g, b))
    return f'#{r:02x}{g:02x}{b:02x}' if a >= 0.999 else f'rgba({r}, {g}, {b}, {round(a, 3)})'

def mix(c1, c2, t): return tuple(c1[i] + (c2[i] - c1[i]) * t for i in range(3))

def light(rgb):
    r, g, b = (x / 255 for x in rgb); return 0.2126 * r + 0.7152 * g + 0.0722 * b

def sat(rgb):
    h, l, s = colorsys.rgb_to_hls(*(x / 255 for x in rgb)); return s if 0.08 < l < 0.92 else 0

def convert(c, role):
    p = parse(c)
    if not p: return None
    r, g, b, a = p; rgb = (r, g, b); L = light(rgb)
    if sat(rgb) > 0.35 and 0.25 < L < 0.85: return None          # an accent: keep it
    if role == 'text':
        if L > 0.6: return None                                      # already light (text on a dark chip)
        return fmt(*mix(TEXT, TEXT_LO, min(1, max(0, L - 0.12) / 0.4)), a)   # near-black ink → exactly the light ink   # darkest text → brightest
    if role == 'shadow':
        if (r, g, b) == (0, 0, 0) or L < 0.25: return fmt(255, 255, 255, min(0.22, a * 1.5)) if a <= 0.2 else None
        if L > 0.8: return fmt(255, 255, 255, 0.12)                   # light hairline colours
        return None
    if role == 'border':
        if L > 0.75: return fmt(255, 255, 255, 0.1 + (1 - L) * 0.4)
        if (r, g, b) == (0, 0, 0) and a < 0.3: return fmt(255, 255, 255, min(0.24, a * 1.5))
        return None
    # surfaces
    if a < 0.999 and (r, g, b) == (0, 0, 0): return fmt(255, 255, 255, a)   # dark tints become light tints
    if a < 0.999 and L > 0.8: return fmt(*PAGE, a)                  # light veils (header fades) → page-coloured veils
    if L > 0.995: return fmt(*CARD)                                    # pure white: cards, pills, panels
    if role == 'page': return fmt(*PAGE)                               # the page itself stays the darkest surface
    if L > 0.75: return fmt(*mix(FILL_LO, FILL_HI, min(1, (1 - L) * 5)))  # light-grey fills (buttons, chips, hovers) sit ABOVE the cards
    if L < 0.2: return fmt(*mix(TEXT, TEXT_LO, L * 4))          # dark fills (black buttons) → light
    return None

COLOR = re.compile(r'#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|\bwhite\b|\bblack\b')

def role_of(prop, value):
    if prop in ('color', 'fill', 'stroke', 'caret-color', 'text-decoration-color'): return 'text'
    if prop == 'box-shadow': return 'shadow'
    if prop.startswith('border') or prop.startswith('outline'): return 'border'
    if prop.startswith('--'):
        n = prop.lower()
        if any(k in n for k in ('shadow',)): return 'shadow'
        if any(k in n for k in ('text', 'ink', 'body', 'muted', 'label', 'hint', 'value', 'title', 'error-ink')): return 'text'
        if any(k in n for k in ('line', 'hair', 'rule', 'border')): return 'border'
        if n in ('--ws-bg', '--page', '--bg'): return 'page'
        return 'surface'
    return 'surface'

def rewrite(prop, value):
    role = role_of(prop, value); changed = False
    def sub(m):
        nonlocal changed
        n = convert(m.group(0), role)
        if n is None: return m.group(0)
        changed = True; return n
    out = COLOR.sub(sub, value)
    return out if changed else None

def blocks(css):
    """Yield (media_or_None, selector, body) for plain rules, descending one level into @media/@supports."""
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    i, n = 0, len(css)
    def walk(text, media):
        j = 0
        while j < len(text):
            k = text.find('{', j)
            if k < 0: return
            head = text[j:k].strip()
            depth, e = 1, k + 1
            while e < len(text) and depth:
                depth += {'{': 1, '}': -1}.get(text[e], 0); e += 1
            inner = text[k + 1:e - 1]
            if head.startswith('@media') or head.startswith('@supports'):
                yield from walk(inner, head)
            elif head.startswith('@'):
                pass  # keyframes, font-face: leave alone
            elif head:
                yield (media, head, inner)
            j = e
    yield from walk(css, None)

def scope(sel, root=SCOPE):
    parts = []
    for s in sel.split(','):
        s = s.strip()
        if not s: continue
        if s.startswith(':root'): parts.append(root + s[len(':root'):])
        elif s.startswith('html'): parts.append(root + s[4:])
        else: parts.append(root + ' ' + s)
    return ', '.join(parts)

use(CHEBU)
out = ['/* GENERATED by scripts/dark/gen_dark.py — do not edit by hand; re-run the script.',
       '   Dark mode for the light-only stylesheets (dashboard, admin, free class, subscribe), scoped to html[data-tone="neutral"]. */',
       f'{APP_SCOPE} body {{ background: {fmt(*PAGE)}; color: {fmt(*TEXT)}; }}',
       '/* icon files drawn in near-black (#141B34): invert them, hue kept, so they read on dark */',
       f'{APP_SCOPE} img[src$="square-equal.svg"] {{ filter: invert(1) hue-rotate(180deg) brightness(.9); }}']
# Pass 1: which (selector, property) pairs get a dark value anywhere. Pass 2 then also carries every OTHER rule for
# those pairs (e.g. a later "border-bottom: 0"), in source order, so later light-mode overrides still win in dark
# (2026-12-20: the Recordings dividers came back in dark because only the first, coloured rule was carried).
touched = set()
for src in SOURCES:
    path = ROOT / src
    if not path.exists(): continue
    use(WARM if src in PUBLIC else CHEBU)
    for media, sel, body in blocks(path.read_text()):
        for d in body.split(';'):
            if ':' not in d: continue
            prop, val = d.split(':', 1); prop = prop.strip()
            if PROPS.match(prop) and rewrite(prop, val.strip()): touched.add((sel.strip(), prop))
count = 0
for src in SOURCES:
    path = ROOT / src
    if not path.exists(): continue
    use(WARM if src in PUBLIC else CHEBU)
    out.append(f'\n/* ---- {src} ---- */')
    for media, sel, body in blocks(path.read_text()):
        decls = []; flip_text = False
        for d in body.split(';'):
            if ':' not in d: continue
            prop, val = d.split(':', 1); prop = prop.strip()
            if not PROPS.match(prop): continue
            nv = rewrite(prop, val.strip())
            if not nv and (sel.strip(), prop) in touched: nv = val.strip()   # carry the unchanged value to keep the cascade
            if nv and prop.startswith('background'):
                c0 = COLOR.search(val); p0 = parse(c0.group(0)) if c0 else None
                if p0 and p0[3] > 0.9 and light(p0[:3]) < 0.2 and sat(p0[:3]) < 0.35: flip_text = True
            if nv: decls.append(f'{prop}: {nv.replace("!important", "").strip()} !important' if '!important' in val else f'{prop}: {nv}')
        if flip_text:   # a dark button that turned light: its light label must turn dark
            decls = [d for d in decls if not d.startswith('color:')] + [f'color: {fmt(*PAGE)}']
        if not decls: continue
        rule = f'{scope(sel, SCOPE if src in PUBLIC else APP_SCOPE)} {{ {"; ".join(decls)}; }}'
        out.append(f'{media} {{ {rule} }}' if media else rule)
        count += len(decls)
(ROOT / 'src/dark-auto.css').write_text('\n'.join(out) + '\n')
print(f'wrote src/dark-auto.css: {count} declarations')
