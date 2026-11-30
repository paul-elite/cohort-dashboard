/* "Building Design Systems with AI": one of the cohort's six handbooks (the user, 2026-11-30: "there should be 6
   handbooks on the cohort home, one of them should be about building design systems"). Revised the same day
   after the user shared Interfaces issue 21, "Building an agent-first design system", to fine-tune it: code as
   the source of truth, structure, closed props, the three layers of documentation, guardrails. Ideas from that
   piece, in our own words and examples; it is credited at the end. Same shape as typography.js. */

export const GUIDE = {
  name: 'Building Design Systems',
  kicker: 'A handbook for designers who build with AI',
  title: 'You used to build a design system for people. Now you build it for agents too.',
  lead: 'Nine short chapters on design systems an AI can follow: where the truth lives, how the pieces are arranged and named, tokens, components, documentation an agent actually reads, and the guardrails that catch it when it doesn’t.',
  by: 'Paul Elite',
};

export const CHAPTERS = [
  {
    id: 'why',
    nav: 'Agent-first',
    keys: ['agent-first', 'guess'],
    title: 'Why a design system has to be agent-first',
    blocks: [
      { p: 'Ask an AI tool for a settings page and you get a settings page. Ask again tomorrow for a profile page and you get different greys, a different radius on the buttons and a new shade of blue. Each answer is fine on its own. Together they look like four people built them.' },
      { p: 'A coding agent doesn’t remember the last screen and usually can’t see the current one. What it has is your codebase: the files, their names, their structure, the rules you’ve written down. Its output is only as good as those. Where the system is unclear, it will guess, and every guess is a small inconsistency.' },
      { pull: 'An agent-first design system is one where the agent never has to guess.' },
      { p: 'That changes what matters. Not a bigger component library, but clearer names, stricter options, documentation written for a reader that reads everything literally, and checks that catch mistakes automatically. The rest of this handbook goes through each.' },
    ],
  },
  {
    id: 'source',
    nav: 'Source of truth',
    keys: ['source of truth', 'copies'],
    title: 'The code is the source of truth',
    blocks: [
      { p: 'For years the design file was treated as the source of truth, mostly because designers couldn’t work in code. Agents change that. They work in code, so the system they follow should live there, in the same medium they’re changing.' },
      { p: 'Everything else is one of the copies: the Figma library, the screenshots, the documentation site. Copies drift, however careful you are. And some of what matters most only exists in code anyway: keyboard focus, screen reader labels, how a dialog opens, how fast the page loads.' },
      { table: { head: ['Design tools for', 'Code for'], rows: [
        ['Exploration and directions', 'Components and their states'],
        ['Flows and journeys', 'Tokens and themes'],
        ['Layouts and first passes', 'Documentation and rules'],
      ] } },
      { p: 'You don’t have to stop designing in Figma. Use it for what it is best at, and when a component or token changes, change it in code and let the copies follow. Figma MCP and Code Connect help the two sides read each other; they don’t replace that decision.' },
    ],
  },
  {
    id: 'structure',
    nav: 'Structure',
    keys: ['primitives', 'one way', 'two unrelated'],
    title: 'Structure: where a file lives says what it is',
    blocks: [
      { p: 'Agents learn a system from its shape first. If a file’s folder tells it what kind of thing it is, it doesn’t have to work it out. Two levels are enough for most products.' },
      { table: { head: ['Level', 'What it holds', 'Examples'], rows: [
        ['Primitives', 'Generic building blocks with no product logic', 'Button, Card, Input, Dialog'],
        ['Product parts', 'Pieces of one part of the product, built from primitives', 'PricingCard, CheckoutForm'],
        ['Pages', 'Screens, built from both', 'Pricing, Settings'],
      ] } },
      { code: `src/design-system/primitives/   button.tsx  card.tsx  input.tsx  dialog.tsx
src/design-system/parts/        pricing-card.tsx  checkout-form.tsx
src/pages/                      pricing.tsx  settings.tsx` },
      { list: ['Imports go one way: a page can use parts and primitives, a part can use primitives, a primitive uses neither.', 'A component starts where it is first needed. When two unrelated parts of the product use it, it moves down into the system.', 'Say the structure in the rules file, so the agent knows it without searching.'] },
    ],
  },
  {
    id: 'tokens',
    nav: 'Tokens and variables',
    keys: ['tokens', 'semantic', 'themes'],
    title: 'Tokens say what a value is. Variables say what it’s for.',
    blocks: [
      { p: 'Keep two layers. The first is the palette and the scales: gray-12, blue-9, space-4. These are tokens. They give you a value but say nothing about when to use it. The second layer gives them purposes: text-primary, text-secondary, surface, border, accent. These are semantic variables, and components only ever use them.' },
      { code: `:root {
  /* tokens: values, no opinions */
  --gray-12: #1f1f1f;
  --gray-11: #5f5f5f;
  --gray-9: #8f8f8f;

  /* variables: what each value is for */
  --text-primary: var(--gray-12);
  --text-secondary: var(--gray-11);
  --text-tertiary: var(--gray-9);
}` },
      { p: 'The split is what makes themes cheap: dark mode is the same variables pointing at different tokens. It is also what an agent needs. It can’t see that gray-11 is the colour for supporting text; text-secondary tells it.' },
      { p: 'Anything that is a design decision can be a token: space, radius, shadow, duration, easing. If you catch yourself typing the same number twice, it is probably one.' },
      { fix: 'Set up design tokens for this project as CSS custom properties in two layers: raw tokens (palette, space on a 4px base, radii, shadows, durations) and semantic variables (text-primary, text-secondary, surface, border, accent, danger, success) that point at them, with a dark theme that remaps only the variables. Components may only use the variables. Show me the file and wait for my approval.' },
    ],
  },
  {
    id: 'components',
    nav: 'Components and props',
    keys: ['closed', 'className', 'complete example'],
    title: 'Components: closed options, every state',
    blocks: [
      { p: 'You don’t need a hundred components. Button, input, select, combobox, checkbox, toggle, card, dialog, menu, tabs, toast and avatar cover most products. What matters is that each one is strict about what it accepts and complete in how it behaves.' },
      { h: 'Closed options' },
      { p: 'Give every option a fixed list of values. A button’s size is sm or md, nothing else. An agent reads a list like that and picks from it; an open string invites it to invent a size you don’t have.' },
      { code: `type ButtonProps = {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md';
};` },
      { p: 'The one escape hatch, a className or style prop, is where systems quietly fall apart: a margin here, a new colour there, and the shared component is shared in name only. Keep a hard rule: overrides on a primitive are for placement (margin, position, width in a layout), never for how the component looks.' },
      { h: 'Every state' },
      { list: ['Button: hover, pressed, visible focus, disabled, loading.', 'Input: placeholder, focus, filled, error with its message, disabled.', 'Dialog: focus moves inside, Escape closes it, focus returns to what opened it.', 'Menu: opens from its trigger, arrow keys move, Escape and outside clicks close it.'] },
      { h: 'Components made of parts' },
      { p: 'Some components are assembled from parts, like an accordion with a root, items, triggers and panels. They are flexible, and agents sometimes leave a part out: it looks right, and does nothing when clicked. Document one complete example of each, and check for missing parts automatically.' },
      { fix: 'Build a Button primitive using only our semantic variables, with variant primary, secondary or ghost and size sm or md as fixed lists. Accept a className for placement only. Give it hover, pressed, visible focus, disabled and loading states, then build a page that shows every variant in every state so I can check them.' },
    ],
  },
  {
    id: 'names',
    nav: 'Naming',
    keys: ['search by name', 'what they are'],
    title: 'Names: agents search before they read',
    blocks: [
      { p: 'An agent asked to add a card will search for Card before it reads anything. If it finds one, it uses it. If all it finds are PricingCardPro and BillingCardCompact, it either bends the closest one to fit or builds yet another card. Neither is what you want.' },
      { list: ['Name primitives for what they are: Card, Stat, Button. Not for where they were first used.', 'Variants go in props, not in names: Card with variant="compact", not CompactCard.', 'Product parts can carry the product’s name (PricingCard) as long as they are built from the primitive.', 'Use the same words in Figma, code, documentation and your prompts. Pick “dialog” or “modal”, never both.'] },
      { table: { head: ['Unclear', 'Clear'], rows: [
        ['<PricingCardPro />', '<Card /> inside <PricingCard />'],
        ['<DashboardStatBig />', '<Stat size="lg" />'],
        ['gray-text-2', 'text-secondary'],
        ['color-red', 'danger'],
      ] } },
    ],
  },
  {
    id: 'docs',
    nav: 'Documentation for agents',
    keys: ['index', 'skill', 'when to use'],
    title: 'Documentation in three layers',
    blocks: [
      { p: 'Documentation is the single biggest improvement you can make to how an agent uses your system. It works best in three layers, from short to strict.' },
      { table: { head: ['Layer', 'What it is', 'Read'], rows: [
        ['Index', 'A short list of every component, one line each, in AGENTS.md or linked from it', 'On every request'],
        ['Skill', 'How the system works: structure, conventions, when to use what, the exceptions', 'Before building any interface'],
        ['Lint rules', 'The rules that must hold, checked automatically', 'After every change'],
      ] } },
      { code: `## Design system
Primitives: src/design-system/primitives. Product parts: src/design-system/parts.
Read the design-system skill before building any interface.

- Button: runs an action. One primary per screen.
- Card: groups related content on one surface.
- Select: one choice from a short fixed list.
- Combobox: one choice from a list long enough to need search.
- Dialog: asks for a decision that blocks the page. Otherwise use a page or a panel.
- Stat: a number and its label.

Rules: primitives never import parts. className on a primitive is for placement only.
No raw colours or sizes: use a variable from tokens.css.` },
      { p: 'The code shows an agent how to use a component; it doesn’t say when to choose it over a similar one. That is what the one-line descriptions and the skill are for. Write rules specific enough to check: “no raw values” is a rule, “avoid custom styling” is a wish. Where you allow an exception, write it down, or the agent will either break the rule or refuse the exception.' },
      { pull: 'If it isn’t written down, the agent didn’t agree to it.' },
      { p: 'The best rules come from your own corrections. Every time you tell an agent to undo or redo the same kind of thing, that is a missing rule.' },
      { fix: 'Look through our past work in this project and find the things I asked you to fix, undo or do differently more than once while building interface. For each one, write a rule I could add to the design system skill, and say which of my corrections it comes from.' },
    ],
  },
  {
    id: 'guardrails',
    nav: 'Guardrails',
    keys: ['lint', 'what to do instead', 'unverified'],
    title: 'Guardrails: don’t rely on luck',
    blocks: [
      { p: 'A skill is advice. Agents follow it most of the time, which isn’t the same as all of the time. The rules that must hold should be checked by a linter (ESLint or Oxlint), which fails the moment one is broken.' },
      { list: ['A raw colour or size outside the tokens file.', 'A className that restyles a primitive rather than placing it.', 'An import from a level above.', 'A raw button, input or overlay where a primitive exists.', 'A component made of parts with a required part missing.', 'An icon button without a label.'] },
      { p: 'The error message matters as much as the rule. “Raw colour” tells an agent what went wrong; “Raw colour: use a variable from tokens.css, such as text-secondary” tells it what to do instead, and it will.' },
      { p: 'Run the linter automatically after every edit, using your coding tool’s hooks, so the agent doesn’t have to remember to.' },
      { h: 'Then look at it' },
      { p: 'A linter can’t see the page. A layout can pass every rule and still be broken. After any visual change, have the agent open the page, take screenshots at a phone width and a desktop width, and look at them. And make it say plainly which things it saw working and which it didn’t: anything it didn’t look at is unverified.' },
      { code: `- After a visual change, open the page and screenshot it at 390 and 1280 wide.
- Report what you saw working and what you didn't see, as two separate lists.
- If you didn't look at it, call it unverified.` },
    ],
  },
  {
    id: 'asking',
    nav: 'Asking well',
    keys: ['building blocks'],
    title: 'Know your system, and ask in its words',
    blocks: [
      { p: 'When an agent writes most of the code, it is easy to lose track of what is in the system. Keep at least a high-level picture of it: the primitives, the parts, the tokens. People who get poor results from AI are usually people who can’t say exactly what they want.' },
      { p: 'Ask for the change in the system’s own building blocks, not for a result to imitate.' },
      { table: { head: ['Vague', 'Specific'], rows: [
        ['Add a row of stats.', 'Add a row of three Stat components above the table.'],
        ['Make the header look like this screenshot.', 'Header padding to space-4; keep everything else.'],
        ['Make the card nicer.', 'Card variant="raised", and text-secondary for the date.'],
      ] } },
      { pull: 'Describe the parts and how they go together. The agent will do the rest.' },
      { p: 'Further reading: much of this handbook’s thinking on agent-first systems follows Interfaces, issue 21, “Building an agent-first design system” (interfaces.dev), which goes deeper into lint rules and skills for exactly this.' },
    ],
  },
];
