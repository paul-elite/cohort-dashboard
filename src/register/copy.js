// Where every join / pay button goes (the user, 2026-12-03: "this is the selar link for all CTAs … not bachs, selar").
// since 2026-12-07 this is the site's own join page (Bachs checkout); the name is kept for the files that import it
export const SELAR = '/join';

/* The words on the cohort's front page: "AI for Designers", the copy the user supplied on 2026-11-28 ("our
   content"), fitted to the page's sections. Edit freely; the layout reads everything from here.

   Not on the page because the copy left them as blanks to fill: the start date, the closing date and the price.
   Put them in DETAILS (or publish sessions in the admin, which adds a dated list by itself). Also left out until
   they exist: social links, student work, testimonials (QUOTES: each { text, name, role }).
   (The earlier DesignTales copy is in git before this change.)

   Cut down on 2026-11-28 (the user: "lets take out the fluff, check out druids alpha to see how to sell the course
   better and briefly"): from fifteen sections to seven, each saying one concrete thing: what you'll do, what's
   covered, what you leave with, what is and isn't included, who it's for, who teaches, how it runs. The long
   version (the problem, the philosophy, the day-by-day curriculum, the tools list) is in git before this change.
   Only facts from the user's own copy are used; nothing here is taken from the page it was modelled on. */

export const NAME = 'AI for Designers';
export const TAGLINE = 'Design. Build. Automate. Earn.';

export const HERO = {
  tag: '(Two weeks)',
  title: 'Your design skills are the starting point. Not the limit.',
  lead: 'Six live sessions over two weeks. Take a design from Figma to a working, deployed product with AI, automate a task you keep repeating, and use AI to find clients or your next role.',
};

// The links in the top row
export const CONTENTS = [
  { label: 'The programme', href: '#programme' },
  { label: 'What you’ll learn', href: '#curriculum' },
  { label: 'About', href: '#about' },
  { label: 'FAQ', href: '#faq' },
];
// The format (the user, 2026-11-28): six sessions in two weeks, four classes and two practicals.
export const TOP_FACTS = ['Paul Elite', 'Online, 6 sessions in 2 weeks'];

/* The page, top to bottom. Each section: a title, then any of
     kicker  a small line above the title
     points  large lettered statements, (A) (B) (C)
     lede    a paragraph before the list
     prose   paragraphs
     facts   [name, description] pairs
     list    plain lines
     outro   paragraphs after the list
     pull    one large closing line
     link    { label, href }
     cta     a button that goes to the form
     nav     its short name in the index at the left of the page (sections without one are not listed) */
export const SECTIONS = [
  {
    id: 'programme',
    kicker: 'Two weeks · six sessions · online',
    title: 'Four things you’ll be able to do by the end.',
    nav: 'What you’ll do',
    facts: [
      ['Design with AI', 'Research, explore visual directions and make assets with AI, inside Figma and around it.'],
      ['Build what you design', 'Turn a Figma file into a working, deployed website or app. No coding background needed.'],
      ['Automate the repetitive', 'Hand a task you keep repeating, like research, leads or follow-ups, to a workflow or an agent.'],
      ['Earn from it', 'Use AI to research companies and clients, write outreach and proposals, and package what you do as a service or product.'],
    ],
  },
  {
    id: 'curriculum',
    kicker: '4 classes · 2 practicals',
    title: 'What we cover.',
    nav: 'What we cover',
    lede: 'The classes teach. The practicals are for building.',
    facts: [
      ['Understand and create', 'The models and tools worth your time. Prompting and context. Research and product thinking. Designing with AI, and AI inside Figma, including Figma MCP.'],
      ['Build and automate', 'Figma to a live site or app with AI coding tools: frontend, backend, databases, APIs, debugging and deployment. Adding AI features to a product. Automations and agents.'],
      ['Grow and earn', 'Portfolio and positioning. Researching companies, applications and interviews. Prospect lists, outreach and proposals. Turning a skill into a service or product.'],
    ],
  },
  {
    kicker: 'What you leave with',
    title: 'Work, not notes.',
    nav: 'What you leave with',
    list: [
      'A working, deployed application.',
      'A multi-screen Figma prototype.',
      'An automated workflow or agent.',
      'A researched list of potential clients or employers.',
      'A stronger portfolio and a documented project.',
      'The prompts, workflows and templates used in class.',
    ],
  },
  {
    title: 'What’s included. And what isn’t.',
    nav: 'What’s included',
    facts: [
      ['Six live sessions', 'Four classes and two practicals, online.'],
      ['Assignments and reviews', 'Something to build for every major topic, and feedback on it.'],
      ['The community', 'Other designers doing the same work, for questions and feedback.'],
      ['A certificate', 'When you meet the completion requirements.'],
      ['Not included: a job', 'No job or client is guaranteed. You get the skills and the method. The applying and pitching is still yours to do.'],
      ['Not included: paid tools', 'Some tools have paid plans. We’ll point to free alternatives wherever they exist.'],
    ],
  },
  /* "You'll also get…" (the user, 2026-11-28, from a screenshot of animations.dev's section of that name): four
     bordered cards, a sentence each with the thing itself in bold, and a small drawing under it. `art` names the
     drawing (see Extras in Register.jsx); `href` makes the whole card a link. The handbook card goes to
     /typography. Only things the cohort really has. */
  {
    title: 'You’ll also get…',
    nav: 'Extras',
    lede: 'Joining the cohort also gets you a few things to keep using after the two weeks.',
    extras: [
      { art: 'community', text: 'A **community** of designers doing the same work, for questions and feedback.' },
      { art: 'handbook', text: '**Six handbooks**, one for each part of the course, from typography to getting paid.', href: '#handbooks', go: 'See them' },
      { art: 'files', text: 'The **prompts, workflows and templates** used in class, yours to keep.' },
      { art: 'skill', text: 'An **AI skill** built from the handbook, so your tools set type properly.', href: '/typography#skill', go: 'Get it' },
    ],
  },
  /* The six handbooks (the user, 2026-11-30: "there should be 6 handbooks on the cohort home, one of them should be
     about building design systems"): one card each, from src/guide/books.js. */
  {
    id: 'handbooks',
    title: 'Six handbooks.',
    nav: 'Handbooks',
    lede: 'One for each part of the course. Short and practical, and every chapter ends with a prompt you can copy straight into your AI tools.',
    books: true,
  },
  {
    title: 'Who it’s for.',
    nav: 'Who it’s for',
    list: [
      'Product, UI/UX, brand, graphic and web designers.',
      'Freelancers who want to find clients instead of waiting for them.',
      'Designers who want to build what they design.',
      'Designers just starting out. A basic grasp of design is enough.',
    ],
    outro: ['Not for you if you want a course to watch at your own pace. This is live, with work to do between sessions.'],
  },
  {
    id: 'about',
    title: 'Taught by Paul Elite.',
    nav: 'About Paul',
    prose: [
      'I’m a product and web designer who builds what I design. I’ve built digital products and AI-powered workflows, and this cohort is what I’ve learned doing it.',
    ],
    link: { label: 'paulelite.com', href: 'https://paulelite.com' },
  },
  {
    title: 'How it runs.',
    nav: 'How it runs',
    facts: [
      ['Length', 'Two weeks.'],
      ['Sessions', 'Six: four classes and two practicals.'],
      ['Where', 'Online.'],
      ['You need', 'A computer and an internet connection. No AI or coding experience.'],
      ['Tools', 'Claude, ChatGPT, Figma, Claude Code, Cursor, Lovable, v0, Supabase, Vercel, n8n and others. You don’t need to know any of them beforehand.'],
    ],
  },
];

// The enrolment section, around the form
export const JOIN = {
  title: 'Join the cohort.',
  lead: ['Six sessions, two weeks, and something working at the end of it.'],
  included: [
    'Four live classes and two practicals.',
    'Assignments and project reviews.',
    'The cohort community.',
    'A certificate of completion.',
  ],
  // Fill these in when they're set, e.g. ['Cohort starts', '12 January 2027']; while empty the form says they'll follow
  details: [],
  note: 'Spaces are limited, to keep the sessions hands-on.',
  button: 'Join the cohort',
};

// The last word before the footer
export const CLOSING = {
  title: 'Your design skills are the starting point. Not the limit.',
  cta: 'Join the AI for Designers cohort',
};

// Real quotes only: { text, name, role }
export const QUOTES = [];

/* The discount (the user, 2026-11-30: "it should be obvious that a discount is being applied"): the regular
   price per currency. Where Bachs' price is below it, the site shows the regular price struck through, the
   saving as a percentage and `label`. Remove a currency (or raise Bachs' price back) to end the discount. */
export const DISCOUNT = { regular: { NGN: 100000 }, label: 'for this cohort' };

export const FAQ_TITLE = 'Six things people ask.';
export const FAQ = [
  {
    group: 'The cohort',
    items: [
      { q: 'Do I need to know how to code?', a: 'No. AI-assisted building is introduced step by step, with the concepts explained as you need them.' },
      { q: 'Do I need paid AI subscriptions?', a: 'Not necessarily. We’ll use free alternatives where they exist. Some exercises are easier on a paid plan.' },
      { q: 'Is it self-paced?', a: 'No. It’s live and instructor-led, with assignments and a shared schedule.' },
      { q: 'Will this get me a job or clients?', a: 'It will teach you how to go after both with AI: positioning, research, outreach and proposals. Neither is guaranteed.' },
      { q: 'I’m just starting out in design. Can I join?', a: 'Yes. A basic understanding of design is enough.' },
      { q: 'Can my company pay for it?', a: 'Often, yes: many companies have a training budget. There’s a ready-made letter for your boss, with the dates and price filled in.', link: { label: 'A letter for your boss', href: '/letter' } },
    ],
  },
];
