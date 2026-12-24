/* "Blend Modes" (2026-12-24): first made as class-notes slides (scripts/notes/blend-modes.json), then turned into an
   article in the handbooks' template the same day. Free and unlisted, like Claude Code in VS Code, so its words ship
   with the page. The figures are real: each `blend` and `modes` block is drawn by the browser with CSS mix-blend-mode,
   and each `sum` block works its numbers out from the two colours it is given. Reshaped the same day after
   makingsoftware.com/chapters/blending-modes: the grouped list first, a short history, the sums per channel. */

export const GUIDE = {
  name: 'Blend Modes',
  kicker: 'What every blend mode is doing to your layers, with the sums',
  title: 'Be honest: you pick a blend mode by clicking down the list until one looks right. Everybody does. Here is what the list is doing.',
  lead: 'It is less than you think. Every mode is one small sum between two colours, the modes come in five groups, and each group has one colour it ignores. Learn that and you can pick on purpose.',
  by: 'Paul Elite',
  count: true,
};

// the two colours every worked sum on the page uses
const BASE = '#2E86DE', BLEND = '#FBA523';

export const CHAPTERS = [
  {
    id: 'what',
    nav: 'What a blend mode is',
    keys: [],
    title: 'Two colours in, one colour out',
    blocks: [
      { p: 'Normally a layer just covers what is below it. Lower its opacity and some of the layer underneath shows through, and that is all it can do.' },
      { p: 'A blend mode swaps that for a sum. For every pixel it takes two colours and works out a third. The colour already there is the base. The colour on the layer you set the mode on is the blend. That is the whole vocabulary.' },
      { modes: [
        { rows: ['normal'] },
        { name: 'Darken', does: 'The result is never lighter', rows: ['darken', 'multiply', 'color-burn'] },
        { name: 'Lighten', does: 'The result is never darker', rows: ['lighten', 'screen', 'color-dodge'] },
        { name: 'Contrast', does: 'Darks get darker, lights get lighter', rows: ['overlay', 'soft-light', 'hard-light'] },
        { name: 'Comparison', does: 'Shows the gap between the two', rows: ['difference', 'exclusion'] },
        { name: 'Colour', does: 'Takes one part of the colour', rows: ['hue', 'saturation', 'color', 'luminosity'] },
      ], caption: 'The list as Figma and CSS order it, with each mode blending the same blue disc over the same orange one. Figma adds Plus darker to the second group and Plus lighter to the third.' },
      { p: 'Look at where the dividers fall. The list is not sixteen unrelated effects. It is five groups, and inside a group the modes do the same job with a heavier or lighter hand.' },
      { p: 'Nothing is changed for good, either. Switch the layer back to Normal and both layers are exactly as they were.' },
    ],
  },
  {
    id: 'history',
    nav: 'Where they came from',
    keys: [],
    title: 'A darkroom, a paper and a layers panel',
    blocks: [
      { p: 'Why are two of them called dodge and burn? Because the names are older than the software. In a darkroom, dodging holds light back from part of a print so it comes out lighter, and burning gives part of it more light so it comes out darker. The first blend modes copied what photographers were already doing by hand.' },
      { p: 'The maths has a date too. In 1984 Thomas Porter and Tom Duff, then at Lucasfilm, published Compositing Digital Images. It set out twelve ways of putting one picture over another, pixel by pixel. They are not the modes in your menu, but the idea underneath is the same one: where two images overlap, a rule decides what you see. The next chapter goes through it.' },
      { p: 'Then in 1994 Photoshop 3.0 shipped with layers. Before that, putting one image on another was permanent. With layers you could stack, change your mind and change the rule. The modes in that panel became the list every design tool has copied since, which is why Figma, Photoshop and CSS agree on the names.' },
      { pull: 'So the groups are not arbitrary. Darken modes behave like more ink or more exposure. Lighten modes behave like more light.' },
    ],
  },
  {
    id: 'alpha',
    nav: 'The fourth channel',
    keys: [],
    title: 'Before blending there was covering',
    blocks: [
      { p: 'That 1984 paper is seven pages long and worth knowing, because it answers a question that comes before any blend mode: when two pictures overlap, which one do you see?' },
      { p: 'Its first move was to argue that red, green and blue are not enough. Every pixel needs a fourth number saying how much of the pixel the picture covers: 0 for none, 1 for all of it, anything between for a soft edge or a see-through layer. They called it the alpha channel, and credited Ed Catmull and Alvy Ray Smith with having built it into the hardware first. You know it as opacity.' },
      { p: 'Then they counted. Two pictures, A and B, split a pixel into four areas: neither, only A, only B, and both. Where only A exists you can keep it or drop it. Same for B. Where both exist you can keep A, keep B, or keep nothing. Three choices times two times two is twelve, and those are the twelve operations.' },
      { duff: ['clear', 'A', 'B', 'A over B', 'B over A', 'A in B', 'B in A', 'A out B', 'B out A', 'A atop B', 'B atop A', 'A xor B'], caption: 'The twelve, drawn by your browser with A as the orange disc and B as the blue one. A over B is the one you use all day: it is what Normal does.' },
      { p: 'Over is the workhorse, and its sum is the one behind every opacity slider. The top layer keeps its share and the layer below gets whatever is left:' },
      { code: 'result = top × alpha + bottom × (1 − alpha)\n\n# orange at 50% over blue, red channel\n0.98 × 0.5 + 0.18 × 0.5 = 0.58' },
      { p: 'The paper adds a thirteenth, plus, where both pictures survive the overlap and their values are simply added. It was there for cross-fades and for things that give off light. It is still in your menu: Figma calls it Plus lighter.' },
      { h: 'Where you still meet them' },
      { list: [
        'A mask in Figma is in: you see the layer only where the mask covers.',
        'Subtract and Exclude on shapes are out and xor.',
        'CSS keeps the names. Canvas has source-over, source-in, source-out, source-atop and xor, and mask-composite has add, subtract, intersect and exclude.',
        'A soft edge on a PNG placed over any background is over, run once per pixel with that pixel’s alpha.',
      ] },
      { pull: 'So there are two questions, not one. Compositing decides which layer you see. A blend mode decides what colour you get where you see both. Every mode in the list does its sum first and is then placed over the base like any other layer.' },
    ],
  },
  {
    id: 'channels',
    nav: 'One channel at a time',
    keys: [],
    title: 'The sum runs on red, green and blue separately',
    blocks: [
      { p: 'A colour on screen is three numbers: how much red, how much green, how much blue. Write each one from 0 (none) to 1 (full) and the sums get easy. Black is 0, 0, 0. White is 1, 1, 1.' },
      { p: 'Most modes never look at the colour as a whole. They take the red of the base and the red of the blend and work out a new red. Then the same for green. Then blue. Three small sums, one new colour.' },
      { sum: 'multiply', base: BASE, over: BLEND, caption: 'Multiply, worked out. Each channel of the base is multiplied by the same channel of the blend. Every number is 1 or less, so the answer can only get smaller, which means darker.' },
      { p: 'That is the whole trick, and it explains the behaviour you already know. Multiply by white and you multiply by 1: nothing changes. Multiply by black and you multiply by 0: you get black. No memorising needed.' },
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
      { sum: 'darken', base: BASE, over: BLEND, caption: 'Darken does no arithmetic at all. For each channel it keeps whichever number is smaller, so the result can mix the red of one layer with the blue of the other.' },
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
      { sum: 'screen', base: BASE, over: BLEND, caption: 'Screen is Multiply turned inside out: flip both numbers, multiply them, flip the answer back. Black is 0, flips to 1, and multiplying by 1 changes nothing. So black is the colour Screen ignores.' },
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
      { sum: 'overlay', base: BASE, over: BLEND, caption: 'Overlay asks one question per channel: is the base below half? If so it multiplies, otherwise it screens. Here red is below half, so it gets darker, while green and blue are above half, so they get lighter. Same layer, both directions.' },
      { list: [
        'Overlay lets the base decide: where the base is dark it multiplies, where it is light it screens. The base keeps its shadows and highlights.',
        'Soft light is a gentler Overlay, like shining a soft, diffused light on the base. The safest one for texture.',
        'Hard light is Overlay with the layers swapped: the top layer decides, so the top layer stays much more visible.',
      ] },
      { p: 'This is also where order starts to matter. Multiply and Screen give the same answer whichever layer is on top. Overlay does not, because only one of the two layers gets to decide which sum runs.' },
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
      { sum: 'difference', base: BASE, over: BLEND, caption: 'Difference subtracts the smaller number from the larger one. Two identical colours give 0, 0, 0, which is black. That is why it is good at showing what moved.' },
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
      { p: 'These four are the exception to one channel at a time. They look at the colour as a whole and split it a different way: hue (which colour), saturation (how strong) and luminosity (how light). Then they take some parts from the blend and the rest from the base.' },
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
      { p: 'If you want to go further into the maths, Dan Hollick’s Making Software has a chapter on blending modes that takes every mode apart. Its way of opening with the grouped list is the reason this page opens with one.' },
    ],
  },
];
