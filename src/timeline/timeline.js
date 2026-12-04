/* The cohort's timeline, at cohort.paulelite.com/timeline (the user, 2026-12-03: "give me a table of content link
   for the cohort we can edit it later"). EDIT THIS FILE to change the page; nothing else needs touching.

   Each session:
     type       'Class' or 'Practical'
     title      its name
     date       'YYYY-MM-DD' once known, else ''
     time       e.g. '7pm WAT', else ''
     topics     what it covers, one line each
     books      handbook slugs from src/guide/books.js ('typography', 'design-systems', 'designing-with-ai',
                'figma-to-live', 'automations', 'getting-paid')
     recording  a link once there is one, else ''

   The order is a first draft from the front page's "What we cover" (which session covers what was not yet
   decided on 2026-12-03). */
export const TIMELINE = {
  title: 'Cohort timeline',
  intro: 'Six sessions over two weeks, from Wednesday 9 to Sunday 20 December 2026. Wednesdays are theory classes; on Saturdays and Sundays we build products live in session. The six topics are the ones from the Design Tales article.',
  // The six topics from "Design Tales: Building Better Software with AI" (the user, 2026-12-03: "the topics should
  // be from this link"), one per session in the article's order; dates and the theory/build split are the
  // article's own (classes Wednesday, Saturday, Sunday for two weeks). Which topic lands on which day is a first
  // draft: reorder the entries to move them.
  sessions: [
    {
      type: 'Class',
      title: 'Prompt Engineering',
      date: '2026-12-09', time: '',
      topics: ['Descriptive, detailed prompts that carry your design direction', 'Context that does the heavy lifting: files, references, links', 'Choosing the context, and directing the agent to it'],
      books: ['designing-with-ai'],
      recording: '',
    },
    {
      type: 'Practical',
      title: 'Design Systems with AI',
      date: '2026-12-12', time: '',
      topics: ['Agents as new members of the team', 'Systems built for humans and agents, not humans only', 'Consistent results from the same prompt, less clean-up, fewer tokens'],
      books: ['design-systems', 'typography'],
      recording: '',
    },
    {
      type: 'Practical',
      title: 'Product Life Cycle: Build What Ships',
      date: '2026-12-13', time: '',
      topics: ['Telling what is good, and building around user feedback', 'Integrations, deployments and Git', 'Pricing, data and what keeps a product alive'],
      books: ['figma-to-live', 'getting-paid'],
      recording: '',
    },
    {
      type: 'Class',
      title: 'AI Literacy',
      date: '2026-12-16', time: '',
      topics: ['Agents, harnesses, tokens, prompts, skills, MCPs, frameworks and SDKs', 'What they can do, and where their limits lie', 'Building products with AI infused in them'],
      books: ['ai-literacy', 'automations'],
      recording: '',
    },
    {
      type: 'Practical',
      title: 'UI Motion and Presenting Your Work',
      date: '2026-12-19', time: '',
      topics: ['Bringing interfaces to life with meaningful animation', 'Communicating design decisions through motion', 'Presenting your work so its value is clear'],
      books: [],
      recording: '',
    },
    {
      type: 'Practical',
      title: 'Design Better with AI',
      date: '2026-12-20', time: '',
      topics: ['Which tools to use when, and what inputs to give', 'AI from research and ideation to prototyping, execution and delivery', 'What good design is, and how it should work'],
      books: ['designing-with-ai'],
      recording: '',
    },
  ],
};
