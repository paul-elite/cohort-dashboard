/* "Designing with AI": one of the cohort's six handbooks (2026-11-30). Same shape as typography.js. */

export const GUIDE = {
  name: 'Designing with AI',
  kicker: 'A handbook on research, direction and briefs',
  title: 'The model can draw anything. Your job is to know what is worth drawing.',
  lead: 'Six chapters on using AI where design actually starts: understanding the problem, exploring directions, writing briefs a model can act on, and judging what comes back.',
  by: 'Paul Elite',
};

export const CHAPTERS = [
  {
    id: 'role',
    nav: 'Your role now',
    keys: ['taste', 'judgement'],
    title: 'What changes, and what doesn’t',
    blocks: [
      { p: 'AI has made making cheap. A layout, an icon set, ten versions of a hero section: each takes seconds. What it hasn’t made cheap is knowing which of the ten is right, and why.' },
      { p: 'So the work moves. Less of it is pushing pixels; more of it is framing the problem, setting the direction, and editing. The designers who do well with AI are the ones with clear taste and the words to explain it.' },
      { pull: 'AI gives you options. Design is still the act of choosing.' },
      { list: ['Use AI for volume: variations, first drafts, research summaries, copy alternatives.', 'Keep for yourself: the problem, the direction, the final call, and anything you would have to defend.'] },
    ],
  },
  {
    id: 'research',
    nav: 'Research',
    keys: ['synthesis', 'sources'],
    title: 'Research: faster, if you check it',
    blocks: [
      { p: 'AI is good at the first pass of research: summarising a market, listing competitors, drafting interview questions, sorting a pile of notes into themes. It is bad at telling you when it doesn’t know. It will fill a gap with something that sounds right.' },
      { list: ['Ask for sources, then open them. A claim without a link is a guess.', 'Give it your own material: interview notes, support tickets, reviews. Synthesis of real data beats a summary of the internet.', 'Ask it to argue against its own conclusion. The weak points show up fast.'] },
      { table: { head: ['Good use', 'Risky use'], rows: [
        ['Grouping 40 interview notes into themes', 'Inventing what users want'],
        ['Drafting a discussion guide', 'Replacing the interviews'],
        ['Listing competitors to look at', 'Describing their features without checking'],
      ] } },
      { fix: 'Here are my interview notes. Group them into themes, quote the notes that support each theme, flag any theme supported by only one person, and list the three questions I should ask in the next round. Don’t add anything that isn’t in the notes.' },
    ],
  },
  {
    id: 'directions',
    nav: 'Exploring directions',
    keys: ['divergent'],
    title: 'Exploring directions without drowning',
    blocks: [
      { p: 'The trap with AI exploration is quantity. Fifty moodboards are no more useful than five if you can’t say what separates them. Explore on purpose: decide the axes first, then ask for variations along them.' },
      { list: ['Pick two or three axes: playful to serious, dense to airy, warm to cool.', 'Ask for one direction at each corner, not fifty at random.', 'Name each direction in a few words, so you can talk about it.', 'Kill directions quickly. Keep a reason for each one you drop.'] },
      { pull: 'Variation is only useful when you can say what is varying.' },
      { fix: 'Give me four visual directions for this product, one for each corner of two axes: calm to energetic, and minimal to expressive. For each, describe the type, colour, layout and one signature detail in five lines, and name it in three words. No images yet.' },
    ],
  },
  {
    id: 'briefs',
    nav: 'Briefs and context',
    keys: ['context', 'constraints'],
    title: 'Briefs a model can act on',
    blocks: [
      { p: 'Most bad AI output is a bad brief. “Design a dashboard” gets you the average dashboard. A good brief gives the model what a good designer would ask for: who it is for, what they’re trying to do, what must be there, and what to avoid.' },
      { table: { head: ['Part', 'What to give'], rows: [
        ['Who', 'The person using it, and the moment they’re in'],
        ['Job', 'What they need to get done on this screen'],
        ['Content', 'Real content, or realistic content. Never lorem ipsum'],
        ['Constraints', 'Brand, tokens, platform, accessibility'],
        ['Avoid', 'The clichés you already know you don’t want'],
      ] } },
      { p: 'Context beats cleverness. Paste the brand guide, the design tokens, a screenshot of the screen next to this one. A model with context makes fewer decisions you’ll have to undo.' },
      { code: `Who: a shop owner checking yesterday's sales on their phone, between customers.
Job: see whether yesterday was better or worse than usual, in five seconds.
Content: total sales, number of orders, the top 3 products, compared with the same day last week.
Constraints: our tokens (attached), mobile first, one hand, text at least 16px.
Avoid: charts that need a legend, more than one accent colour, cards inside cards.` },
    ],
  },
  {
    id: 'figma',
    nav: 'AI inside Figma',
    keys: ['Figma MCP'],
    title: 'AI inside Figma, and out of it',
    blocks: [
      { p: 'AI now works on both sides of Figma. Inside it, plugins and Figma’s own AI features can rename layers, fill real content, generate variations and draft first layouts. Out of it, Figma MCP lets coding tools read your file: its frames, variables and components.' },
      { p: 'Both work better on a tidy file. Named layers, auto layout, variables instead of raw values and components instead of copies are no longer housekeeping: they are what the AI reads.' },
      { list: ['Rename layers before you hand a file to an AI. “Frame 482” tells it nothing.', 'Use variables for colour and spacing, so the values carry their meaning.', 'Keep one frame per screen state, labelled: empty, loading, error, full.'] },
    ],
  },
  {
    id: 'judging',
    nav: 'Judging the result',
    keys: ['checklist'],
    title: 'Judging what comes back',
    blocks: [
      { p: 'AI output is persuasive. It looks finished, so it is easy to accept. Slow down and check it the way you’d check a junior designer’s work: against the brief, not against your first impression.' },
      { list: ['Does it do the job in the brief, for the person in the brief?', 'Is the hierarchy right: does the eye land on the most important thing first?', 'Is the content real, and does it fit when it is long, short or missing?', 'Does it use the system, or did it invent new colours and sizes?', 'Would it still work for someone using a keyboard or a screen reader?'] },
      { pull: 'If you can’t say why it’s good, it isn’t finished yet.' },
      { fix: 'Review this design against the brief below. For each point in the brief, say whether the design meets it and why. Then list anything that looks generic, anything that ignores our tokens, and the single change that would most improve it.' },
    ],
  },
];
