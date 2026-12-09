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
  cohort: 'Design Tales 3.0',
  intro: 'Six sessions over two weeks, from Wednesday 9 to Sunday 20 December 2026. Wednesdays are theory classes; on Saturdays and Sundays we build products live in session. Every session starts at 6 PM WAT. The six topics are the scope of work from the Design Tales article.',
  // The six topics, in the article's order and words (the user, 2026-12-04: "update this with our current scope as
  // seen from the homepage and substack"). `body` is the article's own text for the topic, as on the front page
  // (src/article/Article.jsx TOPICS); `topics` are its points in short. `icon` is the topic's coloured icon, the
  // user's own from Figma (public/article/icons). `books` lists only the handbooks shared on the homepage now.
  sessions: [
    {
      type: 'Class',
      title: 'AI Literacy',
      icon: '/article/icons/topic-4.svg?v=5',
      date: '2026-12-09', time: '6 PM WAT',
      topics: ['Agents, harnesses, tokens, prompts, skills, MCPs, frameworks and SDKs', 'What they can do, where their limits lie, and using different AI tools well', 'Building products that have AI infused in them'],
      body: ['Many people dabble in AI without understanding how it works under the hood. Yes, you can achieve a lot by going straight into prompting, but you will achieve a lot more by knowing why you prompted what you just prompted.',
        'Agents, harnesses, tokens, prompts, skills, MCPs, frameworks and SDKs are not merely buzzwords. Understanding how they work, what they can do, where their limits lie, and how to use different AI tools well helps you make better decisions throughout your design and building process.',
        'In this section we explore not just how to build products with AI, but how to build products that have AI infused in them.'],
      books: ['ai-literacy'],
      recording: '',
    },
    {
      type: 'Practical',
      title: 'Design Systems with AI',
      icon: '/article/icons/topic-2.svg?v=5',
      date: '2026-12-12', time: '6 PM WAT',
      topics: ['Agents, the new players on the team', 'Systems built with agents in mind, not for human use only', 'The same results from the same prompt, hours of clean-up saved and fewer tokens spent'],
      body: ['Design systems have helped designers work better with each other, but now we have new players on the team: the agents.',
        'Many teams, and designers alike, still build these systems the old way (for human use only), and this leads to inconsistent results and a whole lot of time wasted cleaning up.',
        'A design system built with agents in mind gets you better, consistent results from the very same prompt. It gives you alignment across human and agent team members, saves you hours of clean-up time, and millions in token usage.'],
      books: [],
      recording: '',
    },
    {
      type: 'Practical',
      title: 'Product Life Cycle: Build What Ships',
      icon: '/article/icons/topic-3.svg?v=5',
      date: '2026-12-13', time: '6 PM WAT',
      topics: ['Telling what is good, and building around user feedback', 'Integrations, deployments and Git', 'Pricing, data and what keeps a software product alive'],
      body: ['Building products is only half of the story. Building products that ship, and grow around their users, is a whole different story of its own.',
        'How do we tell what is good? How do we build around user feedback? How do we manage integrations and deployments? Ever heard of Git? How do you price your products? How do you manage data? And a myriad of other questions that keep software products alive.'],
      books: [],
      recording: '',
    },
    {
      type: 'Class',
      title: 'Prompt Engineering',
      icon: '/article/icons/topic-1.svg?v=6',
      date: '2026-12-16', time: '6 PM WAT',
      topics: ['Descriptive, detailed prompts that carry your design direction', 'Context that does more than the prompt: files, references and links', 'Choosing what context to give, and directing the agent to it'],
      body: ['The more descriptive and detailed your prompts are, the better AI can understand your design direction, generate consistent components, and build reusable design systems. In many cases, the extra context such as files, references and links does more to help the prompt than the text itself.',
        'How you choose what context to give, and how you direct the agent to reference it, becomes what matters most.'],
      books: [],
      recording: '',
    },
    {
      type: 'Practical',
      title: 'UI Motion and Presenting Your Work',
      icon: '/article/icons/topic-5.svg?v=5',
      date: '2026-12-19', time: '6 PM WAT',
      topics: ['Bringing interfaces to life with meaningful animation', 'Communicating design decisions through motion', 'Presenting your work so its value is clear'],
      body: ['Motion has never been more important. Even more importantly, it has never been more accessible.',
        'Learn how to bring interfaces to life with meaningful animation, communicate design decisions through motion, and present your work in a way that makes its value clear.'],
      books: [],
      recording: '',
    },
    {
      type: 'Practical',
      title: 'Design Better with AI',
      icon: '/article/icons/topic-6.svg?v=5',
      date: '2026-12-20', time: '6 PM WAT',
      topics: ['Which tools to use when, what inputs to give, and how to direct the agent', 'AI across research, ideation, prototyping, execution and delivery', 'What good design is, and how it should work'],
      body: ['How much you achieve with AI is directly proportional to your workflow. Which tools should you use when? What inputs should you give the agent to get the most out of it? How do you direct the agent? These are a few of the questions we answer in the cohort.',
        'Discover how to bring AI into your everyday design process, from research and ideation to prototyping, execution and delivery, making your workflow faster and more efficient.',
        'Above all, you will learn what good design is and how good design should work.'],
      books: ['typography'],
      recording: '',
    },
  ],
};
