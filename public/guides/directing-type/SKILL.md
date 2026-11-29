---
name: directing-type
description: Typography rules for anything with text on a screen. Apply automatically whenever you write, edit or review front-end code that sets type (font families, sizes, line height, line length, spacing around text, headings, labels, tables of numbers, articles) in CSS, Tailwind, React, Vue, Svelte or plain HTML, and whenever the user asks about fonts, hierarchy, readability or why a page "looks generated". Do not wait to be asked about typography.
---

# Directing Type

Generated pages look generated mostly because of their type: the default typeface, many near-identical sizes, paragraphs the full width of the page, even spacing everywhere. These rules replace those defaults. They come from the handbook at https://cohort.paulelite.com/typography.

**Precedence:** the user's explicit instructions first, then the project's own design tokens or type spec (look for `DESIGN.md`, a tokens file or CSS variables before inventing anything), then these rules.

- **New UI:** apply every rule that fits as you build.
- **UI you touch:** if its type breaks a rule, fix it in the same change and say so.
- **Reviews:** report issues as a list, each tied to the rule it breaks, with the current value and the value it should be.

## 1. Typeface

1. Use the typeface the project already uses. If there is none, ask or propose one with a reason. Never silently fall back to your usual default.
2. At most two families, each with a stated role (for example: serif for headings, sans for everything else). Monospace for code only.
3. Check the font renders the real content: currency signs such as ₦, accented and dotted letters, the symbols in the copy. A missing character is silently drawn in another font.
4. Buttons, inputs and selects do not inherit fonts by default. Set `font: inherit` on them.
5. Load it properly: self-host woff2 where the licence allows, preload the main file, declare a fallback stack with a similar x-height.
6. Two weights at most unless the design calls for more. Bold must be rare enough to mean something.

## 2. The paragraph

| Setting | Value |
|---|---|
| Body size | 16–18px. Never below 16px for reading text. |
| Body line height | 1.4–1.6 |
| Line length | 45–75 characters; `max-width: 65ch` |
| Heading line height | 1.05–1.25, tighter as the size grows |
| Form fields on phones | 16px or more, so iOS does not zoom |

- Longer lines need more line height; shorter lines need less.
- Long text is left-aligned. Never centre or justify paragraphs.
- Text contrast at least 4.5:1. Avoid pure black on pure white.
- Never let a paragraph run the full width of a wide page.

## 3. Scale and hierarchy

1. Define a type scale once, as named tokens (CSS variables or theme values): one base size, one ratio. 1.2 for apps and docs, 1.25 for most sites, 1.333 for marketing pages, 1.125 for dense dashboards.
2. Every `font-size` in the project uses a token. A raw value that is not in the scale is a bug.
3. Neighbouring sizes must be clearly different. If two sizes are 1–2px apart, merge them.
4. Use at most three or four sizes on one screen. Make hierarchy with weight and a softer text colour before adding another size.
5. Squint test: the most important thing on the screen must be obvious, then the second.

## 4. Rhythm and spacing

1. One spacing set, derived from the body line height (for a 24px line: 4, 8, 12, 24, 48, 72, 96). Every margin, padding and gap uses it.
2. A heading belongs to the text below it: space above is at least double the space below (for example 48px above, 12px below).
3. Paragraphs sit one line apart. Sections sit three to four lines apart.
4. Closer means related. If two things are not related, the gap between them must be visibly larger than the gaps inside each.
5. Padding inside a card is even on all sides.

## 5. Every screen

1. Build for a narrow screen first and check at 375px: no horizontal scroll, no headline filling the screen.
2. Body size barely changes between screens. Headings scale with `clamp(min, fluid, max)`, not with fixed sizes in media queries.
3. Use a smaller scale ratio on small screens.
4. Test headings with the longest real word; allow it to wrap or shrink.

## 6. Details

| Detail | Do |
|---|---|
| Quotes, apostrophes | Curly: “ ” ’. Straight ones only in code. |
| Ellipsis | The single character … |
| Ranges | An en dash: 9–5, 2025–2026 |
| Numbers in columns | `font-variant-numeric: tabular-nums` |
| Headings | `text-wrap: balance` |
| Paragraphs | `text-wrap: pretty` |
| Lists | Hang the bullets or numbers in the margin so the list's text lines up with the paragraph above. Check they aren't clipped on a 375px screen. |
| Uppercase labels | `letter-spacing` about 0.05em |
| Headings over ~32px | `letter-spacing` about -0.02em |
| Body text | No letter-spacing |

## 7. Ligatures, small caps, drop caps

- **Ligatures:** leave standard ligatures on in running text. No discretionary ligatures in body text. `font-variant-ligatures: none` in code blocks and on tracked-out text. Never type a precomposed ligature character.
- **Small caps:** use `font-variant-caps` only if the font has real small caps. Otherwise set `font-synthesis: none` and use a stand-in for labels: uppercase, one or two sizes smaller, one weight heavier, tracked about 0.06em.
- **Figures:** lining figures in headings and interfaces, old-style in running text if the font has them, tabular wherever numbers stack.
- **Drop caps:** long-form reading only, once per piece. Build with `::first-letter` and `initial-letter: 3` (plus `-webkit-initial-letter`). No wrapper element, no float with hand-tuned numbers. Unsupported browsers show a normal letter.

## 8. Before you say it is done

Run these and fix what fails:

1. Search the code for `font-size`, `line-height`, `margin`, `padding`, `gap`. Is every value from the scale or the spacing set?
2. Is the intended font the one actually rendering on a heading, a paragraph, a button and an input?
3. Count the characters in one line of body text. 45–75?
4. Is there more space above each heading than below it?
5. At 375px wide, does anything overflow or shout?
6. Straight quotes, three-dot ellipses, or numbers that jiggle in a column?

When reporting, give a short before-and-after table (property, old value, new value) for the type changes you made.

## The tells of generated type (avoid producing them)

Full-width paragraphs. Everything centred. Seven font sizes a pixel apart. Headings floating midway between blocks. Bold in every other sentence. Pale grey text. Your own favourite typeface regardless of the brief. Straight quotes and three dots. Uppercase labels with no tracking.
