/* "Building Design Systems with AI": one of the cohort's six handbooks (the user, 2026-11-30: "there should be 6
   handbooks on the cohort home, one of them should be about building design systems"). Same shape as
   typography.js: chapters of blocks (p, h, list, table, code, pull, fix) and `keys` set in the serif. */

export const GUIDE = {
  name: 'Building Design Systems',
  kicker: 'A handbook for designers who build with AI',
  title: 'An AI builds whatever you describe. A design system is how you stop describing everything twice.',
  lead: 'Seven chapters on the parts of a design system that matter once AI is doing the building: tokens, components, names, documentation, and how to keep Figma and the code saying the same thing.',
  by: 'Paul Elite',
};

export const CHAPTERS = [
  {
    id: 'why',
    nav: 'Why it matters more now',
    keys: ['consistency', 'decisions'],
    title: 'Why a design system matters more with AI, not less',
    blocks: [
      { p: 'Ask an AI tool for a settings page and you get a settings page. Ask again tomorrow for a profile page and you get a profile page with different greys, a different radius on the buttons and a new shade of blue. Each answer is fine on its own. Together they look like four people built them.' },
      { p: 'That’s the problem a design system solves, and AI makes it worse, not better. A model has no memory of the last screen unless you give it one. Without a system, every prompt is a fresh guess, and consistency becomes something you fix by hand afterwards.' },
      { pull: 'A design system is a set of decisions written down so that nobody, person or model, has to make them again.' },
      { p: 'It doesn’t need to be big. For most products a good system is a page of tokens, a dozen components and a few rules about how they go together. What matters is that it is written in a form the AI can read and follow.' },
      { h: 'What this handbook covers' },
      { list: ['Tokens: colour, type, space, radius and shadow as named values.', 'Components: what to build first and how to describe them.', 'Names: the vocabulary that makes everything else work.', 'Figma and code: keeping the two in step.', 'Documentation an AI can actually use.', 'Checking and maintaining the system as it grows.'] },
    ],
  },
  {
    id: 'tokens',
    nav: 'Tokens',
    keys: ['tokens', 'primitive', 'semantic'],
    title: 'Tokens: the decisions underneath everything',
    blocks: [
      { p: 'Design tokens are named values: a colour, a size, a duration. Instead of #2563EB scattered across forty files, there is one token called color-accent, and everything uses it. Change the token and the whole product changes with it.' },
      { p: 'Tokens come in two layers. The first, primitive tokens, are the raw palette: blue-600, gray-100, space-4. The second, semantic tokens, say what a value is for: color-text, color-surface, color-border, color-accent. Components only ever use the semantic layer.' },
      { table: { head: ['Layer', 'Example', 'Used by'], rows: [
        ['Primitive', 'blue-600 = #2563EB', 'Semantic tokens only'],
        ['Semantic', 'color-accent = blue-600', 'Components and pages'],
        ['Component (optional)', 'button-bg = color-accent', 'One component'],
      ] } },
      { p: 'The split is what makes dark mode, rebrands and themes cheap. Dark mode isn’t a second design: it is the same semantic names pointing at different primitives.' },
      { h: 'The minimum set' },
      { list: ['Colour: text, text-muted, surface, surface-raised, border, accent, accent-text, danger, success.', 'Type: two or three families at most, a size scale of five to seven steps, two weights.', 'Space: one scale, usually on a 4 or 8 pixel base.', 'Radius: two or three values.', 'Shadow: two or three elevations.', 'Motion: two durations and one or two easings.'] },
      { fix: 'Before writing any components, define design tokens for this project as CSS custom properties in two layers: primitives (the raw palette and scales) and semantic tokens (text, surface, border, accent, danger, success; a type scale; a space scale on a 4px base; radii; shadows). Components may only use semantic tokens. Show me the token file first and wait for my approval.' },
    ],
  },
  {
    id: 'components',
    nav: 'Components',
    keys: ['states', 'variants'],
    title: 'Components: build the dozen you’ll use every day',
    blocks: [
      { p: 'You don’t need a hundred components. You need the ones every screen is made of, done properly: button, input, select, checkbox, toggle, card, dialog, menu, tabs, toast, avatar and badge. Most products are those twelve in different arrangements.' },
      { p: 'Done properly means every component has its states and its variants written down. States are how it responds: default, hover, pressed, focused, disabled, loading, error. Variants are its kinds: primary and secondary, small and large. An AI will happily build a button with no focus state. It is up to you to ask.' },
      { table: { head: ['Component', 'States it must have'], rows: [
        ['Button', 'Hover, pressed, focus ring, disabled, loading'],
        ['Input', 'Placeholder, focus, filled, error with a message, disabled'],
        ['Checkbox and toggle', 'Off, on, focus, disabled, and the label is part of the hit area'],
        ['Dialog', 'Opens with focus inside, closes on Escape, returns focus to what opened it'],
        ['Menu', 'Opens from its trigger, keyboard arrows, closes on Escape and outside click'],
      ] } },
      { pull: 'A component isn’t finished when it looks right. It is finished when every state has been seen.' },
      { fix: 'Build a Button component using only our semantic tokens, with primary, secondary and ghost variants, small and medium sizes, and these states: hover, pressed, visible keyboard focus, disabled and loading. Then build a page that shows every variant in every state side by side so I can check them.' },
    ],
  },
  {
    id: 'names',
    nav: 'Naming',
    keys: ['vocabulary'],
    title: 'Names are the system',
    blocks: [
      { p: 'Most of a design system is vocabulary. If the Figma file calls it Primary/Default, the code calls it btn-main and the documentation says “the blue button”, nobody, and no model, can be sure they mean the same thing.' },
      { p: 'Pick names once and use them everywhere: in Figma layer and variable names, in code, in documentation and in your prompts. When you ask an AI for “the secondary button, small”, it should find exactly that in the code.' },
      { h: 'Rules that hold up' },
      { list: ['Name by purpose, not appearance: color-danger, not color-red. Red might change; danger won’t.', 'One order, always: category, then property, then variant, then state. color-text-muted, button-bg-hover.', 'Same words in Figma and code. If Figma says Surface, the token is surface.', 'No synonyms. Pick “dialog” or “modal”, not both.'] },
      { table: { head: ['Unclear', 'Clear'], rows: [
        ['blue-button', 'button-primary'],
        ['gray-text-2', 'color-text-muted'],
        ['big-gap', 'space-8'],
        ['card-new-final', 'card-elevated'],
      ] } },
    ],
  },
  {
    id: 'figma-code',
    nav: 'Figma and code',
    keys: ['variables', 'Figma MCP'],
    title: 'Keeping Figma and the code in step',
    blocks: [
      { p: 'The system has to live in two places, and they drift apart the moment one changes without the other. The fix is to make one of them the source and to move changes in one direction.' },
      { p: 'In Figma, put tokens in variables, with collections for primitives and semantic values and modes for light and dark. Build components with auto layout and properties for their variants, so a component in Figma has the same options as the one in code.' },
      { p: 'With Figma MCP, an AI coding tool can read a Figma file directly: its variables, its components and the layout of a frame. That turns “build this screen” from a guess from a screenshot into a build from the real values. It works best when the file is tidy: named layers, variables instead of raw values, components instead of detached copies.' },
      { h: 'A workflow that holds' },
      { list: ['Decide tokens in Figma variables first.', 'Export or read them into code as CSS custom properties or a theme file.', 'Build components in code against those tokens, checking each against its Figma counterpart.', 'When something changes, change it in Figma first, then ask the AI to bring the code in line.'] },
      { fix: 'Using Figma MCP, read the variables in this Figma file and turn them into CSS custom properties: primitives first, then semantic tokens with the same names as the Figma variables, and a dark-mode block that remaps the semantic tokens. Don’t invent values that aren’t in the file; list anything you couldn’t map.' },
    ],
  },
  {
    id: 'docs',
    nav: 'Documentation for AI',
    keys: ['rules file', 'when not to'],
    title: 'Documentation an AI can follow',
    blocks: [
      { p: 'An AI tool reads your documentation on every request, so write it for that reader: short, specific and in plain rules. A rules file in the project (AGENTS.md, CLAUDE.md or the tool’s own equivalent) is the most useful page of your design system.' },
      { p: 'Each component gets a few lines: what it is for, its variants, its states, and when not to use it. The “when not to” is the part people skip and the part that stops an AI reaching for a dialog when a page would do.' },
      { code: `## Design system rules
- Use semantic tokens only (var(--color-*), var(--space-*)). Never raw hex or px values.
- Buttons: one primary per screen. Secondary for everything else.
- Dialogs: only for decisions that block the page. Otherwise use a page or a panel.
- Every interactive element has a visible focus state.
- New component? Check /components first. Ask before adding one.` },
      { pull: 'If a rule matters, it goes in the rules file. If it isn’t written down, the AI didn’t agree to it.' },
    ],
  },
  {
    id: 'checking',
    nav: 'Checking and growing',
    keys: ['audit'],
    title: 'Checking it, and letting it grow',
    blocks: [
      { p: 'A design system decays one exception at a time: a hard-coded colour here, a one-off button there. Every so often, run an audit. An AI is good at this: ask it to search the code for raw values and components that duplicate ones you already have.' },
      { list: ['Raw colours, sizes or shadows outside the token file.', 'Two components that do the same job.', 'Components missing focus or disabled states.', 'Names that don’t follow the naming order.', 'Contrast below 4.5 to 1 for body text.'] },
      { p: 'Add to the system when the same thing has been built twice, not before. A component used once is a design; used three times, it is part of the system.' },
      { fix: 'Audit this codebase against our design system: list every raw colour, size, radius or shadow used outside the token file, every component that duplicates an existing one, and every interactive element without a visible focus state. Group the findings by file and suggest the token or component each should use. Don’t change anything yet.' },
    ],
  },
];
