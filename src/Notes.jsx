import React from 'react';
import { Block } from './Workspace.jsx';

/* Class notes inside the dashboard (2026-12-09: "classnotes, should open in the dashboard without loggin in").
   Open to anyone with the link: the slides are shown as images, so they read on a phone too, with the PDF to keep.
   Add a class by adding an entry here and its slides under public/guides/<dir>/01.jpg… */
export const NOTES = {
  'day-1': {
    title: 'AI Literacy',
    date: 'Wednesday 9 December 2026',
    lead: 'Models, tokens, context, memory, harnesses, agents, tools, skills, APIs, servers, SDKs and MCP: what each one means, and how they fit together.',
    pdf: '/guides/day-1-ai-literacy-class-notes.pdf',
    dir: '/guides/day-1/',
    slides: 21,
  },
  'day-2': {
    title: 'Design Systems with AI',
    date: 'Saturday 12 December 2026',
    lead: 'Building a design system that agents can use as well as people: code as the source of truth, structure, naming, props, composition, tokens and variables, the index, the skill, lint rules and checking the result.',
    pdf: '/guides/day-2-design-systems-class-notes.pdf',
    dir: '/guides/day-2/',
    slides: 18,
  },
  'day-3': {
    title: 'Prompt Engineering',
    date: 'Sunday 13 December 2026',
    lead: 'What a good prompt is made of, and the techniques that make answers better: examples, step-by-step reasoning, chaining, exploring options, grounding, tools, and the limits, prompt injection included.',
    pdf: '/guides/day-3-prompt-engineering-class-notes.pdf',
    dir: '/guides/day-3/',
    slides: 16,
  },
  'day-4': {
    title: 'Product Life Cycle: Build What Ships',
    date: 'Wednesday 16 December 2026',
    lead: 'Telling what is good and building around feedback, shipping small, Git and deployments, integrations, data, the numbers worth watching, pricing, and the steady work that keeps a product alive after launch.',
    pdf: '/guides/day-4-product-life-cycle-class-notes.pdf',
    dir: '/guides/day-4/',
    slides: 16,
  },
  // a companion to Day 4's pricing slide (the user, 2026-12-16: "lets have notes on the figma and on the cohort on how
  // to price software products"); content in scripts/notes/day-4-pricing.json, shared with the Figma page
  'day-4-pricing': {
    day: 4,
    title: 'Pricing Software',
    date: 'Wednesday 16 December 2026',
    lead: 'How to put a price on a software product: what it costs you, what it is worth to them, pricing models, free plans and trials, tiers, AI costs, naira and dollars, the pricing page, and raising prices without losing people.',
    pdf: '/guides/day-4-pricing-software-class-notes.pdf',
    dir: '/guides/day-4-pricing/',
    slides: 16,
  },
  // not tied to a class day (2026-12-24): content in scripts/notes/blend-modes.json; the demos are real CSS blending
  'blend-modes': {
    title: 'Blend Modes',
    date: 'Thursday 24 December 2026',
    lead: 'What a blend mode does to the layers under it, the five families and the colour each one ignores, which to reach for and when, and how they behave in Figma and on the web.',
    pdf: '/guides/blend-modes-class-notes.pdf',
    dir: '/guides/blend-modes/',
    slides: 15,
  },
};

export default function Notes({ slug }) {
  const n = NOTES[slug];
  if (!n) return <Block id="blk-notes" title="Class notes" desc="There are no notes at this address. They may have moved." />;
  const pages = Array.from({ length: n.slides }, (_, i) => `${n.dir}${String(i).padStart(2, '0')}.jpg`);
  const day = n.day ?? /^day-(\d+)$/.exec(slug)?.[1];
  // the title as the slides' cover sets it (the user, 2026-12-14: "the title of this and every other note should be
  // in the prominent style and layout"): the title large with nothing above it (2026-12-21), then what it covers
  return (
    <section className="ws-block wide notes" aria-labelledby="blk-notes">
      <header className="notes-head">
        <h1 id="blk-notes" className="notes-title">{n.title}</h1>
        <p className="notes-lead">{n.lead}</p>
      </header>
      <div className="notes-actions">
        <a className="ws-btn primary" href={n.pdf} download>Download PDF</a>
        <a className="ws-btn" href={n.pdf} target="_blank" rel="noreferrer">Open PDF</a>
        <span className="notes-count">{[`${n.slides} slides`, day && `Day ${day}`, n.date].filter(Boolean).join(' · ')}</span>
      </div>
      <ol className="notes-slides">
        {pages.map((src, i) => (
          <li key={src}>
            <img src={src} alt={`${n.title}, slide ${i + 1} of ${n.slides}`} width="1920" height="1080" loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />
          </li>
        ))}
      </ol>
    </section>
  );
}
