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
};
