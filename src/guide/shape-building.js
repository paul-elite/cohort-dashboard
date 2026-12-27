/* "Shape Building" (2026-12-27, the user: "write an article about shape building using the one i have on substack").
   The practical follow-on to Binary Shape Operators (the Substack essay of 11 Sep 2025, src/guide/shape-operators.js):
   that one names the four operators; this one builds icons with them. The operators, their names per tool and the
   destructive / non-destructive point come from the essay. The Shape Builder tool's behaviour is from Adobe's and
   Figma's help pages (read 2026-12-27). Free and unlisted, like its sibling, so its words ship with the page.
   Every figure is drawn by the browser from the recipe beside it (`build` blocks, Guide.jsx). */

export const GUIDE = {
  name: 'Shape Building',
  kicker: 'How icons are really made, from circles and rectangles',
  title: 'Nobody draws a cloud. They put three circles on a rectangle and press Union.',
  lead: 'Shape building is making a complicated shape out of simple ones, instead of tracing it point by point. Four operations do all the work. Here is how to see an icon as its pieces, seven builds to copy, and the one habit that keeps them editable.',
  by: 'Paul Elite',
  count: true,
};

// the recipes, on the figures' 120 × 90 grid
const MOON = [{ s: 'circle', x: 56, y: 45, r: 27 }, { s: 'circle', x: 69, y: 37, r: 24, op: 'cut' }];
const CLOUD = [{ s: 'circle', x: 42, y: 50, r: 15 }, { s: 'circle', x: 60, y: 40, r: 20 }, { s: 'circle', x: 80, y: 51, r: 14 }, { s: 'rect', x: 27, y: 48, w: 67, h: 17, r: 8.5 }];
const BUBBLE = [{ s: 'rect', x: 26, y: 16, w: 68, h: 44, r: 10 }, { s: 'poly', pts: [[40, 58], [56, 58], [38, 74]] }];
const PIN = [{ s: 'circle', x: 60, y: 36, r: 22 }, { s: 'poly', pts: [[40.95, 47], [79.05, 47], [60, 80]] }, { s: 'circle', x: 60, y: 36, r: 8.5, op: 'cut' }];
const LEAF = [{ s: 'circle', x: 47, y: 45, r: 27 }, { s: 'circle', x: 73, y: 45, r: 27, op: 'keep' }];
// a square turned 45° with a circle sat on each of its top two sides: the circles' diameter is the square's side
const HEART = [{ s: 'poly', pts: [[60, 24], [84, 48], [60, 72], [36, 48]] }, { s: 'circle', x: 48, y: 36, r: 17 }, { s: 'circle', x: 72, y: 36, r: 17 }];
const SEARCH = [{ s: 'circle', x: 52, y: 40, r: 22 }, { s: 'circle', x: 52, y: 40, r: 14, op: 'cut' }, { s: 'poly', pts: [[70.5, 52.5], [91, 73], [85, 79], [64.5, 58.5]] }];

export const CHAPTERS = [
  {
    id: 'see',
    nav: 'Build, don’t draw',
    keys: [],
    title: 'Stop drawing. Start building.',
    blocks: [
      { p: 'Open the pen tool and try to draw a cloud. Go on. You will place a point, pull a handle, place another, and ten minutes later you have something that looks like a potato with ambitions.' },
      { p: 'Now do it the other way. Three circles. One rounded rectangle across the bottom. Select all four and press Union. Done. A cloud, in less time than it took to read this paragraph.' },
      { build: CLOUD, name: 'Union', caption: 'Three circles and a rounded rectangle, then one Union. The dashed lines show where the pieces were.' },
      { p: 'That is shape building. You do not trace the outline. You find the simple shapes hiding inside it, lay them down, and let the software work out the outline for you.' },
      { pull: 'Almost every icon you have admired is circles and rectangles, combined a few times.' },
      { p: 'It is faster. It is also better, and here is why: a circle made by the ellipse tool is a perfect circle. A curve you pulled by hand is a guess. Build from primitives and your curves are true, your corners match, and the whole thing can be changed in seconds by moving one piece.' },
    ],
  },
  {
    id: 'four',
    nav: 'The four moves',
    keys: [],
    title: 'The four moves, in one minute',
    blocks: [
      { p: 'Shape building runs on four operations. Each takes two shapes and gives you back one. If you have read Binary Shape Operators you know them already, so this is the short version.' },
      { shapes: [{ op: 'none', name: 'Two shapes' }, { op: 'union', name: 'Union' }, { op: 'subtract', name: 'Subtract' }, { op: 'intersect', name: 'Intersect' }, { op: 'exclude', name: 'Exclude' }], caption: 'A circle over a square, and what each operation leaves.' },
      { table: { head: ['Move', 'What it does', 'What you use it for'], rows: [
        ['Union', 'Joins the shapes into one outline', 'Adding a piece: a tail, a handle, a bump'],
        ['Subtract', 'The front shape bites out of the back one', 'Holes, notches, crescents'],
        ['Intersect', 'Keeps only where they overlap', 'Leaves, eyes, lenses'],
        ['Exclude', 'Keeps everything except the overlap', 'Rings and cut-through patterns'],
      ] } },
      { p: 'The names change from tool to tool. Illustrator says Unite and Minus Front. Affinity says Add and Xor. Same four moves. Learn them once and you can build in anything.' },
      { p: 'Honestly, you will use two of them nine times out of ten. Union to add. Subtract to cut. Keep that in mind for the next part.' },
    ],
  },
  {
    id: 'method',
    nav: 'Adds and cuts',
    keys: [],
    title: 'Think in adds and cuts',
    blocks: [
      { p: 'Before you touch a tool, look at the thing you want to make and ask two questions.' },
      { list: [
        'What simple shapes is this made of? Squint. A location pin is a circle sitting on a triangle. A speech bubble is a rounded rectangle with a small triangle hanging off it.',
        'What is missing from it? The hole in the pin. The bite out of the moon. Whatever is missing is a shape too. It is just a shape you will take away.',
      ] },
      { p: 'So every build is a short list. These pieces get added. These pieces get cut. Write it down if it helps: pin = circle + triangle − small circle.' },
      { p: 'Then work in that order. Adds first, cuts last. If you cut the hole early and add a piece afterwards, the new piece can fill your hole back in. Not fun.' },
      { p: 'Mind you, with Subtract the stacking order matters. The shape in front is the one that does the cutting. If your result looks inside out, the cutter is at the back. Bring it to the front and try again.' },
    ],
  },
  {
    id: 'builds',
    nav: 'Seven builds',
    keys: [],
    title: 'Seven builds to copy',
    blocks: [
      { p: 'Here are seven icons you have seen a thousand times, each with its recipe. In every figure the blue pieces are added and the orange ones cut. Build them once yourself and you will never see icons the same way again.' },
      { h: 'Moon' },
      { p: 'One circle, and a second circle that takes a bite out of it. Subtract. Slide the cutter further in for a thin crescent, further out for a fat one.' },
      { build: MOON, name: 'Subtract' },
      { h: 'Leaf' },
      { p: 'Two circles the same size, overlapping. Intersect keeps only the almond where they meet. Rotate it and you have a leaf. Lay it flat and you have an eye. The same shape sits inside a hundred logos.' },
      { build: LEAF, name: 'Intersect' },
      { h: 'Speech bubble' },
      { p: 'A rounded rectangle and a small triangle that overlaps its bottom edge. Union. The overlap is the important part: pieces must overlap to fuse, or you get two shapes sitting next to each other.' },
      { build: BUBBLE, name: 'Union' },
      { h: 'Heart' },
      { p: 'A square turned 45 degrees, so it stands on a corner. Two circles as wide as the square’s side, one sat on each of its top two sides. Union all three. Because the circles match the side exactly, the joins disappear.' },
      { build: HEART, name: 'Union' },
      { h: 'Location pin' },
      { p: 'A circle on top of a downward triangle, joined with Union. Then a small circle in the middle, subtracted. Two adds, one cut, in that order.' },
      { build: PIN, name: 'Union, then Subtract' },
      { h: 'Search' },
      { p: 'A circle with a smaller circle subtracted from its centre gives you a ring. A thin rectangle, turned 45 degrees and joined on with Union, is the handle.' },
      { build: SEARCH, name: 'Subtract, then Union' },
      { h: 'Cloud' },
      { p: 'The one from the top. Three circles of different sizes and a rounded rectangle to give it a flat base. One Union. Change the sizes of the circles and you have a different cloud every time.' },
      { build: CLOUD, name: 'Union' },
      { pull: 'Seven icons. Circles, rectangles and triangles. Not one point placed by hand.' },
    ],
  },
  {
    id: 'tool',
    nav: 'The Shape Builder tool',
    keys: [],
    title: 'The tool with the same name',
    blocks: [
      { p: 'Illustrator has a tool called Shape Builder, and Figma now has one too. It does the same job as the four operations, by hand. Instead of choosing an operation from a panel, you point at the pieces you want.' },
      { p: 'It works like this. Overlap some shapes and they divide each other into regions, like a Venn diagram. With the tool:' },
      { list: [
        'Drag across regions to merge them into one shape.',
        'Hold Option (Alt on Windows) and click a region to remove it.',
      ] },
      { p: 'In Illustrator, select your shapes and press Shift and M. In Figma, select your vector layers, press Enter to go into vector edit mode, and pick Shape builder from the toolbar there.' },
      { p: 'It is lovely for anything with many overlaps, where a chain of Unions and Subtracts would take a dozen clicks. Drag, drag, Option-click, done.' },
      { p: 'One warning. In Figma the Shape builder tool is destructive: the layers you use it on are changed for good, unlike a Boolean group. Which brings us to the habit that matters most.' },
    ],
  },
  {
    id: 'live',
    nav: 'Keep it live',
    keys: [],
    title: 'Keep it live until the end',
    blocks: [
      { p: 'There are two ways a tool can combine shapes. It can work out the new outline and throw the pieces away. Or it can show you the result while keeping the pieces underneath, still movable. The first is destructive. The second is not.' },
      { p: 'Why does it matter? Because the first version of an icon is never the last. The hole in the pin is too small. The moon needs to be thinner. If your pieces are still there, that is a two-second fix: open the group, nudge a circle, and the result redraws. If they are gone, you are building it again from nothing.' },
      { list: [
        'Figma keeps the pieces. Union, Subtract, Intersect and Exclude each make a Boolean group you can open next week.',
        'Illustrator applies the result by default. Hold Option (Alt on Windows) as you click a Shape Mode and it makes a live compound shape instead.',
        'When you truly need one plain path, to hand an icon to a developer for example, Flatten in Figma or Expand in Illustrator is the last step. You choose when to take it.',
      ] },
      { pull: 'Before you flatten anything, ask one question: will I want to move these pieces again? If yes, keep it live.' },
    ],
  },
  {
    id: 'clean',
    nav: 'Clean builds',
    keys: [],
    title: 'Small habits that make builds clean',
    blocks: [
      { list: [
        'Overlap your pieces properly. Shapes that only touch at an edge can leave a hairline gap after Union. Push them into each other.',
        'Use as few pieces as you can. If three shapes will do it, do not use seven. Fewer pieces, fewer points, cleaner outline.',
        'Keep sizes and positions on whole pixels. An edge that lands halfway across a pixel gets blurred by anti-aliasing, and a small icon has no pixels to spare.',
        'Repeat your numbers. If one corner is rounded by 2, round them all by 2. The eye notices the one that is different.',
        'Look at it small. Icons live at 16 and 24 pixels. Zoom out to that size before you call it finished.',
      ] },
      { p: 'That is the whole craft. See the pieces. Add, then cut. Keep it live. The next time an icon impresses you, do not ask how they drew it. Ask what it is built from.' },
    ],
  },
];
