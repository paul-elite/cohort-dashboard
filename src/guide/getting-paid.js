/* "Getting Paid": one of the cohort's six handbooks (2026-11-30). Same shape as typography.js. */

export const GUIDE = {
  name: 'Getting Paid',
  kicker: 'A handbook on positioning, outreach and proposals',
  title: 'New skills don’t pay for themselves. Someone has to know you have them.',
  lead: 'Six chapters on turning what you can now do into work: positioning, research, outreach, proposals, pricing, and packaging a skill as a service.',
  by: 'Paul Elite',
};

export const CHAPTERS = [
  {
    id: 'position',
    nav: 'Positioning',
    keys: ['positioning', 'specific'],
    title: 'Say what you do in one line',
    blocks: [
      { p: 'Positioning is the answer to “what do you do?” that makes the right person say “I need that”. “I’m a product designer” is true and forgettable. “I design and build marketing sites for fintech start-ups, in two weeks” is specific enough to be remembered and passed on.' },
      { list: ['Who you do it for.', 'What you deliver.', 'What makes it different: speed, a niche, a result.'] },
      { pull: 'Specific feels risky. Vague is riskier: nobody refers vague.' },
      { fix: 'Here is my portfolio and what I enjoy working on. Suggest five one-line positioning statements, each naming who I help, what I deliver and what makes it different. Then say which one a busy founder would remember after reading it once, and why.' },
    ],
  },
  {
    id: 'portfolio',
    nav: 'Portfolio',
    keys: ['case study'],
    title: 'A portfolio that sells the next job',
    blocks: [
      { p: 'Clients don’t read portfolios, they scan them for proof that you can solve their problem. Lead with the work closest to what you want to be hired for, and show the result, not just the screens.' },
      { list: ['Three strong projects beat ten average ones.', 'Each case study: the problem, what you did, what changed. A number if you have one.', 'Show that you build now: link to the live site, not only the mock-up.', 'Put how to hire you on every page.'] },
    ],
  },
  {
    id: 'research',
    nav: 'Finding clients',
    keys: ['prospect list'],
    title: 'Finding the right people',
    blocks: [
      { p: 'AI is very good at the slow part of finding clients: building a prospect list. Give it your positioning and ask it to find companies that fit, then check every one yourself.' },
      { table: { head: ['Column', 'Why'], rows: [
        ['Company and site', 'To check them'],
        ['Why they fit', 'The reason you’d write to them'],
        ['Who to contact', 'A name and role, not a generic inbox'],
        ['A detail to mention', 'Something recent: a launch, a hire, a post'],
      ] } },
      { fix: 'Find 20 companies that match this positioning. For each, give the company, its website, one sentence on why it fits, the likely person to contact and their role, and one recent thing they did that I could mention, with a link to where you found it. Mark anything you aren’t sure of.' },
    ],
  },
  {
    id: 'outreach',
    nav: 'Outreach',
    keys: ['personal'],
    title: 'Writing to people who didn’t ask',
    blocks: [
      { p: 'Cold messages work when they are short, personal and about the other person. AI can draft them, but a message that reads as generated is worse than no message. Use it for the first draft and the research, then make each one yours.' },
      { list: ['Open with something about them, not you.', 'One sentence on what you’d do for them.', 'One small, easy ask: a reply, a 15-minute call.', 'Under 100 words. Read it on a phone before sending.'] },
      { code: `Hi [first name], I saw [company] launched [the thing] last week; [one specific, honest compliment].
I design and build [what you do], and I noticed [the gap you could fill on their side].
I'd be glad to [a small, concrete first step]. Worth a 15-minute call next week?
[Your name]` },
      { pull: 'If you wouldn’t want to receive it, don’t send it.' },
    ],
  },
  {
    id: 'proposals',
    nav: 'Proposals',
    keys: ['scope', 'outcome'],
    title: 'Proposals that get a yes',
    blocks: [
      { p: 'A proposal restates their problem better than they did, proposes a clear outcome, and makes saying yes easy. Keep it to two pages.' },
      { table: { head: ['Section', 'What goes in it'], rows: [
        ['The problem', 'In their words, from your conversation'],
        ['The outcome', 'What will be true when you’re done'],
        ['The scope', 'What’s included, and what isn’t'],
        ['Timeline', 'Weeks, with the points where they review'],
        ['Price and terms', 'One price or three options, and how payment works'],
      ] } },
      { fix: 'Using my notes from the call below, draft a two-page proposal with these sections: the problem in the client’s own words, the outcome, the scope (included and not included), a week-by-week timeline with review points, and three priced options. Keep the language plain and the sentences short.' },
    ],
  },
  {
    id: 'packaging',
    nav: 'Pricing and packaging',
    keys: ['productised'],
    title: 'Pricing, and turning a skill into a service',
    blocks: [
      { p: 'Charging by the hour punishes you for getting faster, and AI makes you faster. Price the outcome instead: a fixed price for a defined result.' },
      { p: 'A productised service goes one step further: the same deliverable, the same process, the same price, every time. “A one-page marketing site, designed and live in 10 days.” It is easier to sell, easier to deliver and easier to improve.' },
      { list: ['Write down exactly what’s included, so the scope can’t creep.', 'Offer three tiers. Most people choose the middle one.', 'Take part of the payment before you start.', 'Turn your process into templates and prompts, so each delivery gets faster.'] },
      { pull: 'Sell the result. The hours are your business.' },
    ],
  },
];
