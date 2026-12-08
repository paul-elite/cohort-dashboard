/* The first chapter of two shared books, written fresh (the user, 2026-12-05: "for the typography book, lets start by
   introducing typography fonts and the types of font and how they could be used, same for the AI group"). Each book
   opens with a short read, then a set of cards, one per kind, shown in its own letterforms (type) or with its own
   icon (AI). TypePage draws these under the title. */
export const INTROS = {
  typography: {
    chapter: 'Typefaces, fonts, and the kinds you will meet',
    lead: [
      'Before we talk about making type look good, let’s agree on what we are looking at.',
      'A typeface is the design: the shapes of the letters, the family. A font is one cut of it, a single weight and style you can install or load. Helvetica is a typeface. Helvetica Bold is a font. Most people say “font” for both, and honestly, nobody will arrest you. But when you brief an AI or talk to a developer, the difference saves you a round trip.',
      'Every typeface falls into a family of kinds. Each kind carries a feeling before anyone reads a single word. Pick the kind first, then the typeface. Think of it as choosing jollof or fried rice before you argue about whose mum makes it better.',
    ],
    kinds: [
      { name: 'Serif', font: "'Hedvig Letters Serif', Georgia, serif", sample: 'Ag', note: 'Small strokes, serifs, finish the ends of the letters. They come from carving in stone and setting metal type, so they read as considered, literary, trusted.', use: 'Long reading, editorial headlines, brands that want to feel established. The headlines on this page are a serif.' },
      { name: 'Sans serif', font: "'Hedvig Letters Sans', Inter, sans-serif", sample: 'Ag', note: 'No serifs, cleaner ends. Calm and neutral, and it holds up at small sizes on a screen.', use: 'Interfaces, buttons, labels, body text in apps. If you are not sure, a good sans is almost never wrong.' },
      { name: 'Monospace', font: "'Spline Sans Mono', ui-monospace, monospace", sample: 'Ag', note: 'Every letter takes the same width, like a typewriter. Columns line up on their own.', use: 'Code, numbers that must line up, tags, and that technical, “made by engineers” feeling. Use it in small doses.' },
      { name: 'Display', font: "Inter, sans-serif", weight: 800, spacing: '-0.06em', sample: 'Ag', note: 'Made to be big. Tight spacing, strong contrast or unusual shapes that only shine at large sizes.', use: 'Hero headlines, posters, covers. Never paragraphs: what looks bold at 120px looks noisy at 16px.' },
      { name: 'Script and hand', font: "'Gochi Hand', cursive", sample: 'Ag', note: 'Letters that look written by a person, joined or loose. Instant personality, also instant noise.', use: 'A word or two for warmth: a signature, a note, a sticker. One accent per screen, at most.' },
    ],
    close: 'Simply put: the kind sets the mood, the typeface sets the voice. Choose the mood first.',
  },
  'ai-literacy': {
    chapter: 'What AI is, and the kinds you will work with',
    lead: [
      'AI gets used for everything right now, so let’s narrow it down to what you will actually touch as a designer.',
      'The tools we use are models: programs trained on huge amounts of examples until they can produce something new in the same shape. Text in, text out. Text in, image out. Your voice in, a transcript out. A model does not look things up the way a search engine does. It predicts what a good answer looks like. Mind you, that is why it can be brilliant and confidently wrong in the same breath.',
      'Different models are good at different jobs. Knowing which kind you are holding is half of using it well.',
    ],
    kinds: [
      { name: 'Language models', icon: 'chat', note: 'They read and write text: answers, summaries, copy, plans. Examples: ChatGPT, Claude, Gemini.', use: 'Research synthesis, UX copy, user stories, critique of a flow, turning a messy brief into a clear one.' },
      { name: 'Image models', icon: 'image', note: 'They turn a written prompt, or another image, into pictures. Examples: Midjourney, Adobe Firefly, Imagen.', use: 'Moodboards, concept art, quick illustrations and textures. Treat the output as a sketch, not a final asset.' },
      { name: 'Video models', icon: 'video', note: 'They make short clips from text or a still frame. Examples: Sora, Veo, Runway.', use: 'Motion studies, pitch videos, showing how a product could feel before anyone builds it.' },
      { name: 'Voice and audio', icon: 'voice', note: 'They turn speech into text and text into speech. Examples: Whisper, ElevenLabs.', use: 'Transcribing user interviews, voice prototypes, narrating a walkthrough of your work.' },
      { name: 'Coding agents', icon: 'code', note: 'Language models that can read files, run commands and change code for you. Examples: Claude Code, Cursor, Codex.', use: 'Turning a Figma file into a working site, fixing layout bugs, building the prototype you used to hand off.' },
    ],
    close: 'Think of them as a team of very fast juniors. Each one has a speciality. Your job is to know who to ask, and to check the work.',
  },
  // the Color book in full (the user, 2026-12-05: "write a full section on colors"). Several chapters, each a read and
  // optional cards; a card's art is a swatch row, a text-on-colour sample (contrast ratios computed with the WCAG formula)
  // or a line of code.
  color: {
    sections: [
      {
        chapter: 'Colour is the first thing people feel',
        lead: [
          'Before anyone reads your headline, they have already reacted to your colours. Calm, loud, cheap, premium, playful, serious. It happens in a blink.',
          'That is the good news and the bad news. Good, because colour does a lot of work for free. Bad, because one wrong choice and the whole screen feels off, and nobody can tell you why.',
          'This book is about making that “why” obvious: what colour is made of, how screens write it, how to build a palette that holds together, and how to direct an AI so it stops handing you the same purple gradient as everyone else.',
        ],
      },
      {
        chapter: 'What a colour is made of',
        lead: [
          'Every colour you pick has three dials. Learn to hear which dial is wrong and fixing colour stops being guesswork.',
        ],
        kinds: [
          { name: 'Hue', swatches: ['#E8467C', '#F38830', '#FDC705', '#17891B', '#255AF6', '#7D3FB0'], note: 'Where it sits on the wheel: red, orange, yellow, green, blue, purple. This is what people mean when they say “the colour”.', use: 'Brand identity and meaning. Red warns, green confirms, blue feels steady. Pick hues on purpose.' },
          { name: 'Saturation', swatches: ['#8C8A86', '#9C8478', '#B47A5C', '#CF6E3A', '#F05F14'], note: 'How intense it is, from grey to full strength.', use: 'Emphasis. Keep most of the screen calm and spend full saturation only where you want eyes to go.' },
          { name: 'Lightness', swatches: ['#1A2B5E', '#243E8C', '#255AF6', '#7C9CF9', '#D3DEFD'], note: 'How close it is to black or white.', use: 'Hierarchy and contrast. Most “this looks off” problems are lightness problems, not hue problems.' },
        ],
      },
      {
        chapter: 'How screens write colour',
        lead: [
          'Same colour, different spellings. You will meet all of these in Figma, in code and in what an AI writes back to you.',
        ],
        kinds: [
          { name: 'HEX', code: '#255AF6', note: 'Red, green and blue as pairs of letters and numbers. The everyday way to share a colour.', use: 'Handing off, design tokens, pasting into anything.' },
          { name: 'RGB', code: 'rgb(37 90 246)', note: 'The same three channels as numbers from 0 to 255. Add a fourth for transparency.', use: 'When you need see-through colour, like overlays and shadows.' },
          { name: 'HSL', code: 'hsl(225 92% 55%)', note: 'Hue, saturation, lightness: the three dials, written out. Easy to tweak by hand.', use: 'Quick variations of one colour. Mind you, its lightness lies: yellow and blue at the same “50%” look nothing alike.' },
          { name: 'OKLCH', code: 'oklch(0.54 0.24 265)', note: 'A newer way built around how eyes see. Same lightness number, same perceived lightness, across every hue.', use: 'Building whole scales and palettes that feel even. Modern browsers support it.' },
        ],
      },
      {
        chapter: 'Building a palette that holds together',
        lead: [
          'A palette is not a list of colours you like. It is a set of jobs, and each colour has one.',
          'Here is the thing most people miss: the bulk of a good interface is neutral. Your brand colour is the jollof at the party. It is the star, but nobody wants a plate of only jollof.',
        ],
        kinds: [
          { name: 'Neutrals', swatches: ['#FEFCF5', '#F3F1EC', '#D8D4CB', '#8C8A86', '#2A2927'], note: 'Backgrounds, surfaces, borders and text. Five to ten steps from near white to near black.', use: 'Most of every screen. Tint them slightly warm or cool to match the brand, never pure grey.' },
          { name: 'Brand', swatches: ['#D3DEFD', '#7C9CF9', '#255AF6', '#243E8C'], note: 'Your main colour, in a few steps of lightness.', use: 'Primary buttons, links, the one thing you want tapped. Used sparingly, it gets noticed.' },
          { name: 'Accent', swatches: ['#FDC705', '#FBA523'], note: 'A second colour that contrasts with the brand.', use: 'Highlights, badges, a moment of delight. If everything is accented, nothing is.' },
          { name: 'Meaning', swatches: ['#17891B', '#F38830', '#D92D20', '#255AF6'], note: 'Success, warning, error, information. Colours people already understand.', use: 'Feedback and status only. Never borrow red for decoration, or people will think something broke.' },
        ],
      },
      {
        chapter: 'Contrast: can people actually read it?',
        lead: [
          'Contrast is the difference in lightness between text and what is behind it, written as a ratio from 1:1 (invisible) to 21:1 (black on white).',
          'The web’s accessibility rules (WCAG, level AA) ask for at least 4.5:1 for normal text, and 3:1 for large text, icons and the edges of controls. These are not fussy numbers. They are the difference between your gran reading your app and squinting at it.',
        ],
        kinds: [
          { name: 'Passes', sample: { fg: '#FFFFFF', bg: '#255AF6' }, note: 'White on our blue: 5.4:1.', use: 'Button labels, text on brand colour.' },
          { name: 'Just passes', sample: { fg: '#767676', bg: '#FFFFFF' }, note: 'Mid grey on white: 4.5:1, the lightest grey that still passes for body text.', use: 'Secondary text. Go no lighter.' },
          { name: 'Fails', sample: { fg: '#999999', bg: '#FFFFFF' }, note: 'Light grey on white: 2.9:1. Looks elegant in a mockup, unreadable on a phone in the sun.', use: 'Nothing anyone needs to read.' },
          { name: 'Flip it', sample: { fg: '#2A2927', bg: '#FDC705' }, note: 'White on yellow is 1.6:1. Dark text on the same yellow is 9.2:1.', use: 'Light colours want dark text. Check before you assume white.' },
        ],
      },
      {
        chapter: 'Using colour well',
        lead: [
          'Three habits do most of the work.',
          'First, 60-30-10. About 60% of the screen in your main neutral, 30% in a secondary surface, 10% in accent. It is an old interior design rule, and it works on screens because it forces restraint.',
          'Second, colour should mean something. If blue means “you can tap this”, then blue text that is not a link is a small lie. Keep each colour to its job, and never let colour be the only signal: pair it with an icon, a word or a shape, because about one in twelve men see some colours differently.',
          'Third, dark mode is not inverted light mode. Do not just flip white to black. Use dark greys instead of pure black, make surfaces lighter as they come closer, and soften saturated colours a little, because bright colours glow on a dark screen.',
        ],
      },
      {
        chapter: 'Directing an AI on colour',
        lead: [
          'Ask an AI for “a modern colour palette” and you get the average of the internet: a purple to blue gradient on white. Every. Single. Time.',
          'Give it the decisions instead. Name the mood, give it your brand HEX, tell it the jobs, and make it check contrast.',
        ],
        kinds: [
          { name: 'A brief that works', code: 'Build a palette around #255AF6.\n9 warm neutrals, 4 brand steps,\n1 accent, 4 status colours.\nAll text 4.5:1 or better.\nReturn CSS variables.', note: 'Specific inputs, named roles, a rule to meet and a format to return.', label: 'Then:', use: 'Paste it, then judge the result against this book, not against your mood that day.' },
        ],
        close: 'Simply put: neutrals do the work, your brand colour gets the spotlight, contrast keeps it readable. Get those three right and the screen already feels designed.',
      },
    ],
  },

  // Better Cursors (the user, 2026-12-06: "let the first resource be better cursors and let it be completely free,
  // write all about how cursor should move in dips, also write about why cursor should change status, when they
  // should change status and all of that"). A public page like the other shared books: no sign-in, nothing to buy.
  // `path` cards draw a scripted cursor travelling a path (TypePage CursorPath); `cursor` cards wear the real cursor,
  // so readers can hover them and feel it.
  cursors: {
    // the book as an agent skill (the user, 2026-12-06: "let this cursor also be a skill that can be accessed from the
    // page"): public/skills/better-cursors/SKILL.md, and the same folder zipped
    // a call to the cohort at the end, styled like the homepage's letter-for-your-boss card (the user, 2026-12-07)
    cta: { title: 'Want more of this?', text: 'Design Tales 3.0 is a two-week cohort, 9 to 20 December, on building better software with AI: prompting, design systems, shipping, AI literacy, motion, and designing better with AI. Details like cursors are exactly the kind of thing we sweat.', button: 'Join the cohort', href: '/join' },
    // the same sequence without and with the skill, under the install line (the user, 2026-12-07)
    beforeAfter: [
      { kind: 'before', short: 'Before', tab: 'Without the skill' },
      { kind: 'after', short: 'After', tab: 'With the skill' },
    ],
    skill: { name: 'better-cursors', md: '/skills/better-cursors/SKILL.md', zip: '/skills/better-cursors.zip' },
    // (2026-12-07) the whole article in the user's voice, after their own opening; {cur:name} draws a small cursor in
    // the sentence; { fig } items in a lead are live component demos; label '' means no label; prose sections drop the cards
    sections: [
      {
        chapter: "Small cursor, big job",
        lead: [
          "During UI animations, the cursor is the viewer’s tour guide, although UI changes could happen without it, whenever present, it directs the viewer’s gaze and set the general pace of the animation.",
          "It is the cheapest feedback in the whole interface.",
          "Cursor movements have the power to make or break your animations.",
        ],
      },
      {
        chapter: "Why a cursor changes",
        lead: [
          "First, a quick word on words, because people use them loosely. The cursor is the general on-screen indicator you move with a mouse or trackpad. A pointer is more specific: the arrow {cur:default}, or the hand {cur:pointer} that shows up over things you can click. Mind you, CSS takes the narrowest meaning of all: cursor: pointer means the hand.",
          "Every time your cursor changes, it is making you a promise before you click. The hand {cur:pointer} says “this does something”. The text beam {cur:text} says “you can type or select here”. The arrows {cur:col-resize} say “you can drag this edge”. The circle with a line through it {cur:not-allowed} says “not right now”.",
        ],
        grid: true,
        kinds: [
          { name: "Default arrow", cursor: "default", note: "The resting state. Nothing special happens here.", label: "When:", use: "Everywhere that is not interactive. In app-like tools, think editors, dashboards, anything desktop-style, a lot of teams keep the arrow on buttons too, the way desktop apps do." },
          { name: "Pointer (the hand)", cursor: "pointer", note: "This takes you somewhere, or does something when you click.", label: "When:", use: "Links, always. Buttons, cards and tabs on websites, where people expect the hand. Pick one rule for buttons and stick to it across the whole product." },
          { name: "Text beam", cursor: "text", cursors: ["text", "vertical-text"], note: "You can type here, or select this text. Over vertical writing, it lies on its side.", label: "When:", use: "Inputs, text areas, and any text people might want to copy. Never on a button label, because then your button looks like text." },
          { name: "Grab and grabbing", cursor: "grab", cursors: ["grab", "grabbing"], note: "An open hand says “you can pick this up”. Press, and it closes into grabbing.", label: "When:", use: "Draggable cards, slider tracks, canvases you can pan. Grabbing on press, back to grab on release." },
          { name: "Move", cursor: "move", note: "Four arrows: this moves freely in any direction.", label: "When:", use: "Objects on a design canvas, windows, anything you reposition rather than pick up." },
          { name: "Resize", cursor: "col-resize", cursors: [
            "col-resize",
            "row-resize",
            "ew-resize",
            "ns-resize",
            "nwse-resize",
            "nesw-resize",
          ], note: "Arrows across a line or along an edge mean this boundary can be dragged. There is one for every direction: a bar between columns or rows, side to side, up and down, and the two diagonals for corners. Each one also has a one-way version for an edge that has hit its limit.", label: "When:", use: "Panel splitters, table columns, the corners and edges of a selected box. Match the arrow to the way it actually moves." },
          { name: "Crosshair", cursor: "crosshair", note: "Precision. You are about to draw, pick or measure something.", label: "When:", use: "Drawing tools, colour pickers, screenshot and crop selections." },
          { name: "Cell", cursor: "cell", note: "A thick plus: you are over a cell, or a group of cells, that can be selected.", label: "When:", use: "Spreadsheets and data grids, where a click picks the cell instead of dropping a text cursor." },
          { name: "Progress", cursor: "progress", note: "Busy, but you can keep working: the arrow with a small spinner at its foot.", label: "When:", use: "Something is loading in the background and the screen still works. Reach for this before wait." },
          { name: "Wait", cursor: "wait", note: "Busy, and you cannot do anything until it is done. macOS draws a spinning wheel; Windows draws a ring, and once upon a time, an hourglass.", label: "When:", use: "Almost never on the web. If the whole screen is blocked, show a proper loading state, not just a spinner on the cursor." },
          { name: "Not allowed", cursor: "not-allowed", note: "You cannot do this right now.", label: "When:", use: "A disabled control, or a drop target that will not take what you are dragging. Always pair it with a reason nearby, like “Add a name first”." },
          { name: "Zoom in and out", cursor: "zoom-in", cursors: ["zoom-in", "zoom-out"], note: "A magnifier with a plus or a minus: click, and the scale changes.", label: "When:", use: "Images that open bigger, canvases in zoom mode. Switch to zoom-out once the thing is already big." },
          { name: "Copy and alias", cursor: "copy", cursors: ["copy", "alias"], note: "Badges on the arrow while you drag. A green plus means dropping makes a copy; a curved arrow means it makes a shortcut to the original.", label: "When:", use: "Dragging with a modifier key held, or onto a target that copies or links instead of moving." },
          { name: "Help and context menu", cursor: "help", cursors: ["help", "context-menu"], note: "A question mark means there is more to learn here. The arrow with a small menu means a click opens options.", label: "When:", use: "Help on a “what is this?” term, and context-menu where opening a menu is the only thing a click does." },
        ],
      },
      {
        chapter: "When to change",
        lead: [
          "Change exactly at the edge of what responds. The moment the pointer enters the area that will react, the cursor should change, and the moment it leaves, it should change back. If the hand {cur:pointer} shows up over padding that does nothing, or the arrow {cur:default} sits over half of a card you can click, the promise is broken.",
          { fig: "link" },
          "Change before the action, not after. The whole point is to warn. If the cursor only changes once the drag has started, it has told you nothing.",
          { fig: "field" },
          "Change during the action when the action changes. Grab {cur:grab} becomes grabbing {cur:grabbing} on press. A resize arrow {cur:col-resize} stays a resize arrow for the whole drag, even when the pointer slides off the edge, so it never flickers between states.",
          { fig: "slider" },
          { fig: "split" },
          "Never change for decoration. A custom cursor over a hero image “because it looks cool” is just noise. Change has to mean something, or it stops meaning anything at all.",
          "Do not fake states. A hand on something disabled, or a text beam on a button, breaks the one rule people rely on. Disabled gets not-allowed {cur:not-allowed}, with a reason.",
          { fig: "disabled" },
          "And remember the people with no cursor at all. Touch screens have no hover, so a cursor change can only ever be a hint, never the only one. Keyboard users need a visible focus ring to get the same information.",
        ],
      },
      {
        chapter: "How the change looks",
        prose: true,
        lead: [
          "So the cursor is changing. Should it fade? Morph? Slide in? None of the above. A cursor change is instant, and that is the whole point: it is a promise, and a promise that takes its time is not much of one.",
        ],
        kinds: [
          { name: "In the interface: instant, always", note: "On a real screen, the swap happens on the very frame the pointer crosses the edge. CSS will not even let you animate it: cursor is a discrete property, so a transition on it does nothing useful. Add transition-behavior: allow-discrete and it simply flips halfway through, which is a delay, not an animation.", css: ".link {\n  cursor: pointer;               /* swaps instantly */\n  color: var(--ink);\n  transition: color 150ms ease;  /* the link answers, softly */\n}\n.link:hover { color: #FF4D8C; }\n\n/* does nothing you want: cursor is discrete */\n.link { transition: cursor 200ms; }", label: "", use: "Let the component do the moving instead. The hand {cur:pointer} appears instantly, and the link eases its colour over about 150 milliseconds, like the link example above." },
          { name: "In a demo: a quick change from the hotspot", note: "In a video you draw the cursor yourself, so you get to choose how it changes. Start the change on the exact frame the tip crosses the edge, the same frame the button starts to light up. The new shape grows in from the hotspot over about 200 milliseconds while the old one leaves in half that, so it reads as one cursor changing its mind, not two pictures swapping.", css: "/* a drawn cursor in a demo: every shape shares one hotspot */\n.demo-cursor img {\n  position: absolute;\n  transform-origin: var(--hot-x) var(--hot-y);   /* the hotspot */\n  transition: transform 200ms ease, opacity 200ms ease;\n}\n.demo-cursor img:not(.is-on) {\n  opacity: 0;\n  transform: scale(.5);\n  transition-duration: 100ms;   /* the old shape leaves faster */\n}", label: "", use: "What you never want is a slow fade. If you can watch the arrow dissolving into the hand, the cursor is lagging behind the interface." },
        ],
        close: "Simply put: the cursor snaps, the component eases.",
      },
      {
        // (the user, 2026-12-07: "do a research and talk about horizontal and vertical carets") after trying an
        // underscore caret on the eight-beat example and going back to the bar
        chapter: "Bar, underscore or block",
        prose: true,
        lead: [
          "The pointer has a little sibling: the caret, the mark that shows where your typing will land. It comes in three shapes, a vertical bar, a horizontal underscore and a solid block, and they do not mean the same thing.",
        ],
        kinds: [
          { name: "The bar is the default", note: "A thin vertical bar sits between two letters, which is exactly where typing goes in an interface: text there is set in proportional fonts, and you insert between characters, not on top of them. Every modern operating system and browser draws a bar in a text field, so people read it at a glance as “type here”.", label: "", use: "In a product field, use the bar. It is what the system draws, and what everyone already expects." },
          { name: "Underscore and block come from terminals", note: "Old text-mode screens drew everything in fixed character cells and could not put a line between two of them, so the caret underlined the cell or filled it in. That is why terminals and code editors still offer an underscore or a block. A block has also long meant overwrite mode: the next letter replaces the one under it, the way the Insert key and Vim's normal mode work.", label: "", use: "So an underscore or a block says “terminal” or “overwrite”. Save it for command lines, code, or a look that is deliberately retro." },
          { name: "We tried it, and went back", note: "We gave the field in the eight-beat example above an underscore caret. It looked smart in a still frame. In motion it read like a terminal prompt, not a form, and the bar came straight back.", label: "", use: "Judge a caret while it moves and blinks, not in a screenshot." },
          { name: "Colour it, and shape it with care", note: "caret-color works in every browser, so the caret can carry your accent. caret-shape, with the values auto, bar, block and underscore, is new: it comes from the CSS UI Level 4 draft, has only just arrived in Chromium browsers, and other browsers simply ignore it and draw the bar.", css: "input, textarea {\n  caret-color: #FE5722;   /* works everywhere */\n}\n\n/* a terminal on the page, not a form */\n.terminal {\n  caret-shape: block;      /* newer Chromium only, the bar elsewhere */\n}", label: "", use: "Colour the caret freely. Treat the shape as a progressive enhancement, never as something the design depends on." },
          { name: "Never fake the caret", note: "The real caret is one or two pixels wide, so people with low vision turn up the text cursor thickness in their system settings, or switch on a text cursor indicator, and screen magnifiers follow the caret around the screen. A caret you draw yourself, with the real one hidden, ignores all of that.", label: "", use: "Keep the system caret visible and well contrasted. Change its colour, not its existence." },
          { name: "In a demo, draw the caret the product draws", note: "When you animate typing, copy the real thing: a bar in the field's accent colour, solid while the letters arrive, blinking only once the typing stops, the way computers hold the caret still while you type.", label: "", use: "If the product has a bar, the video has a bar. The caret is part of the interface, not a style choice for the video." },
        ],
        close: "Simply put: a bar for typing into, a block or an underscore for typing over, and the system caret, always, for the people who need it bigger.",
      },
      {
        chapter: "Moving in demos",
        lead: [
          "Watch someone use a mouse or a trackpad. Their hand never travels in a ruler-straight line at one speed. The wrist pivots, so the path dips into a soft curve. The hand starts slow, speeds up in the middle, slows right down as it gets close, settles, and then it clicks.",
          "Now picture a scripted cursor sliding in a perfectly straight line at one constant speed. That is the uncanny valley of interfaces: nobody can say what is wrong, but everybody can feel it. Here is how you fix it.",
        ],
        kinds: [
          { name: "Travel in a dip, not a ruler line", path: "dip", note: "Bend every move into a gentle arc, like the hand is pivoting at the wrist. Going right, the path dips a little below the straight line; going up, it bows a little to the side. Keep it shallow, about a tenth of the distance travelled.", label: "", use: "Do this on every move longer than a short hop. Honestly, a curve is the cheapest trick there is for making a scripted cursor feel human." },
          { name: "Slow out, fast through, slow in", path: "ease", note: "Ease in and ease out. The cursor leaves gently, covers most of the distance in the middle, and brakes before it arrives. Linear motion at one speed reads like a machine, because it is one.", label: "", use: "Put an ease-in-out on every single move, and let the slow end land on the arrival. Think about it: people aim when they are close." },
          { name: "Shape the speed, not just the path", path: "speed", note: "The path is where the cursor goes; the speed is how it gets there. Draw the path first, then shape the timing on its own: speed starts at zero, climbs to a peak in the middle, and falls back to zero on arrival. In After Effects, that is the speed graph or time remapping on the move. In code, it is easing the progress along the path.", label: "", use: "Ease the distance travelled along the curve, not x and y on their own. That way a curved move keeps its shape, and the speed-up feels like one push of the hand instead of two separate slides." },
          { name: "Arrive, settle, then press", path: "settle", note: "Stop on the target for a beat before you click, about 150 to 300 milliseconds. That pause is the viewer’s moment to see what is about to be pressed. Click the instant you arrive, and their eyes miss it.", label: "", use: "Do this on every click in a demo. Then show the press itself: shrink the cursor a touch, or let the button go down, for about 100 milliseconds." },
          { name: "Aim for the middle", path: "middle", note: "Press the middle of the button, icon or card, or a little above the centre if you like. Never the top edge, never a corner. A cursor that clicks the rim of a button looks like it nearly missed.", label: "", use: "Go for the middle every time, even when the hand covers part of the label. That is where people press things." },
          { name: "Time it by distance", path: "distance", note: "A short hop takes about 300 milliseconds; a trip across the screen, about 700 to 900. Longer trips take longer, but not in proportion, because the hand speeds up over distance. And never let a single move drag past a second.", label: "", use: "So scale the duration with the distance, and give it a floor and a ceiling. The same speed for every move? Robotic." },
        ],
        close: "Simply put: curve it, shape its speed, settle it, press the middle, and if you like, let it lean forward as it goes. Do that, and your demo stops looking like a screen recording of a robot.",
      },
      {
        chapter: "Which way it faces",
        lead: [
          "A moving cursor has to point somewhere. You have two honest options and one tempting wrong one, and the same zigzag shows all three.",
        ],
        kinds: [
          { name: "Upright the whole way", path: "upright", note: "The arrow keeps the same angle it has on your screen from start to finish. That is what a real cursor does: your computer never turns it, however you move the mouse. You cannot go wrong here.", label: "", use: "Reach for this whenever the demo should look exactly like the product on a real computer. When in doubt, this one." },
          { name: "Turned to the path", path: "spin", note: "Motion tools offer to orient a layer along its path, so the arrow swings round to point tip first wherever it is heading: up the climb, down the fall, still pointing down when it lands. It reads like a paper plane or a game sprite, not a cursor, because no real cursor has ever turned.", label: "", use: "In a product demo? Almost never. Save it for playful motion pieces where the arrow is a character, not a pointer." },
          { name: "The middle ground: a slight lean", path: "orient", note: "This one is a choice, not a rule. If you want the cursor to feel like it is heading somewhere, tip it a few degrees towards where it is going while it moves fast, then let it settle back upright as it slows down to land. The tilt follows speed: no speed, no tilt.", label: "", use: "If you go for it, cap it at about 8 degrees, pivot it on the tip, and keep it upright whenever it is still or pressing. If anyone notices the rotation, it is too much." },
        ],
        close: "Simply put: upright is always right, a hint of lean is a choice, and a cursor that spins to face its path has stopped being a cursor.",
      },
      {
        chapter: "Getting the size right",
        prose: true,
        lead: [
          "Size is where a lot of good demos quietly go wrong. Too small and the viewer loses it; the wrong kind of scaling and it looks pasted on.",
        ],
        kinds: [
          { name: "Bigger than life, on purpose", note: "In a product video or a demo, draw the cursor at about one and a half times its real size. Most people will watch on a phone, and a life-size cursor turns into a speck. The text beam {cur:text} is the exception: keep it closer to life size, about 1.15 times, because it marks a line of text and should not tower over it.", label: "", use: "The examples on this page sit a little under that, because their frames are small too: the arrow {cur:default} and the hands {cur:pointer} at about 1.35 times on a computer and a bit smaller on a phone, the beam smaller still." },
          { name: "Scale it with the stage", note: "The cursor is part of the scene, not a sticker on top of it. When the demo shrinks to fit a phone, or the camera zooms into a button, the cursor scales with the interface, so it keeps its size relative to what it points at and still lands exactly where it should.", label: "", use: "Never pin it to a fixed pixel size while everything around it zooms. A cursor that stays tiny while the button fills the screen looks pasted on." },
          {
            name: "Scale from the hotspot",
            hot: [
              ["default", 0.219, 0.102, "the tip"],
              ["pointer", 0.39, 0.14, "the fingertip"],
              ["text", 0.5, 0.5, "the middle"],
              ["crosshair", 0.5, 0.5, "the middle"],
              ["grab", 0.516, 0.609, "the palm"],
            ],
            pre: "First, what is a hotspot? Every cursor is a small picture, but only one pixel of it does the clicking. That pixel is the hotspot. On the arrow {cur:default} it is the very tip; on the pointing hand {cur:pointer}, the tip of the index finger; on the text beam {cur:text} and the crosshair, the middle; on the open hand {cur:grab}, the palm. Everything else is just drawing around it. The pink dots below mark each one.",
            note: "Every scale the cursor does, the press or a change of shape, pivots on the hotspot: the tip of the arrow, the fingertip of the hand. Scale from the middle instead, and the click point slides away while the cursor is pressing.",
            css: ".cursor {\n  transform-origin: 4px 2px;  /* the tip */\n  /* lets go softly */\n  transition: transform 260ms cubic-bezier(.22, 1, .36, 1);\n}\n.cursor.is-pressed {\n  transform: scale(.9);\n  transition: transform 80ms ease-out;  /* down fast */\n}",
            label: "",
            use: "Down to 90% in about 80 milliseconds, then let it go softly over about a quarter of a second, like a finger lifting.",
          },
        ],
        refs: [
          { title: "Stageshow", by: "Benji Taylor", url: "https://benji.org/stageshow", note: "Scripted product demos where the cursor is part of the stage, changes shape as it crosses into an element, and presses you can see." },
        ],
      },
      {
        chapter: "Between the moves",
        prose: true,
        lead: [
          "Movement is only half of it. The other half is what the cursor does when nothing is happening.",
        ],
        kinds: [
          { name: "Rest where it does no harm", path: "rest", note: "When the viewer should be reading, park the cursor off to the side, never on top of the text or the thing you want them to see. A cursor parked on a headline is a thumb on a photo.", label: "", use: "Park it there between the steps of a walkthrough, and any time text is animating in." },
          { name: "Keep it still when it is still", path: "still", note: "No idle jitter, no breathing, no drifting. A real hand at rest is at rest. That fake “alive” wobble only pulls the eye away from the product.", label: "", use: "Every pause, keep it dead still. Stillness is what makes the next move readable." },
          { name: "One small correction, rarely", path: "correct", note: "A tiny overshoot and correction now and then, a few pixels, feels human. Every move doing it? That just looks drunk.", label: "", use: "Once in a sequence at most, and save it for a long move to a small target." },
          { name: "Follow the eye, not the code", path: "eye", note: "Move to whatever the viewer should look at next, in the order they would look at it. If something updates somewhere else on the screen, let the cursor pause so the eye can travel there.", label: "", use: "Plan the cursor’s route like a camera move. What do you want them to see, and when?" },
        ],
      },
      {
        chapter: "One interaction, eight beats",
        prose: true,
        lead: [
          "Here is all of it in one small loop: a field, a question typed into it, and a button that clears it. Before you animate a single frame, storyboard it in eight beats. The first four bring the cursor in. The last four take it back out, because a loop is only finished when it ends where it began.",
        ],
        kinds: [
          { name: "Watch it all the way round", path: "whole", note: "Intent, contact, interest, action. Then input, reach, clear and return. Nearly every rule on this page is somewhere in these few seconds, so watch it a few times, once for each beat.", label: "", use: "Draw the eight frames first. If you cannot draw a beat, the viewer will feel it missing." },
          { name: "1. Intent", note: "The arrow heads for the field on a curve that dips, easing in and out. Nothing reacts yet, because nothing has been touched. The field has only been noticed.", label: "", use: "Start from rest and from outside the target, so the move has somewhere to come from." },
          { name: "2. Contact", note: "It crosses the edge and becomes the text beam {cur:text}, right there on the line, at full size. The field lifts a touch, with the same light shadow as everything else on the page: a hairline and a short, soft drop.", label: "", use: "Change shape exactly at the edge. Never give one element a deeper shadow than the page around it, or it looks pasted on." },
          { name: "3. Interest", note: "It presses. The text beam shrinks to engage and stays that small from then on. The outline blends from grey to the accent over about half a second instead of snapping, and the field dips about 1% and springs back.", label: "", use: "Blend colours, do not swap them. Keep zooms to a percent or two: a little bounce, not a jelly." },
          { name: "4. Action", note: "The field takes focus, the caret appears, and the cursor gets out of the way, the way your computer hides it the moment you start typing.", label: "", use: "Hide the cursor while the words arrive. Nobody watches a cursor while they read." },
          { name: "5. Input", note: "The words arrive the way a person types them: uneven gaps of about 60 to 200 milliseconds, a breath after each word, a hesitation before the hard one, and a rush on the word you already know. The clear button comes in with the first letter.", label: "", use: "Write the gaps out by hand once. Typing at a steady beat is a robot, every time." },
          { name: "6. Reach", note: "When the hand moves again, the cursor comes back where the work is: at the end of the words, just past the caret. Not wherever it was parked before the typing started. Then it travels on to the button, still the small text beam.", label: "", use: "Bring it back a few pixels past the caret, so it never covers it." },
          { name: "7. Clear", note: "Over the button it becomes the hand {cur:pointer}. It settles for 200 milliseconds, presses the middle down to 90% in 80 milliseconds, with the button going down on the very same frame, then lets go over about a quarter of a second. The text clears on the release, and the shadow under the hand tightens while it presses.", label: "", use: "Every click follows the same rules, even a tiny one on a tiny button." },
          { name: "8. Return", note: "The field relaxes, the arrow comes back, and it dips back out to exactly where it started. The last frame and the first frame are the same picture, so the loop never cuts.", label: "", use: "Put the first and last frames side by side before you export. They should match." },
        ],
        close: "Simply put: four beats in, four beats out. Bring it in, let it do the work, undo the work, and take it home.",
      },
      {
        chapter: "Finishing a product video",
        lead: [
          "A product video is where all of this gets judged the hardest. Motion designers will tell you the cursor is the most skipped detail in a SaaS animation, and the most obvious one when it is wrong. Here is the order to get it right.",
        ],
        kinds: [
          { name: "1. Choose the cursor first", cursor: "default", cursors: ["default", "pointer"], note: "Use the arrow and the hand people already know from their own computers, drawn as vectors so they stay sharp when the video is scaled. Make it a little bigger than life, around one and a half to two times, because most people will watch on a phone. A soft shadow lifts it off the interface.", label: "", use: "Pick one cursor style for the whole video, and please, never mix a Mac arrow with a Windows hand." },
          { name: "2. Fix the movement", path: "dip", note: "Everything from earlier on this page: curved paths, ease in and out, timing by distance. This is where most cursor animations fall apart, and where yours stops looking like a robot.", label: "", use: "Block out every move first, then go back and bend and ease each one." },
          { name: "3. Make the click a moment", path: "settle", note: "A click has three beats. The cursor slows down and lands. It presses, shrinking to about 90% of its size in about 80 milliseconds, pivoting on its tip. Then it lets go softly over about a quarter of a second. The button goes down on the exact same frame as the cursor.", label: "", use: "On every important click, add a small ring that spreads from the tip, so the eye catches it even in a busy scene." },
          { name: "4. The finishing layer", note: "Small things that sell the move without anyone noticing: a little motion blur on fast travel only, never while the cursor is slowing down or still; a shadow that stays put while the cursor presses, so the press reads as depth; and a cursor that is never the brightest thing on screen.", label: "", use: "Save these for last, once the movement and the clicks already feel right. Mind you, polish cannot rescue bad timing." },
          { name: "5. Optional: add depth to the click", path: "depth", note: "To sell a click even harder, a lot of motion designers fake a little 3D. As the cursor presses, it tips back in perspective, pivoting on its tip, as if a fingertip were pushing it into the screen, and its shadow tightens underneath. It lasts exactly as long as the press: about 80 milliseconds down, a quarter of a second back.", css: ".cursor {\n  transform-origin: 4px 2px;   /* the tip */\n  transition: transform 260ms cubic-bezier(.22, 1, .36, 1);\n}\n.cursor.is-pressed {\n  transform: perspective(160px) rotateX(24deg) scale(.92);\n  transition: transform 80ms ease-out;\n}", label: "", use: "Keep it subtle, and keep it for the clicks that matter. If the tilt reads as a flip, it is too much." },
          { name: "6. Let the scene answer", cursor: "pointer", note: "The best cursor animations are not a cursor moving over a picture. The interface reacts: buttons light up as the cursor passes, the arrow becomes a hand {cur:pointer} over links and a text beam {cur:text} over fields, a dragged card moves with the hand one to one, and menus open from the button that was pressed.", label: "", use: "Animate every hover and state change the cursor would trigger in the real product. That is what makes a video feel like the product, not a slideshow of it." },
        ],
        close: "Simply put: choose it, move it, click it, polish it, and make the screen answer it. Skip the polish if you must; never skip the answering.",
      },
      {
        chapter: "Custom cursors",
        prose: true,
        lead: [
          "Sometimes a custom cursor really does earn its place: a brush in a drawing tool, a branded moment on a campaign page, a magnifier over product photos. Here are a few sets people have drawn and shared freely. If you make your own, protect the basics.",
        ],
        gallery: [
          {
            name: "Phinger cursors",
            by: "Philipp Schaffrath",
            url: "https://github.com/phisch/phinger-cursors",
            licence: "CC BY-SA 4.0",
            hotNote: "the pink dots are the hotspots",
            files: [
              {
                file: "phinger-default.svg",
                label: "arrow",
                hot: [0.5, 0.5],
              },
              {
                file: "phinger-pointer.svg",
                label: "hand",
                hot: [13.5, 6.5],
              },
              {
                file: "phinger-text.svg",
                label: "text beam",
                hot: [15.5, 15.5],
              },
              {
                file: "phinger-grab.svg",
                label: "open hand",
                hot: [16.5, 19.5],
              },
            ],
          },
          {
            name: "Volantes cursors",
            by: "varlesh",
            url: "https://github.com/varlesh/volantes-cursors",
            licence: "GPL-2.0",
            files: [
              { file: "volantes-default.svg", label: "arrow" },
              { file: "volantes-pointer.svg", label: "hand" },
              { file: "volantes-text.svg", label: "text beam" },
              { file: "volantes-grab.svg", label: "open hand" },
            ],
          },
          {
            name: "Capitaine cursors",
            by: "Keefer Rourke",
            url: "https://github.com/keeferrourke/capitaine-cursors",
            licence: "LGPL-3.0",
            files: [
              { file: "capitaine-default.svg", label: "arrow" },
              { file: "capitaine-pointer.svg", label: "hand" },
              { file: "capitaine-text.svg", label: "text beam" },
              { file: "capitaine-grab.svg", label: "open hand" },
            ],
          },
        ],
        kinds: [
          { name: "Keep the hotspot honest", code: "cursor: url(brush.svg) 4 28, crosshair;", note: "The two numbers after the file are the hotspot, the exact pixel that does the clicking. Put it right where the tip of your drawing is, because a hotspot in the wrong place makes every single click miss. Here is how that looks:", label: "", use: "So always set the hotspot, and always end with a standard cursor as the fallback, like the crosshair there." },
          { name: "Do not follow with a lag", note: "Cursors that trail behind the pointer with a smooth delay look fancy in a shot, and in use they feel like dragging through honey. Precision dies.", label: "", use: "If something has to follow the pointer, keep the real cursor visible and on time, and let the follower be decoration." },
          { name: "Size, touch, motion", note: "Keep it between 16 and 32 pixels. Turn it off on touch devices, where it never shows anyway, and keep it calm for people who ask for reduced motion.", label: "", use: "Every custom cursor, every time. No exceptions." },
        ],
        refs: [
          { title: "How to make cursors (and other practical information about cursors)", by: "Kiunlo", url: "https://kiunlo.neocities.org/cursor-tutorial", note: "Drawing your own cursor files, static and animated, hotspots included." },
        ],
      },
      {
        chapter: "Directing an AI",
        lead: [
          "Left alone, AI will happily put cursor: pointer on everything, or forget cursors entirely, and animate your demo cursor in straight lines at one constant speed. So tell it the rules.",
        ],
        kinds: [
          { name: "For an interface", code: "Set cursors by what each element does:\npointer on links and clickable cards,\ntext on inputs, grab/grabbing on draggables,\nresize arrows on splitters, not-allowed on\ndisabled controls with a visible reason.\nChange exactly at the hit area. No custom cursors.\nCarets: the system bar in fields, coloured\nwith caret-color; block or underscore only\nfor terminals. Never hide or fake the caret.", note: "Name each state by its job, plus the edge rule.", label: "", use: "Now the AI stops guessing, and stops sprinkling pointer on everything." },
          { name: "For a demo", code: "Script the cursor like a human hand:\ndrawn at 1.5x, scaled with the UI,\ncurved paths (arc about 10% of the distance),\nease progress along the path (ease-in-out),\noptional: tip up to 8° forward while moving,\nupright at rest and when pressing,\n300ms short hops to 900ms long,\npause 200ms on the target, press its middle\nwith a press to 90% from the tip, rest off to the side\nwhile text animates. No idle jitter.\nThe UI must react: hovers, state changes\nand presses on the same frame as the cursor.\nStoryboard 8 beats: intent, contact, interest,\naction, input, reach, clear, return.\nText beam full size, shrinks on its click\nand stays small; hide it while typing.\nType with uneven 60-200ms gaps, a pause\nafter each word. Come back past the caret.\nBlend colours over 500ms, zoom 1-2% with\na small spring, shadows as light as the page.\nEnd the loop exactly where it began.", note: "Every number from this page, in one brief.", label: "", use: "Specific numbers beat “make it feel natural”, every single time." },
        ],
        close: "Simply put: in a demo, move like a hand. In an interface, change only to tell the truth, exactly where the truth starts.",
      },
    ],
  },
};
