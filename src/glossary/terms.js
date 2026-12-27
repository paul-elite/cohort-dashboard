/* The Design Tales glossary (2026-12-27, the user: "implement a glossary / add anti aliasing, homogeneous grey").
   One entry per word. Add a word anywhere in this list: the page sorts them A to Z and builds the letter row itself.
     term   the word as it's written
     slug   its address: /glossary#slug (lower case, hyphens; don't change one once it's shared)
     also   other names people use for it (searched too)
     def    paragraphs, plain words first; say what it is before why it matters
     see    slugs of related words on this page */
export const TERMS = [
  {
    term: 'Anti-aliasing',
    slug: 'anti-aliasing',
    also: ['Antialiasing', 'Edge smoothing'],
    def: [
      'A screen is a grid of square pixels, so a curve or a diagonal can only ever be drawn as a staircase. Anti-aliasing softens the stairs. The pixels along the edge are filled with in-between shades, part the colour of the shape and part the colour behind it, so from a normal distance the edge reads as smooth.',
      'Turn it off and text, icons and round corners look jagged. That jaggedness is the aliasing. It is also why a crisp one-pixel line goes soft when it sits half a pixel off the grid: the edge pixels are being blended.',
    ],
  },
  {
    term: 'Homogeneous grey',
    slug: 'homogeneous-grey',
    also: ['Even grey', 'Typographic colour', 'Colour of the text'],
    def: [
      'Squint at a paragraph of well-set text and the letters blur into one even tone of grey. That evenness is the goal. No dark clumps where letters crowd, and no pale rivers of space running down through the lines.',
      'Typographers call this tone the colour of the text. The typeface, its size and weight, the line height, and the space between letters and words all change it. If one patch looks darker or lighter than the rest, something in the setting is off.',
    ],
  },
];
