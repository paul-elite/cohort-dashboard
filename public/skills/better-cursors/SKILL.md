---
name: better-cursors
description: Rules for cursors in interfaces and in scripted demos. Use when choosing CSS cursor values for elements, building custom cursors, or animating a cursor in a product demo, walkthrough, video or scripted demo (paths, easing, orientation, timing, clicks, rest, state changes). From the free Better Cursors handbook by Paul Elite (cohort.paulelite.com/cursors).
---

# Better Cursors

The cursor is the user's hand inside the product. It has two jobs:

1. **In an interface**, it tells people what a click will do *before* they click.
2. **In a demo** (product video, walkthrough, scripted walkthrough of a product), it must move like a real hand, or the product looks fake even when it is real.

Apply the part that matches the task. Full handbook with live examples: https://cohort.paulelite.com/cursors

## Part 1: Scripted cursors in demos

### Movement
- **Curve every move.** Real hands pivot at the wrist, so paths dip into a shallow arc. Bend each move by about 10% of the distance travelled (a quadratic curve with its control point offset from the midpoint). Only very short hops may be straight.
- **Ease along the path, not per axis.** Shape *progress along the curve* with an ease-in-out, so speed rises from zero to a peak mid-move and falls back to zero on arrival. Never ease x and y separately (it warps the curve). A sine ease gives a smooth bell-shaped speed; cubic is fine too.
- **Upright by default.** A real cursor never turns, so keep it at its usual angle the whole way. Never spin it to face its path (orient-along-path makes it read as a paper plane, not a cursor).
- **Optional lean.** If asked for a sense of heading, tilt up to 8° into the direction of travel, pivoting on the tip, scaled by current speed: no speed, no lean. Upright when still, landing or pressing. If anyone notices the rotation, it is too much.
- **Time by distance.** ~300 ms for a short hop, 700–900 ms across the screen. Longer moves take longer but not proportionally. Never longer than ~1 s for one move.

### Clicks
- **Arrive, settle, press.** Stop on the target for 150–300 ms before clicking, so the viewer sees what is about to be pressed.
- **Press the middle** of the button, icon or card (a little above centre is fine). Never the top edge or a corner, even if the cursor covers part of the label.
- **Make the press visible.** Shrink the cursor to 90% over ~80 ms (ease-out), pivoting on the hotspot, then let go softly over ~260 ms (cubic-bezier(.22, 1, .36, 1)). Press the button down on the very same frame. For important clicks, a small ring spreading from the tip.

### Between moves
- **Rest out of the way.** Park the cursor off to the side while the viewer reads or text animates. Never on top of the text or the thing to look at.
- **Still means still.** No idle jitter, breathing or drifting.
- **At most one small correction** (a few px overshoot and back) in a sequence, on a long move to a small target.
- **Follow the eye.** Move in the order the viewer should look. If the UI updates elsewhere, pause so the eye can travel there.

### Product videos
1. Choose the cursor first: the familiar OS arrow and hand as vectors, one style for the whole video, with a soft shadow. Size: about 1.5× life so it reads on phones; the text beam about 1.15× (it marks a line of text). The cursor is part of the stage: it scales with the UI when the demo resizes or the camera zooms, never a fixed pixel size. Every scale (press, shape change) pivots on the hotspot.
2. Fix the movement (above).
3. Make the click a moment (above).
4. Finishing layer, last: motion blur on fast travel only, never while slowing or still; the shadow stays put while pressing; the cursor is never the brightest thing on screen.
5. Optional, depth on the click: as it presses, tip the cursor back in perspective around its hotspot (about `perspective(160px) rotateX(24deg) scale(.92)`), with its shadow tightening, for exactly as long as the press. Only on clicks that matter; if it reads as a flip, it is too much.
6. Let the scene answer: hovers light up as the cursor passes, the arrow becomes a hand over links and a text beam over fields, dragged items move 1:1, menus open from the button pressed. Same frame as the cursor.

### One interaction, eight beats
Storyboard every scripted interaction before animating it. Four beats bring the cursor in, four take it back out:
1. **Intent**: the arrow heads for the target on a dipping, ease-in-out curve. Nothing reacts yet.
2. **Contact**: it becomes the text beam (or hand) exactly at the edge, at full size. The element lifts with the page's own elevation (a hairline plus a short soft drop, never deeper than the page around it).
3. **Interest**: the press. A text beam shrinks to engage (about 80%) and stays that size from then on. Colour changes blend over ~500 ms (ease-in-out), never snap. Zooms stay at 1–2% with a small spring.
4. **Action**: focus lands, the caret appears, the cursor hides while typing.
5. **Input**: type like a person: uneven 60–200 ms gaps, a pause after each word, a hesitation before a hard word, a rush on a familiar one. Controls that depend on the text (a clear button) arrive with the first letter.
6. **Reach**: when the cursor moves again, it reappears where the work is: just past the caret, never covering it, not where it was parked before typing.
7. **Clear**: over a button it becomes the hand; settle 200 ms, press the middle to 90% in 80 ms with the button going down on the same frame, release over ~260 ms; act on the release. The cursor's shadow tightens while pressing.
8. **Return**: undo the work and send the cursor back along a dip to exactly where it started, so the last frame matches the first and loops never cut.

### Swapping the drawn cursor
- Start the change arrow → hand (or any state) on the exact frame the tip crosses the target's edge, the same frame the target starts to react.
- The new shape grows in from the hotspot (scale 0.5 → 1, ~200 ms ease, fading in); the old one leaves in ~100 ms. No slow fades: they read as lag.
- Hide the cursor while text is being typed, as operating systems do.

## Part 2: Cursor states in interfaces

A cursor change is a promise made before the click. Use standard CSS values so people get their own system cursors: you name the state, the operating system draws it (macOS, Windows and Linux each have their own drawing of the same idea, e.g. `wait` is a spinning wheel on macOS and a ring on Windows).

| State | CSS | Use it when |
|---|---|---|
| Default arrow | `default` | Nothing interactive. In app-like tools many keep the arrow on buttons too, as desktop apps do. |
| Pointer (hand) | `pointer` | Links, always. Buttons, cards, tabs on websites. Pick one rule for buttons and keep it product-wide. |
| Text beam | `text` | Inputs, text areas, copyable text. Never on a button label. |
| Grab / grabbing | `grab` / `grabbing` | Draggable cards, slider tracks, pannable canvases. Grabbing on press, grab on release. |
| Move | `move` | Freely repositioned objects (canvas items, windows). |
| Resize | `ew-resize`, `ns-resize`, `nesw-resize`, `nwse-resize`, `col-resize`, `row-resize`, and one-way `n-`, `e-`, `s-`, `w-resize` | Splitters, table columns, edges and corners of a selected box. Match the real direction. |
| Crosshair | `crosshair` | Drawing, colour picking, screenshot or crop selection. |
| Progress | `progress` | Background loading while the screen stays usable. Prefer to `wait`. |
| Wait | `wait` | Almost never on the web; show a real loading state instead. |
| Not allowed | `not-allowed` | Disabled controls, refused drop targets. Pair with a visible reason ("Add a name first"). |
| Zoom | `zoom-in` / `zoom-out` | Images that open larger, canvases in zoom mode. |
| Cell | `cell` | Spreadsheet and data-grid cells that a click selects. |
| Vertical text | `vertical-text` | Text set vertically. |
| Copy / alias | `copy`, `alias` | While dragging: dropping makes a copy, or a shortcut to the original. |
| Help / context menu | `help`, `context-menu` | More information here; a click opens a menu of options. |

### When to change
- **Exactly at the edge of what responds**: on entering the area that reacts, back on leaving. No hand over dead padding; no arrow over half of a clickable card.
- **Before the action**, never only after it starts.
- **During the action when it changes**: grab → grabbing on press; a resize arrow stays while dragging even if the pointer slips off the edge.
- **Never for decoration**, and never fake a state (hand on disabled, text beam on a button).
- **Not the only signal**: touch has no hover and keyboard users need visible focus, so a cursor change is a hint, never the only one.

### How the change looks
The cursor snaps; the component eases. `cursor` is a discrete CSS property: it cannot be animated, and `transition-behavior: allow-discrete` only delays the flip. Never put `cursor` in a transition. Animate the element's response instead:

```css
.link {
  cursor: pointer;               /* swaps instantly */
  transition: color 150ms ease;  /* the link answers, softly */
}
```

### Carets: bar, underscore or block
- **Fields get the bar.** The vertical bar sits between letters, where typing goes in proportional text; every OS and browser draws it, so it reads as "type here".
- **Underscore and block mean terminal or overwrite.** They come from character-cell text screens that could not draw between cells; a block traditionally marks overwrite mode (Insert key, Vim normal mode). Use them only for command lines, code or a deliberately retro look.
- **Colour freely, shape carefully.** `caret-color` works everywhere. `caret-shape: auto | bar | block | underscore` (CSS UI 4 draft) is only in newer Chromium; elsewhere it falls back to the bar, so treat it as progressive enhancement.
- **Never hide or fake the caret.** Low-vision users rely on the system's text cursor thickness and indicator settings, and magnifiers follow the real caret.
- **In demos, draw the product's caret:** the bar in the field's accent colour, solid while typing, blinking only when typing stops.

### Custom cursors
- Always set the hotspot and a standard fallback: `cursor: url(brush.svg) 4 28, crosshair;`
- No lagging followers that replace the real cursor; keep the real one visible and on time.
- 16–32 px; off on touch devices; calm under `prefers-reduced-motion`.

## Checklist before you finish
- [ ] Every interactive element has the right `cursor`, set on its exact hit area.
- [ ] Disabled controls use `not-allowed` with a visible reason.
- [ ] Demo moves are curved, eased along the path, timed by distance, and upright (an optional lean stays ≤ 8° and follows speed).
- [ ] Every click settles, presses the middle, and the UI reacts on the same frame.
- [ ] No `cursor` in any transition; the component's own response is what eases.
- [ ] The cursor rests out of the way and never jitters.
- [ ] Scripted interactions are storyboarded in eight beats; typing has a human rhythm; the cursor returns past the caret; loops end exactly where they began.
- [ ] Reduced motion: no lean, blur or scaling; at most a short fade.
