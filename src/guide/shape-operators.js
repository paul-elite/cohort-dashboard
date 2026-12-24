/* "Binary shape operators for designers": the user's Substack essay of 11 Sep 2025, rewritten as an article on the
   site (2026-12-24: "rewrite this as an article on our site, not a redirect to substack"). Free and unlisted, like
   Blend Modes, so its words ship with the page. The argument and the order are the essay's; the figures are drawn by
   the browser (`shapes` blocks) in place of the essay's pictures. */

export const GUIDE = {
  name: 'Binary Shape Operators',
  kicker: 'The secret geometry behind your favourite icons',
  title: 'Every time you hit Union or Subtract, you are doing set theory. The same four moves sit in every vector tool, under five different names.',
  lead: 'A shape operator is a rule that takes two shapes and gives you back one. Here are the four that matter, why Adobe calls them Pathfinders, and the difference between an operation you can undo next week and one you cannot.',
  by: 'Paul Elite',
  count: true,
};

export const CHAPTERS = [
  {
    id: 'what',
    nav: 'What a shape operator is',
    keys: [],
    title: 'Two shapes in, one shape out',
    blocks: [
      { p: 'A shape operator is a process that combines, cuts or transforms geometric shapes by a logical rule. In Illustrator, Figma, Inkscape, Affinity, CorelDRAW or Blender, it is the tool that lets you add one shape to another, subtract one from another, keep only where they meet, or throw away where they meet.' },
      { shapes: [{ op: 'none', name: 'Two shapes' }, { op: 'union', name: 'Union' }, { op: 'subtract', name: 'Subtract' }, { op: 'intersect', name: 'Intersect' }, { op: 'exclude', name: 'Exclude' }], caption: 'A circle over a square, then the four basic operators. The dashed lines show where the originals were.' },
      { p: 'That is the whole kit. Four operations, each taking two shapes (which is where binary comes from) and each giving you one result. Almost every icon you have admired is these four, applied a few times, to circles and rectangles.' },
    ],
  },
  {
    id: 'pathfinders',
    nav: 'Not quite Pathfinders',
    keys: [],
    title: 'Why calling them all Pathfinders is not quite right',
    blocks: [
      { p: 'Here is the catch. Plenty of people, and plenty of tools, call these Pathfinders. That is Adobe’s word, from Illustrator, and it means something a little bigger.' },
      { pull: 'Pathfinders are simply Adobe’s version of shape operators, but on steroids.' },
      { p: 'Open the Pathfinder panel in Illustrator and you will see it is split into two rows, on purpose:' },
      { list: [
        'Shape Modes: the four basic operations. The same ones you find in Figma and in nearly every other vector tool.',
        'Pathfinders: Adobe’s own extra set, built for more complicated jobs. Divide, Trim, Merge, Crop, Outline and Minus Back.',
      ] },
      { p: 'So shape operators are the four Boolean operations. Pathfinders are those plus everything Adobe added on top. When a tool offers only the four and still calls the menu Pathfinder, it is borrowing the bigger name for the smaller thing.' },
    ],
  },
  {
    id: 'destructive',
    nav: 'Destructive or not',
    keys: [],
    title: 'Destructive and non-destructive',
    blocks: [
      { p: 'A destructive process is one whose changes you cannot take back. A non-destructive one, you can. The idea reaches well beyond vector editing, and beyond design, but here it means something specific.' },
      { p: 'In a destructive operation the software works out the new path and throws the originals away. Two live shapes become one static outline. Once that is done, you cannot move the circle a little to the left, because there is no circle any more.' },
      { p: 'By the logic alone, every basic shape operator is destructive: Boolean logic takes two things and returns one. What changes from tool to tool is whether the software keeps the originals around anyway.' },
      { list: [
        'Figma keeps them. A Boolean group holds both shapes live, so you can open it next week, nudge one, and the result redraws.',
        'Illustrator applies the result by default. Hold Option (Alt on Windows) as you click a Shape Mode and it makes a live compound shape instead.',
        'The six Pathfinders in Illustrator’s second row always cut. What you get back is new paths.',
      ] },
      { pull: 'Before you combine anything, ask one question: will I want to move these pieces again? If yes, keep it live.' },
    ],
  },
  {
    id: 'sets',
    nav: 'Set theory',
    keys: [],
    title: 'A quick detour: set theory and Venn diagrams',
    blocks: [
      { p: 'If you sat through secondary school maths, you remember the Venn diagram: the overlapping circles that show how two sets combine, share or differ. Did you ever think you would use it again?' },
      { p: 'You use it every day. Shape operators are set theory applied to geometry. Treat each shape as a set of points, and the four operators are the four things you can do with two sets.' },
      { shapes: [{ op: 'union', name: 'A ∪ B', venn: true }, { op: 'subtract-venn', name: 'A − B', venn: true }, { op: 'intersect', name: 'A ∩ B', venn: true }, { op: 'exclude', name: 'A △ B', venn: true }], caption: 'The same four operations as a Venn diagram: A is the left circle, B is the right.' },
      { table: { head: ['Operator', 'In set theory', 'What you keep'], rows: [
        ['Union', 'Union, A ∪ B', 'Everything in either shape'],
        ['Difference', 'Difference, A − B', 'What is in one shape and not the other'],
        ['Intersect', 'Intersection, A ∩ B', 'Only what is in both'],
        ['Exclude', 'Symmetric difference, A △ B', 'Everything except what is in both'],
      ] } },
      { p: 'So yes: every time you build an icon in Figma or Illustrator, you are secretly doing maths.' },
    ],
  },
  {
    id: 'four',
    nav: 'The four operators',
    keys: [],
    title: 'Union, Difference, Intersect, Exclude',
    blocks: [
      { h: 'Union' },
      { p: 'Merges two or more shapes into one, fusing the overlap into a single continuous outline. Put a circle on top of a rectangle, apply Union, and they become one seamless shape. Designers reach for it to build silhouettes and to simplify icons.' },
      { shapes: [{ op: 'none', name: 'Before' }, { op: 'union', name: 'Union' }] },
      { h: 'Difference' },
      { p: 'Keeps the back shape and removes whatever the front shape covers. Put a circle on top of a rectangle, apply it, and the circle punches a bite out of the rectangle. This is the one with the most names, and the one where the stacking order matters: swap which shape is in front and you get a different result.' },
      { shapes: [{ op: 'none', name: 'Before' }, { op: 'subtract', name: 'Difference' }] },
      { h: 'Intersect' },
      { p: 'Keeps only the region the shapes share and discards everything else. A circle over a rectangle leaves just the piece where they meet. Two circles leave the almond shape you see in a hundred logos.' },
      { shapes: [{ op: 'none', name: 'Before' }, { op: 'intersect', name: 'Intersect' }] },
      { h: 'Exclude' },
      { p: 'The opposite of Intersect. It removes the overlap and keeps everything else, so you still have both shapes, with a hole where they crossed.' },
      { shapes: [{ op: 'none', name: 'Before' }, { op: 'exclude', name: 'Exclude' }] },
      { h: 'Same four, different names' },
      { table: { head: ['Tool', 'Union', 'Difference', 'Intersect', 'Exclude'], rows: [
        ['Illustrator', 'Unite', 'Minus Front', 'Intersect', 'Exclude'],
        ['Figma', 'Union', 'Subtract', 'Intersect', 'Exclude'],
        ['Affinity Designer', 'Add', 'Subtract', 'Intersect', 'Xor'],
        ['Inkscape', 'Union', 'Difference', 'Intersection', 'Exclusion'],
        ['CorelDRAW', 'Weld', 'Trim, or Back Minus Front', 'Intersect', 'No direct match'],
      ] } },
    ],
  },
  {
    id: 'six',
    nav: 'Illustrator’s six',
    keys: [],
    title: 'The six that go further',
    blocks: [
      { p: 'Those four are the basic shape operators. Illustrator, and tools like CorelDRAW and Affinity in their own ways, extend them with Pathfinder operations. Figma does not.' },
      { table: { head: ['Pathfinder', 'What it does'], rows: [
        ['Divide', 'Splits every selected shape into separate pieces wherever they overlap. A circle over a rectangle becomes fragments you can move one by one.'],
        ['Trim', 'Removes the hidden, overlapped parts without joining anything, and deletes strokes. You are left with the filled pieces you can see.'],
        ['Merge', 'Like Trim, but it also joins neighbouring shapes that share a colour into one.'],
        ['Crop', 'Uses the topmost shape as a mask: keeps what is under it and discards everything outside.'],
        ['Outline', 'Turns the edges of every shape into separate stroked line segments with no fill.'],
        ['Minus Back', 'The reverse of Minus Front: removes the back shape from the front one.'],
      ] } },
    ],
  },
  {
    id: 'figma',
    nav: 'Figma’s take',
    keys: [],
    title: 'Figma’s take: Boolean operations',
    blocks: [
      { p: 'Figma does not split things into Shape Modes and Pathfinders. It offers the four basic Boolean operations and nothing else, but it makes all four non-destructive. The result is a group. Open it and the original shapes are still there, ready to be moved or reshaped.' },
      { p: 'When you do want a single static path, to hand an icon to a developer for example, Flatten is the destructive step. You choose when to take it.' },
      { p: 'Whether you are in Illustrator, Figma or Inkscape, the point is the same. Know these four operations and you can turn plain geometry into polished icons, logos and illustrations, quickly and precisely.' },
    ],
  },
];
