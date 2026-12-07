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
    skill: { name: 'better-cursors', md: '/skills/better-cursors/SKILL.md', zip: '/skills/better-cursors.zip' },
    sections: [
      {
        chapter: 'The smallest thing on the screen does the most work',
        lead: [
          // the opening as the user rewrote it in Figma (AI for Designers cohort page, frame 268:242, 2026-12-07)
          'During UI animations, the cursor is the viewer’s tour guide, although UI changes could happen without it, whenever present, it directs the viewer’s gaze and set the general pace of the animation.',
          'Cursor movements have the power to make or break your animations.',
          // (2026-12-07) the states grid moved up, under the opening, at the user's request
          'First, what a cursor tells the person using it. Then the part nobody teaches: how it should move in a demo.',
        ],
      },
      {
        chapter: 'Why a cursor changes its state',
        lead: [
          'A cursor change is a promise made before the click. The hand appears and says “this does something”. The text beam says “you can type or select here”. The arrows say “you can drag this edge”. The circle with a line says “not right now”.',
          'It is the cheapest feedback in the whole interface. The person learns what a thing does without trying it, without reading a label, without risking a wrong click. That is why getting it wrong hurts: a cursor that promises a click on something that does nothing is a small lie, and people stop trusting the rest.',
        ],
      },
      {
        chapter: 'The states, and when each one appears',
        grid: true,   // drawn as a grid of tiles with a pane beside it (TypePage CursorGrid)
        lead: [
          'Pick a cursor to see what it says and when to use it. Each tile shows a drawing of the cursor, and hovering a tile changes your own pointer to the real one. You only name the state in CSS: the system draws it, so Windows and Linux people see their own versions of the same idea.',
        ],
        kinds: [
          { name: 'Default arrow', cursor: 'default', note: 'The resting state. Nothing special happens here.', label: 'When:', use: 'Everywhere that is not interactive. In app-like tools (editors, dashboards, desktop-style apps) many teams keep the arrow on buttons too, the way desktop apps do.' },
          { name: 'Pointer (the hand)', cursor: 'pointer', note: 'This takes you somewhere or does something on click.', label: 'When:', use: 'Links, always. Buttons, cards and tabs on websites, where people expect the hand. Pick one rule for buttons and keep it across the whole product.' },
          { name: 'Text beam', cursor: 'text', cursors: ['text', 'vertical-text'], note: 'You can type here, or select this text. It lies on its side over vertical writing.', label: 'When:', use: 'Inputs and text areas, and readable text people may want to copy. Never on a button label: it tells people the button is text.' },
          { name: 'Grab and grabbing', cursor: 'grab', cursors: ['grab', 'grabbing'], note: 'An open hand says “you can pick this up”. It closes into grabbing while held.', label: 'When:', use: 'Draggable cards, sliders’ tracks, canvases you can pan. Switch to grabbing on press, back to grab on release.' },
          { name: 'Move', cursor: 'move', note: 'Four arrows: this moves freely in any direction.', label: 'When:', use: 'Objects on a design canvas, windows, anything you reposition rather than pick up.' },
          { name: 'Resize', cursor: 'col-resize', cursors: ['col-resize', 'ew-resize', 'ns-resize', 'nwse-resize'], note: 'Arrows across a line or along an edge: this boundary can be dragged. There is one for every direction: a bar between columns or rows, side to side, up and down, and the two diagonals for corners. Each direction also has a one-way version for an edge that is already at its limit.', label: 'When:', use: 'Panel splitters, table columns, the corners and edges of a selected box. Match the arrow to the direction it actually moves.' },
          { name: 'Crosshair', cursor: 'crosshair', note: 'Precision. You are about to draw, pick or measure.', label: 'When:', use: 'Drawing tools, colour pickers, screenshot and crop selections.' },
          { name: 'Cell', cursor: 'cell', note: 'A thick plus: you are over a cell, or a set of cells, that can be selected.', label: 'When:', use: 'Spreadsheets and data grids, where a click selects the cell rather than placing a text cursor.' },
          { name: 'Progress', cursor: 'progress', note: 'Busy, but you can still work: the arrow with a small spinner at its foot.', label: 'When:', use: 'Something loads in the background and the screen is still usable. Prefer it to wait.' },
          { name: 'Wait', cursor: 'wait', note: 'Busy, and you cannot do anything until it finishes. macOS draws a spinning wheel; Windows draws a ring, and once drew an hourglass.', label: 'When:', use: 'Almost never on the web. If the whole screen is blocked, show a real loading state instead of only a spinner on the cursor.' },
          { name: 'Not allowed', cursor: 'not-allowed', note: 'You cannot do this right now: the arrow with a struck-through circle at its foot.', label: 'When:', use: 'A disabled control, or a drop target that will not accept what you are dragging. Pair it with a reason nearby: “Add a name first”.' },
          { name: 'Zoom in and out', cursor: 'zoom-in', cursors: ['zoom-in', 'zoom-out'], note: 'A magnifier with a plus or a minus: clicking changes the scale.', label: 'When:', use: 'Images that open larger, canvases in zoom mode. Switch to zoom-out once the thing is already large.' },
          { name: 'Copy and alias', cursor: 'copy', cursors: ['copy', 'alias'], note: 'Badges on the arrow while you drag: a green plus means dropping makes a copy, a curved arrow means it makes a shortcut to the original.', label: 'When:', use: 'Dragging with a modifier key held, or onto a target that copies or links instead of moving.' },
          { name: 'Help and context menu', cursor: 'help', cursors: ['help', 'context-menu'], note: 'A question mark means more information is here. The arrow with a small menu means a click opens options.', label: 'When:', use: 'Help on a “what is this?” term; context-menu where a menu is the only thing a click does.' },
        ],
        close: 'The cursor pictures: Bibata Modern by Abdulkaiz Khatri (GPL-3.0), a rounded set, in the colours people know: black with a white edge, and white hands with a black edge. Hover progress or wait to see them load.',
      },
      {
        chapter: 'When to change, and when to leave it alone',
        lead: [
          'Change exactly at the edge of what responds. The cursor should change the moment the pointer enters the area that will react, and change back the moment it leaves. If the hand shows over padding that does nothing, or the arrow stays over half of a card that is clickable, the promise is wrong.',
          'Change before the action, not after. The point is to warn. A cursor that only changes once the drag has started has told the person nothing.',
          'Change during the action when the action changes. Grab becomes grabbing on press. A resize arrow stays a resize arrow while dragging, even when the pointer slides off the edge, so the hand does not flicker between states.',
          'Never change for decoration. A custom cursor “because it looks cool” over a hero image is noise. Change means something, or it means nothing ever again.',
          'Do not fake states. A hand on something disabled, or a text beam on a button, breaks the one rule people rely on.',
          'Remember the people with no cursor at all. Touch screens have no hover, so a cursor change can be a hint, never the only one. Keyboard users need a visible focus ring for the same information.',
        ],
      },
      {
        // (2026-12-07, the user: "examples with the cursors interacting with actual components")
        chapter: 'Cursors meeting real components',
        lead: [
          'A cursor change only makes sense next to the thing that caused it. Here are the everyday ones, each with the component answering back, which is the half people forget.',
        ],
        kinds: [
          { name: 'A link', path: 'link', note: 'The arrow turns into the hand the moment it crosses onto the words, not before and not after. The link answers at the same instant: its colour changes and its underline firms up, so the cursor and the page agree.', label: 'Watch for:', use: 'The hand appearing over the gap between words, or over empty space beside the link. The clickable area and the hand should match exactly.' },
          { name: 'A text field', path: 'field', note: 'Over the box the arrow becomes the text beam, which says “you can type here”. One click and the field takes focus: the ring appears, the placeholder goes, the caret starts to blink and the words arrive.', label: 'Watch for:', use: 'The beam should cover the whole box, padding included, not just the line of text inside it.' },
          { name: 'A slider', path: 'slider', note: 'An open hand over the thumb says it can be picked up. On press the hand closes, and the thumb, the fill and the number all follow it one to one. On release the hand opens again.', label: 'Watch for:', use: 'The hand closing on the press, not on the first move, and the thumb never lagging behind the cursor.' },
          { name: 'A split view', path: 'split', note: 'On the divider between two panels the cursor becomes the column-resize arrows, and the divider lights up so it is clear what is about to move. Dragging reflows both panels live.', label: 'Watch for:', use: 'A hit area a few pixels wider than the visible line, so people do not have to hunt for it.' },
          { name: 'A disabled button', path: 'disabled', note: 'Hovering a button that cannot be pressed yet shows the not-allowed cursor, and the reason appears right beside it. The cursor says no; the words say why.', label: 'Watch for:', use: 'Never show not-allowed without a reason nearby. A no without a why is a dead end.' },
        ],
      },
      {
        chapter: 'How a cursor should move in demos',
        lead: [
          'Watch someone use a mouse or a trackpad. Their hand never travels in a ruler-straight line at one speed. The wrist pivots, so the path dips into a soft curve. The hand starts slowly, speeds up in the middle, and slows right down as it reaches the target, then it settles, then it clicks.',
          'A scripted cursor that slides in a straight line at constant speed is the uncanny valley of interfaces. Nobody can say what is wrong, everybody can feel it. These are the rules that fix it.',
        ],
        kinds: [
          { name: 'Travel in a dip, not a ruler line', path: 'dip', note: 'Bend every move into a gentle arc, as if the hand pivots at the wrist. Going right, the path dips a little below the straight line; going up, it bows a little to the side. Keep the bend shallow: about a tenth of the distance travelled.', label: 'Do it:', use: 'Every move longer than a short hop. A curve is the single cheapest way to make a scripted cursor feel human.' },
          { name: 'Slow out, fast through, slow in', path: 'ease', note: 'Ease in and ease out. The cursor leaves gently, does most of the distance in the middle, and brakes before it arrives. Linear motion at one speed reads as a machine.', label: 'Do it:', use: 'An ease-in-out curve on every move, with the slow end on the arrival: people aim when they are close.' },
          { name: 'Shape the speed, not just the path', path: 'speed', note: 'The path is where the cursor goes; the speed is how it gets there. Draw the path first, then shape its timing on its own: speed starts at zero, rises to a peak in the middle and falls back to zero on arrival. In After Effects that is the speed graph or time remapping on the move; in code, it is easing the progress along the path, not easing x and y separately.', label: 'Do it:', use: 'Ease the distance travelled along the curve. Then a curved move keeps its shape, and the acceleration feels like one push of the hand, not two separate slides.' },
          { name: 'Arrive, settle, then press', path: 'settle', note: 'Stop on the target for a beat before clicking: about 150 to 300 milliseconds. That pause is the viewer’s moment to see what is about to be pressed. Click on arrival and the eye misses it.', label: 'Do it:', use: 'Every click in a demo. Then show the press itself: shrink the cursor a touch, or let the button go down, for about 100 milliseconds.' },
          { name: 'Aim for the middle', path: 'middle', note: 'Press on the middle of the button, icon or card, a little above the centre if you like. Never the top edge, never a corner. A cursor that clicks the rim of a button looks like it nearly missed.', label: 'Do it:', use: 'Every press, even when the hand covers part of the label. People press the middle of things.' },
          { name: 'Time it by distance', path: 'distance', note: 'A short hop takes about 300 milliseconds, a trip across the screen about 700 to 900. Longer trips take longer, but not in proportion: the hand speeds up over distance. Never let one move drag past a second.', label: 'Do it:', use: 'Scale duration with distance, with a floor and a ceiling. Same speed for every move looks robotic.' },
        ],
        close: 'Simply put: curve it, shape its speed, settle it, press the middle, and if you like, let it face forward as it goes. Do that and your demo stops looking like a screen recording of a robot.',
      },
      {
        // (2026-12-07, the user) which way the cursor points while it travels: upright, turned fully to the path, and
        // the small lean in between (moved here from the rules above)
        chapter: 'Which way the cursor faces',
        lead: [
          'A cursor that travels has to point somewhere. There are two honest answers and one tempting wrong one, and the same arc shows all three.',
        ],
        kinds: [
          { name: 'Upright the whole way', path: 'upright', note: 'The arrow keeps the angle it has on your own screen from start to finish. This is what a real cursor does: the operating system never turns it, however you move the mouse. It is never wrong.', label: 'Use it for:', use: 'Any demo that should look exactly like the product on a real computer. When in doubt, this.' },
          { name: 'Turned to the path', path: 'spin', note: 'Motion tools offer to orient a layer along its path, so the arrow swings round to point tip first wherever it is heading: up the climb, down the fall, still pointing down when it lands. It reads as a paper plane or a game sprite, not a cursor, because no real cursor has ever turned.', label: 'Use it for:', use: 'Almost nothing in a product demo. Keep it for playful motion pieces where the arrow is a character, not a pointer.' },
          { name: 'The middle ground: a slight lean', path: 'orient', note: 'An option, not a rule. A cursor can travel upright the whole way and look perfectly human. If you want it to feel like it is heading somewhere, let it face forward: tip it a few degrees towards where it is going while it moves fast, then let it settle back upright as it slows to land. Motion tools can turn an arrow to point fully along its path; a real cursor never does that, so keep only a hint of it. The tilt follows speed: no speed, no tilt.', label: 'If you use it:', use: 'Cap it at about 8 degrees, pivot it on the tip, and keep it upright whenever it is still or pressing. If anyone notices the rotation, it is too much.' },
        ],
        close: 'Simply put: upright is always right, a hint of lean is a choice, and a cursor that spins to face its path has stopped being a cursor.',
      },
      {
        chapter: 'What a hand does between the moves',
        lead: [
          'Movement is half of it. The other half is what the cursor does when nothing is happening.',
        ],
        kinds: [
          { name: 'Rest where it does no harm', note: 'When the viewer should read, park the cursor off to the side, never on top of the text or the thing you want them to see. A cursor parked on a headline is a thumb on a photo.', label: 'Do it:', use: 'Between steps of a walkthrough, and while text animates in.' },
          { name: 'Keep it still when it is still', note: 'No idle jitter, no breathing, no drifting. A real hand at rest is at rest. Fake “alive” wobble only draws the eye away from the product.', label: 'Do it:', use: 'Every pause. Stillness is what makes the next move readable.' },
          { name: 'One small correction, rarely', note: 'A tiny overshoot and correction now and then, a few pixels, feels human. Every move doing it feels drunk.', label: 'Do it:', use: 'At most once in a sequence, on a long move to a small target.' },
          { name: 'Follow the eye, not the code', note: 'Move to what the viewer should look at next, in the order they would look at it. If the product updates somewhere else on the screen, let the cursor pause so the eye can travel there.', label: 'Do it:', use: 'Plan the cursor’s route like a camera move: what do we want them to see, and when.' },
        ],
      },
      {
        // lessons for product videos (the user, 2026-12-06, after House of Mation's "The Right Way to Animate Cursor for
        // SaaS Animations": its steps are choose the cursor, fix the movement, the click, extra polish, 2D to 3D, and
        // interactivity; the 3D step left out at the user's request). Written as our own rules for those steps.
        chapter: 'Making it feel finished in a product video',
        lead: [
          'A product video is where all of this gets judged hardest. Motion designers will tell you the cursor is the most skipped detail in a SaaS animation, and the most visible one when it is wrong. Here is the order to get it right.',
        ],
        kinds: [
          { name: '1. Choose the cursor first', cursor: 'default', cursors: ['default', 'pointer'], note: 'Use the arrow and the hand people already know from their own computer, drawn as vectors so they stay sharp when the video is scaled. Make it a little bigger than life, around one and a half to two times, because most people will watch on a phone. A soft shadow lifts it off the interface.', label: 'Do it:', use: 'Pick one cursor style for the whole video and never mix a Mac arrow with a Windows hand.' },
          { name: '2. Fix the movement', path: 'dip', note: 'Everything from the start of this page: curved paths, ease in and out, timing by distance. This is where most cursor animations fall down, and where yours stops looking like a robot.', label: 'Do it:', use: 'Block every move first, then go back and bend and ease each one.' },
          { name: '3. Make the click a moment', path: 'settle', note: 'A click has three beats. The cursor slows and lands. It presses: it shrinks a little, around 85% of its size, in about 80 milliseconds. Then it lets go and comes back to full size, a touch past it, and settles. The button goes down on the very same frame the cursor does.', label: 'Do it:', use: 'Add a small ring that spreads from the tip on every important click, so the eye catches it even in a busy scene.' },
          { name: '4. The finishing layer', note: 'Small things that sell the move without anyone noticing them: a little motion blur on fast travel only, never while the cursor is slowing or still; the shadow that stays put while the cursor presses, so the press reads as depth; a cursor that is never the brightest thing on screen.', label: 'Do it:', use: 'Add these last, after the movement and the clicks already feel right. Polish cannot rescue bad timing.' },
          { name: '5. Let the scene answer', cursor: 'pointer', note: 'The best cursor animations are not a cursor moving over a picture. The interface reacts: buttons light up as the cursor passes, the arrow becomes a hand over links and a text beam over fields, a dragged card moves with the hand one to one, a menu opens from the button that was pressed.', label: 'Do it:', use: 'Animate every hover and state change the cursor would trigger in the real product. That is what makes a video feel like the product, not a slideshow of it.' },
        ],
        close: 'Simply put: choose it, move it, click it, polish it, and make the screen answer it. Skip the polish if you must; never skip the answering.',
      },
      {
        chapter: 'Custom cursors without the pain',
        lead: [
          'Sometimes a custom cursor earns its place: a drawing tool’s brush, a branded moment on a campaign page, a magnifier over product photos. If you make one, protect the basics.',
        ],
        kinds: [
          { name: 'Keep the hotspot honest', code: 'cursor: url(brush.svg) 4 28, crosshair;', note: 'The two numbers are the hotspot: the exact pixel that clicks. Put it where the tip of your drawing is. A hotspot in the wrong place makes every click miss.', label: 'Rule:', use: 'Always set the hotspot, always end with a standard fallback.' },
          { name: 'Do not follow with a lag', note: 'Cursors that trail behind the pointer with a smooth delay look fancy in a shot and feel like dragging through honey in use. Precision dies.', label: 'Rule:', use: 'If something follows the pointer, keep the real cursor visible and on time, and let the follower be decoration.' },
          { name: 'Size, touch, motion', note: 'Keep it 16 to 32 pixels. Turn it off on touch devices, where it never shows anyway, and keep it calm for people who ask for reduced motion.', label: 'Rule:', use: 'Every custom cursor, every time.' },
        ],
        refs: [
          { title: 'How to make cursors (and other practical information about cursors)', by: 'Kiunlo', url: 'https://kiunlo.neocities.org/cursor-tutorial', note: 'Drawing your own cursor files, static and animated, hotspots included.' },
        ],
      },
      {
        chapter: 'Directing an AI on cursors',
        lead: [
          'AI will happily put cursor: pointer on everything, or forget cursors entirely, and animate a demo cursor in straight lines at constant speed. Tell it the rules.',
        ],
        kinds: [
          { name: 'For an interface', code: 'Set cursors by what each element does:\npointer on links and clickable cards,\ntext on inputs, grab/grabbing on draggables,\nresize arrows on splitters, not-allowed on\ndisabled controls with a visible reason.\nChange exactly at the hit area. No custom cursors.', note: 'Name each state by job, and the edge rule.', label: 'Why it works:', use: 'The AI stops guessing and stops sprinkling pointer on everything.' },
          { name: 'For a demo', code: 'Script the cursor like a human hand:\ncurved paths (arc about 10% of the distance),\nease progress along the path (ease-in-out),\noptional: tip up to 8° forward while moving,\nupright at rest and when pressing,\n300ms short hops to 900ms long,\npause 200ms on the target, press its middle\nwith a 100ms press, rest off to the side\nwhile text animates. No idle jitter.\nThe UI must react: hovers, state changes\nand presses on the same frame as the cursor.', note: 'Every number from this page, in one brief.', label: 'Why it works:', use: 'Specific numbers beat “make it feel natural”, every single time.' },
        ],
        close: 'Simply put: in a demo, move like a hand. In an interface, change only to tell the truth, exactly where the truth starts.',
      },
    ],
  },
};
