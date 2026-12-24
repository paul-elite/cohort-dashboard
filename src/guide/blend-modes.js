/* "Blend Modes" (2026-12-24): first made as class-notes slides (scripts/notes/blend-modes.json), then turned into an
   article in the handbooks' template the same day. Free and unlisted, like Claude Code in VS Code, so its words ship
   with the page. The figures are real: each `blend` block is drawn by the browser with CSS mix-blend-mode. */

export const GUIDE = {
  name: 'Blend Modes',
  kicker: 'What they do, which to use, and how they behave in Figma and on the web',
  title: 'A blend mode is a sum between a layer and whatever sits under it. Learn five families and you know them all.',
  lead: 'The list looks long, but it sorts into five jobs. This walks through each one with real blended examples, then covers when to reach for which, and where they go wrong.',
  by: 'Paul Elite',
};

export const CHAPTERS = [
  {
    id: 'what',
    nav: 'What a blend mode is',
    keys: [],
    title: 'A rule for mixing a layer with what is under it',
    blocks: [
      { p: 'Normally a layer just covers what is below it. Lower its opacity and some of the layer underneath shows through, but that is all it can do.' },
      { p: 'A blend mode replaces that with a sum. For every pixel, it takes the colour on top and the colour underneath and works out a new one. Two words are worth knowing: the base is everything already under the layer, and the blend layer is the one you set the mode on.' },
      { p: 'Nothing is changed for good. Switch the layer back to Normal and both layers are exactly as they were.' },
      { blend: ['normal', 'multiply', 'screen'], caption: 'The same two circles and three chips (white, mid grey, black) over the same grey ramp and colour strip. In Normal they cover the base. In Multiply everything gets darker and the white chip is gone. In Screen everything gets lighter and the black chip is gone.' },
      { pull: 'Every figure on this page is blended live by your browser. Watch which chip vanishes.' },
    ],
  },
  {
    id: 'families',
    nav: 'Five families',
    keys: [],
    title: 'A long list, five jobs',
    blocks: [
      { p: 'Figma, Photoshop and CSS group the modes the same way. Learn what each group does and one mode from each, and the rest are variations.' },
      { table: { head: ['Family', 'Modes', 'The colour that does nothing'], rows: [
        ['Darken', 'Darken, Multiply, Color burn, and Plus darker in Figma', 'White'],
        ['Lighten', 'Lighten, Screen, Color dodge, and Plus lighter in Figma', 'Black'],
        ['Contrast', 'Overlay, Soft light, Hard light', 'Mid grey'],
        ['Comparison', 'Difference, Exclusion', 'Black (white inverts)'],
        ['Colour', 'Hue, Saturation, Color, Luminosity', 'None: each takes one part of the colour'],
      ] } },
      { p: 'That last column is the useful one. Each family ignores one colour, and knowing it tells you what to paint with: white for nothing in Multiply, black for nothing in Screen, mid grey for nothing in Overlay.' },
    ],
  },
  {
    id: 'darken',
    nav: 'Darken',
    keys: [],
    title: 'Darken modes: white disappears',
    blocks: [
      { p: 'The result is never lighter than the base. Use these to add ink, shadow and depth. Anything white in the blend layer leaves the base alone, so a sketch scanned on white paper drops its paper.' },
      { blend: ['multiply', 'darken', 'color-burn'], caption: 'Multiply, Darken and Color burn. The white chip has vanished in all three.' },
      { list: [
        'Multiply multiplies the two colours. It is like printing one image over another, or stacking two slides on a light table.',
        'Darken compares the two and keeps the darker value in each channel. No mixing, just a pick.',
        'Color burn darkens the base and pushes its contrast and saturation up. Harsher than Multiply.',
      ] },
    ],
  },
  {
    id: 'lighten',
    nav: 'Lighten',
    keys: [],
    title: 'Lighten modes: black disappears',
    blocks: [
      { p: 'The mirror image of the darken family: the result is never darker than the base. Use these for light. Glows, flares, smoke, fire, anything shot on a black background.' },
      { blend: ['screen', 'lighten', 'color-dodge'], caption: 'Screen, Lighten and Color dodge. This time the black chip is the one that vanishes.' },
      { list: [
        'Screen is the opposite of Multiply. It is like two projectors pointed at the same wall: light only adds up.',
        'Lighten compares the two and keeps the lighter value in each channel.',
        'Color dodge brightens the base and blows out its highlights. Strong, glowing, easy to overdo.',
      ] },
    ],
  },
  {
    id: 'contrast',
    nav: 'Contrast',
    keys: [],
    title: 'Contrast modes: mid grey disappears',
    blocks: [
      { p: 'Each of these is Multiply and Screen in one mode: dark areas are multiplied and light areas are screened. So darks get darker, lights get lighter, and mid grey does nothing. Use them for texture, grain and lighting.' },
      { blend: ['overlay', 'soft-light', 'hard-light'], caption: 'Overlay, Soft light and Hard light. The grey chip is gone in each one.' },
      { list: [
        'Overlay lets the base decide: where the base is dark it multiplies, where it is light it screens. The base keeps its shadows and highlights.',
        'Soft light is a gentler Overlay, like shining a soft, diffused light on the base. The safest one for texture.',
        'Hard light is Overlay with the layers swapped: the top layer decides, so the top layer stays much more visible.',
      ] },
    ],
  },
  {
    id: 'comparison',
    nav: 'Comparison',
    keys: [],
    title: 'Difference and Exclusion',
    blocks: [
      { p: 'These measure the gap between the two layers. Where they match, you get black. Black on top changes nothing, and white on top inverts the base.' },
      { blend: ['difference', 'exclusion'], caption: 'Difference and Exclusion. The black chip vanishes and the white chip shows the base inverted.' },
      { list: [
        'Difference subtracts the darker colour from the lighter one. Lay two versions of a design on top of each other: anything that is not black has moved.',
        'Exclusion is the same idea with less contrast. Mid tones turn grey where Difference would go dark.',
      ] },
      { pull: 'Difference is why a cursor or a label can stay readable on any background: white text set to Difference is always the inverse of what is behind it.' },
    ],
  },
  {
    id: 'colour',
    nav: 'Colour',
    keys: [],
    title: 'Colour modes: one part from each layer',
    blocks: [
      { p: 'Think of a colour as three parts: hue (which colour), saturation (how strong) and luminosity (how light). These four modes take some parts from the top layer and the rest from the base.' },
      { blend: ['hue', 'saturation', 'color', 'luminosity'], chips: false, caption: 'Hue, Saturation, Color and Luminosity. On the grey ramp, Hue and Saturation change nothing: grey has no colour to shift.' },
      { table: { head: ['Mode', 'From the top layer', 'From the base'], rows: [
        ['Hue', 'Hue', 'Saturation and lightness'],
        ['Saturation', 'Saturation', 'Hue and lightness'],
        ['Color', 'Hue and saturation', 'Lightness'],
        ['Luminosity', 'Lightness', 'Hue and saturation'],
      ] } },
      { p: 'Color is the one for tinting a photo: the photo keeps its light and shade and takes your colour. Luminosity is its reverse. A grey layer set to Saturation turns whatever is under it black and white.' },
    ],
  },
  {
    id: 'sums',
    nav: 'The sums',
    keys: [],
    title: 'The sums are small',
    blocks: [
      { p: 'You never need to work these out by hand, but seeing them explains the behaviour. Each colour channel runs from 0 (black) to 1 (white). A is the base and B is the blend layer.' },
      { code: 'Multiply    A × B\nScreen      1 − (1 − A) × (1 − B)\nDarken      the smaller of A and B\nLighten     the larger of A and B\nDifference  the gap between A and B\n\nOverlay     if A is below 0.5:  2 × A × B\n            otherwise:  1 − 2 × (1 − A) × (1 − B)' },
      { list: [
        'Why white vanishes in Multiply: white is 1, and anything times 1 is itself. Black is 0, and anything times 0 is black.',
        'Why Screen is the mirror: it flips both layers, multiplies them, and flips the answer back. So black is the one that does nothing.',
        'Why order sometimes matters: Multiply and Screen give the same result either way up. Overlay and the colour modes do not.',
      ] },
    ],
  },
  {
    id: 'when',
    nav: 'Which one, when',
    keys: [],
    title: 'Start from the job, then pick the mode',
    blocks: [
      { p: 'Decide what you want to happen to the base first. That picks the family, and usually the mode.' },
      { table: { head: ['The job', 'Reach for', 'How'], rows: [
        ['Shadows and ink', 'Multiply', 'Shadows that take on the colour of what they fall on. A signature or sketch scanned on white paper.'],
        ['Light and glow', 'Screen, or Plus lighter in Figma', 'Glows, lens flares, sparks and smoke on black.'],
        ['Texture and grain', 'Overlay or Soft light', 'A mid-grey texture at low opacity: paper, noise, film grain.'],
        ['Tint a photo', 'Color', 'A flat fill of the brand colour on top. The photo keeps its light and shade.'],
        ['Text over a photo', 'Multiply', 'A dark gradient behind the text darkens the photo without greying it.'],
        ['Spot what changed', 'Difference', 'The new version over the old one. Also for lining two layers up exactly.'],
      ] } },
      { pull: 'A blend mode at 100% is rarely the answer. Set the mode first, then bring the layer’s opacity down until it stops looking like an effect.' },
    ],
  },
  {
    id: 'figma',
    nav: 'In Figma',
    keys: [],
    title: 'In Figma: layers, fills and Pass through',
    blocks: [
      { p: 'Figma lets you set a blend mode in two places, and groups have one mode the other tools hide from you.' },
      { list: [
        'On the layer, in the Appearance section next to opacity. It blends the whole layer, strokes and effects included, with everything under it.',
        'On one fill: open the fill and set its mode. It blends with the fills under it in the same layer first. Good for a colour over an image fill.',
        'Pass through is the default for groups. The children’s blend modes reach through the group to the layers behind it.',
      ] },
      { p: 'Set a group or frame to Normal to keep its children’s blending inside it. Leave it on Pass through when a shadow or glow inside should still blend with the page behind.' },
      { p: 'And remember that blending needs something to blend with. A blended layer exported by itself, with nothing behind it, will not match what you saw.' },
    ],
  },
  {
    id: 'web',
    nav: 'On the web',
    keys: [],
    title: 'On the web: three CSS properties',
    blocks: [
      { p: 'CSS has the same modes under the same names, written in lower case with hyphens. When you hand a design to an agent or a developer, name the mode and the layer it sits on.' },
      { code: '/* blend an element with what is behind it */\n.shadow { mix-blend-mode: multiply; }\n\n/* blend an element’s own backgrounds */\n.hero {\n  background: url(photo.jpg), #FBA523;\n  background-blend-mode: luminosity;\n}\n\n/* stop children blending past this box */\n.card { isolation: isolate; }' },
      { list: [
        'mix-blend-mode is the layer blend mode. The element blends with whatever is painted behind it.',
        'background-blend-mode is the fill blend mode. It blends an element’s background images and colour with each other.',
        'isolation: isolate is the same as setting a Figma group to Normal. Blending stops at that element.',
      ] },
    ],
  },
  {
    id: 'wrong',
    nav: 'What goes wrong',
    keys: [],
    title: 'Four ways blend modes go wrong',
    blocks: [
      { p: 'Blend modes depend on what is behind them. Change the background and the result changes with it. That is where all four of these come from.' },
      { list: [
        'Text you can’t read. Blended text changes colour with its background. Check the contrast on the lightest and the darkest thing it can sit on.',
        'Dark mode. Multiply is invisible on black and Screen is invisible on white. A blended layer usually needs a second version for the other theme.',
        'Exports that look different. Export a blended layer by itself and its base is gone. Export the frame that holds both, or flatten the result first.',
        'Slow pages. The browser has to redo the sum whenever either layer changes. Large blended layers that animate, or scroll over video, get expensive.',
      ] },
      { pull: 'If a plain colour at lower opacity gives you the same picture, use that. Keep blend modes for results that opacity cannot give you.' },
    ],
  },
  {
    id: 'remember',
    nav: 'To remember',
    keys: [],
    title: 'Five things to remember',
    blocks: [
      { list: [
        'A blend mode is a sum between a layer and what is under it. It changes with the background.',
        'Darken modes ignore white. Lighten modes ignore black. Contrast modes ignore mid grey.',
        'Multiply for shadow and ink, Screen for light, Overlay or Soft light for texture, Color for tinting.',
        'Set the mode, then lower the opacity until it stops looking like an effect.',
        'Check every blended layer on its lightest and darkest background, and in dark mode.',
      ] },
    ],
  },
];
