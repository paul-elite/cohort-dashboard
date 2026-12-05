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
};
