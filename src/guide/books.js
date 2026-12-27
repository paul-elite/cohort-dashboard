/* The cohort's six handbooks (the user, 2026-11-30: "there should be 6 handbooks on the cohort home, one of them
   should be about building design systems"). One per part of the course. `load` brings in the handbook's words
   only when its page is opened; the home page uses the short details here. */
// the paid guides (2026-12-14) come from the Worker (worker/publication.js), whole or as a preview, so their words
// aren't in the page's code; `locked` and `reader` say what this reader may see
const remote = (slug) => () => fetch('/api/guide/' + slug, { credentials: 'same-origin' }).then((r) => r.json()).then((j) => { if (!j.data) throw new Error('guide'); return j.data; });
export const BOOKS = [
  { slug: 'typography', empty: true, paths: ['/typography', '/type'], name: 'Directing Type', line: 'Typography for building with AI, with four cheat sheets.', card: { title: 'better typography', line: 'Most AI-made UI looks the same, and the type is usually why. Learn the few choices that fix it, and how to get an AI to make them.' }, glyph: 'Aa', toc: ['The paragraph', 'Scale', 'Rhythm', 'Details'], load: () => import('./typography.js') },
  { slug: 'design-systems', paths: ['/design-systems'], name: 'Building Design Systems', line: 'An agent-first system: structure, tokens, components and the rules an AI follows.', glyph: '{ }', toc: ['Source of truth', 'Structure', 'Tokens', 'Guardrails'], load: remote('design-systems') },
  { slug: 'designing-with-ai', paths: ['/designing-with-ai'], name: 'Designing with AI', line: 'Research, directions, briefs, and judging what comes back.', glyph: '✳', toc: ['Research', 'Directions', 'Briefs', 'Judging'], load: remote('designing-with-ai') },
  { slug: 'figma-to-live', paths: ['/figma-to-live'], name: 'From Figma to Live', line: 'Turning a Figma file into a deployed site with AI coding tools.', glyph: '↗', toc: ['The map', 'From the file', 'When it breaks', 'Shipping'], load: remote('figma-to-live') },
  { slug: 'automations', paths: ['/automations'], name: 'Automations and Agents', line: 'Handing the repetitive to workflows and agents, safely.', glyph: '⟳', toc: ['What to automate', 'Workflows', 'Agents', 'A person in the loop'], load: remote('automations') },
  { slug: 'getting-paid', paths: ['/getting-paid'], name: 'Getting Paid', line: 'Positioning, outreach, proposals and pricing a service.', glyph: '₦', toc: ['Positioning', 'Finding clients', 'Proposals', 'Pricing'], load: remote('getting-paid') },
  // Not one of the six course handbooks: shared as a file on the DesignTales dashboard (2026-12-03), so `listed: false`
  // keeps it off the front page's cards.
  { slug: 'ai-literacy', paths: ['/ai-literacy'], name: 'AI Literacy', line: 'The basic words around AI, in plain language.', glyph: 'Ai', toc: ['The basics', 'Talking to a model', 'When it gets it wrong', 'Models that do things'], listed: false, load: remote('ai-literacy') },
  // two more shared files (the user, 2026-12-04: "lets add a resource on color too and another on motion"), empty for
  // now ("we are just about to start filling them"): their pages show only the title (TypePage)
  { slug: 'color', paths: ['/color', '/colour'], name: 'Color', line: 'Colour for building with AI.', glyph: '◐', toc: [], listed: false, empty: true, load: () => Promise.resolve({}) },
  { slug: 'motion', paths: ['/motion'], name: 'Motion', line: 'Motion for building with AI.', glyph: '↝', toc: [], listed: false, empty: true, load: () => Promise.resolve({}) },
  // written in full from the Day 3 class on 2026-12-14 (src/guide/prompt-engineering.js). A Prompt Engineering file beside Design Systems (the user, 2026-12-06: "add the other two topics that are not yet
  // present" to the resources), empty for now like Color and Motion
  { slug: 'prompt-engineering', paths: ['/prompt-engineering'], name: 'Prompt Engineering', line: 'How to ask a model for exactly what you need, technique by technique.', glyph: '>_', toc: ['What it is', 'Anatomy', 'Techniques', 'Limits'], listed: false, load: remote('prompt-engineering') },
  // a free, illustrated setup guide (the user, 2026-12-15: "write a guide on how to set up claude on vscode with
  // screenshots, update this on the cohort"). Free, so its words ship with the page like Directing Type's.
  // both ways in one article with a switch (the user, 2026-12-16: "let the two modes be in one article and a means to switch")
  { slug: 'claude-code', paths: ['/claude-code', '/claude-vscode', '/claude-in-vscode', '/claude-terminal', '/claude-code-terminal'], name: 'Claude Code in VS Code', line: 'Use Claude Code in VS Code as a chat panel or in the terminal, step by step, with screenshots.', glyph: '✳', toc: ['Chat panel', 'Terminal', 'First request', 'Review the change'], listed: false, load: () => import('./claude-code.js') },
  // Binary Shape Operators (2026-12-24): the Substack essay of 11 Sep 2025, rewritten as an article here. Free and unlisted.
  { slug: 'shape-operators', paths: ['/shape-operators', '/binary-shape-operators', '/binary-shape-operators-for-designers'], name: 'Binary Shape Operators', line: 'The secret geometry behind your favourite icons: shape operators and pathfinders.', glyph: '◗', toc: ['What it is', 'Pathfinders', 'Set theory', 'The four operators'], listed: false, load: () => import('./shape-operators.js') },
  // Shape Building (2026-12-27): the practical follow-on to Binary Shape Operators, built from that essay. Free and unlisted.
  { slug: 'shape-building', paths: ['/shape-building'], name: 'Shape Building', line: 'How icons are really made: see the pieces, add, then cut, with seven builds to copy.', glyph: '◔', toc: ['Build, don’t draw', 'The four moves', 'Seven builds', 'Keep it live'], listed: false, load: () => import('./shape-building.js') },
  // Blend Modes (2026-12-24): first class-notes slides, then an article the same day. Free and unlisted.
  { slug: 'blend-modes', paths: ['/blend-modes'], name: 'Blend Modes', line: 'What blend modes do, the five families, and which to use when, with live examples.', glyph: '◑', toc: ['What it is', 'Five families', 'Which one, when', 'What goes wrong'], listed: false, load: () => import('./blend-modes.js') },
  // Better Cursors (2026-12-06): a free shared book, first in the resources; written in full (guide/intros.js cursors)
  { slug: 'cursors', paths: ['/cursors', '/better-cursors'], name: 'Better Cursors', line: 'How cursors should move in demos, and when they should change.', glyph: '↖', toc: [], listed: false, empty: true, load: () => Promise.resolve({}) },
];
export const bookAt = (path) => BOOKS.find((b) => b.paths.includes(path));
