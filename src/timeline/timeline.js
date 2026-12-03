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
  intro: 'Two weeks, six live sessions: four classes that teach and two practicals for building. Each session lists what it covers and the handbook to read alongside it.',
  sessions: [
    {
      type: 'Class',
      title: 'Understand and create',
      date: '', time: '',
      topics: ['The models and tools worth your time', 'Prompting and context', 'Research and product thinking'],
      books: ['designing-with-ai'],
      recording: '',
    },
    {
      type: 'Class',
      title: 'Designing with AI in Figma',
      date: '', time: '',
      topics: ['Exploring visual directions', 'AI inside Figma, and Figma MCP', 'Typography an AI gets right', 'A design system an agent can follow'],
      books: ['typography', 'design-systems'],
      recording: '',
    },
    {
      type: 'Practical',
      title: 'Design it',
      date: '', time: '',
      topics: ['Build a multi-screen Figma prototype', 'Review and feedback'],
      books: [],
      recording: '',
    },
    {
      type: 'Class',
      title: 'Build and automate',
      date: '', time: '',
      topics: ['Figma to a live site or app with AI coding tools', 'Frontend, backend, databases and APIs', 'Debugging and deploying', 'Adding AI features', 'Automations and agents'],
      books: ['figma-to-live', 'automations'],
      recording: '',
    },
    {
      type: 'Practical',
      title: 'Ship it',
      date: '', time: '',
      topics: ['Deploy your prototype', 'Set up one workflow or agent', 'Review and feedback'],
      books: [],
      recording: '',
    },
    {
      type: 'Class',
      title: 'Grow and earn',
      date: '', time: '',
      topics: ['Portfolio and positioning', 'Researching companies, applications and interviews', 'Prospect lists, outreach and proposals', 'Turning a skill into a service or product'],
      books: ['getting-paid'],
      recording: '',
    },
  ],
};
