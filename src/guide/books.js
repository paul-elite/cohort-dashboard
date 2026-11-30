/* The cohort's six handbooks (the user, 2026-11-30: "there should be 6 handbooks on the cohort home, one of them
   should be about building design systems"). One per part of the course. `load` brings in the handbook's words
   only when its page is opened; the home page uses the short details here. */
export const BOOKS = [
  { slug: 'typography', paths: ['/typography', '/type'], name: 'Directing Type', line: 'Typography for building with AI, with four cheat sheets.', card: { title: 'better typography', line: 'Most AI-made UI looks the same, and the type is usually why. Learn the few choices that fix it, and how to get an AI to make them.' }, glyph: 'Aa', toc: ['The paragraph', 'Scale', 'Rhythm', 'Details'], load: () => import('./typography.js') },
  { slug: 'design-systems', paths: ['/design-systems'], name: 'Building Design Systems', line: 'An agent-first system: structure, tokens, components and the rules an AI follows.', glyph: '{ }', toc: ['Source of truth', 'Structure', 'Tokens', 'Guardrails'], load: () => import('./design-systems.js') },
  { slug: 'designing-with-ai', paths: ['/designing-with-ai'], name: 'Designing with AI', line: 'Research, directions, briefs, and judging what comes back.', glyph: '✳', toc: ['Research', 'Directions', 'Briefs', 'Judging'], load: () => import('./designing-with-ai.js') },
  { slug: 'figma-to-live', paths: ['/figma-to-live'], name: 'From Figma to Live', line: 'Turning a Figma file into a deployed site with AI coding tools.', glyph: '↗', toc: ['The map', 'From the file', 'When it breaks', 'Shipping'], load: () => import('./figma-to-live.js') },
  { slug: 'automations', paths: ['/automations'], name: 'Automations and Agents', line: 'Handing the repetitive to workflows and agents, safely.', glyph: '⟳', toc: ['What to automate', 'Workflows', 'Agents', 'A person in the loop'], load: () => import('./automations.js') },
  { slug: 'getting-paid', paths: ['/getting-paid'], name: 'Getting Paid', line: 'Positioning, outreach, proposals and pricing a service.', glyph: '₦', toc: ['Positioning', 'Finding clients', 'Proposals', 'Pricing'], load: () => import('./getting-paid.js') },
];
export const bookAt = (path) => BOOKS.find((b) => b.paths.includes(path));
