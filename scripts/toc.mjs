// Writes src/guide/toc.js: each handbook's chapters and their word counts, for the table of contents on the
// front page (the user, 2026-11-30, after makingsoftware.com's). Runs before every build, so the counts follow
// the words. Counts the reading text: paragraphs, headings, lists, tables, pulls and prompts (not code).
import { writeFileSync } from 'node:fs';
const books = [['typography', 'Directing Type'], ['design-systems', 'Building Design Systems'], ['designing-with-ai', 'Designing with AI'], ['figma-to-live', 'From Figma to Live'], ['automations', 'Automations and Agents'], ['getting-paid', 'Getting Paid']];
const words = (s) => (s.match(/[A-Za-z0-9’'][A-Za-z0-9’'.-]*/g) || []).length;
const textOf = (b) => [b.p, b.h, b.pull, b.fix, b.caption, ...(b.list || []), ...(b.table ? [b.table.head, ...b.table.rows].flat() : [])].filter(Boolean).join(' ');
const out = [];
for (const [slug, name] of books) {
  const { CHAPTERS } = await import(`../src/guide/${slug}.js`);
  out.push({ slug, name, chapters: CHAPTERS.map((c) => ({ id: c.id, title: c.nav, words: words(c.title + ' ' + c.blocks.map(textOf).join(' ')) })) });
}
writeFileSync(new URL('../src/guide/toc.js', import.meta.url), `// Made by scripts/toc.mjs before each build. Don't edit by hand.\nexport const TOC = ${JSON.stringify(out, null, 1)};\n`);
console.log('toc:', out.map((b) => `${b.slug} ${b.chapters.length} chapters, ${b.chapters.reduce((s, c) => s + c.words, 0)} words`).join(' · '));
