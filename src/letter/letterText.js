import { SELAR } from '../register/copy.js';

/* The letter's words, shared by the page where someone writes it (/letter) and the page their employer reads it on
   (/letter/for/<name>). From Paul, about the person who asks for it (the user, 2026-12-04). */

export const SUBJECT = 'Request to join Design Tales 3.0: Building Better Software with AI';

// the six topics, one line each in the article's terms (src/timeline/timeline.js holds the same scope)
export const SCOPE = [
  ['Prompt Engineering', 'detailed prompts and the right context, so AI follows a design direction'],
  ['Design Systems with AI', 'systems built for human and agent team members, for consistent results and less clean-up'],
  ['Product Life Cycle', 'taking a product from idea to shipped: user feedback, integrations, deployment, Git, pricing and data'],
  ['AI Literacy', 'how agents, tokens, skills, MCPs and SDKs work, where their limits lie, and building products with AI inside them'],
  ['UI Motion and Presenting Work', 'meaningful animation, and presenting design decisions so their value is clear'],
  ['Design Better with AI', 'AI across research, ideation, prototyping and delivery, and what good design is'],
];

// the letter as paragraphs; `forReader` drops the registration link and sign-off line the reader's page shows as a button
export function letterParts(name, { boss = '', forReader = false } = {}) {
  const who = (name || '').trim() || '[your name]';
  const first = who.split(/\s+/)[0];
  const to = (boss || '').trim();
  return [
    to ? `Hello ${to},` : 'Hello,',
    `I’m Paul Elite, and I run Design Tales, a live cohort on building better software with AI for designers, developers and anyone else who works on the product interface. ${who} would like to join Design Tales 3.0 this December, and I’m writing to ask whether your company could cover the fee.`,
    ['Over the two weeks we cover six topics:', ...SCOPE.map(([a, b]) => `- ${a}: ${b}`)].join('\n'),
    `Whether ${first} designs, codes or does a bit of both, they will come back able to bring AI into their everyday work, from research and prototyping through to building and shipping, with workflows the rest of the team can pick up too.`,
    'The time: six live online sessions from Wednesday 9 to Sunday 20 December 2026. Wednesdays are theory classes; on Saturdays and Sundays we build products live in session.',
    forReader
      ? 'The fee is $80, or ₦100,000, and early access is 33% off until Sunday 6 December 2026.'
      : `The fee is $80, or ₦100,000, and early access is 33% off until Sunday 6 December 2026. Registration is here: ${SELAR}.`,
    'The full programme is at https://cohort.paulelite.com. If you have any questions, I’m happy to answer them.',
    'Kind regards,\nPaul Elite\nDesign Tales · cohort.paulelite.com',
  ];
}

// the reader's link: the student's name, then (if given) the boss's, as path parts with spaces as "+"
// (/letter/for/Ada+Balogun/Tolu+Adeyemi); read back with namesFromPath
const part = (v) => encodeURIComponent(v.trim().replace(/\s+/g, ' ')).replace(/%20/g, '+');
export const linkFor = (name, boss = '') => `${location.origin}/letter/for/${part(name)}${boss.trim() ? `/${part(boss)}` : ''}`;
const unpart = (v) => {
  // decode first, then read every "+" as a space: the address may arrive with the + already escaped as %2B
  try { return decodeURIComponent(v || '').replace(/\+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80); } catch { return ''; }
};
export const namesFromPath = (path) => {
  const [name, boss] = path.replace(/^\/letter\/for\//, '').split('/');
  return { name: unpart(name), boss: unpart(boss) };
};
