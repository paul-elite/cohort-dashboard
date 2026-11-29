/* The words on the cohort's front page: "AI for Designers", the copy the user supplied on 2026-11-28 ("our
   content"), fitted to the page's sections. Edit freely; the layout reads everything from here.

   Not on the page because the copy left them as blanks to fill: the start date, the closing date and the price.
   Put them in DETAILS (or publish sessions in the admin, which adds a dated list by itself). Also left out until
   they exist: social links, student work, testimonials (QUOTES: each { text, name, role }).
   (The earlier DesignTales copy is in git before this change.) */

export const NAME = 'AI for Designers';
export const TAGLINE = 'Design. Build. Automate. Earn.';

export const HERO = {
  tag: '(Two weeks)',
  title: 'Your design skills are the starting point. Not the limit.',
  lead: 'Learn to design, build, automate and earn with AI.',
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
    kicker: 'A two-week intensive for designers',
    title: 'What if being a designer no longer meant being limited to design?',
    nav: 'The idea',
    points: [
      'AI is changing what one person can accomplish. Learn to use it to design better products, build functional applications, automate your work, find clients and create new opportunities.',
      'Two weeks. Six sessions: four classes and two practicals. Real projects. A completely different way to approach your work.',
      'No prior AI expertise required. Just curiosity and a willingness to build.',
    ],
  },
  {
    title: 'AI is everywhere. Knowing what to do with it is another thing.',
    nav: 'The problem',
    prose: [
      'Every week, there’s a new AI tool, a new model, a new workflow and another person telling you that everything is about to change.',
      'You try a few tools. Generate some images. Ask ChatGPT a couple of questions. Maybe even build something with AI.',
      'Then what?',
      'How does any of this translate into better work? How do you actually use AI in your design process? Can you build a real product with it? Can it help you get clients, find a job or start something of your own?',
      'There’s a lot to explore, but not nearly enough practical guidance on putting everything together.',
      'And I think that’s where the real opportunity is.',
    ],
    pull: 'The goal isn’t to learn every AI tool. It’s to understand what you can accomplish with them.',
  },
  {
    title: 'AI is only as useful as the person directing it.',
    nav: 'The philosophy',
    prose: [
      'There’s a difference between knowing how to generate something and knowing what should be generated in the first place.',
      'You can ask AI to design an interface, but do you know whether the result is any good? You can ask it to build an application, but can you recognise when something is broken? You can ask it to find potential clients, but do you know which opportunities are actually worth pursuing?',
      'The tools aren’t the difficult part. Knowing what to ask, what to accept, what to change and what to do next is.',
      'That’s why I don’t want this to be another collection of prompts and tutorials.',
      'I want you to develop the judgment to direct AI, the confidence to build with it and the ability to turn what you learn into something useful.',
    ],
    pull: 'AI should amplify your capabilities, not replace your thinking.',
  },
  {
    title: 'So, what can you actually do with AI?',
    nav: 'What you can do',
    lede: 'A lot more than you probably think.',
    facts: [
      ['Design beyond the blank canvas', 'Research ideas, explore visual directions, generate assets, develop interfaces and build better products with AI as part of your creative process.'],
      ['Build beyond the design file', 'Turn your Figma designs into functional websites and applications. Work with databases, APIs and AI-powered features without waiting for a developer to bring every idea to life.'],
      ['Automate the repetitive stuff', 'Create workflows that handle research, content, lead management, communication and other tasks that consume your time.'],
      ['Find opportunities beyond job boards', 'Use AI to research companies, identify potential employers, improve your positioning, prepare applications and make your work more relevant to the opportunities you want.'],
      ['Find clients instead of waiting for them', 'Research businesses, identify problems, build prospect lists, personalise outreach and create systems that help you consistently find potential clients.'],
      ['Build something of your own', 'Turn your knowledge and ideas into digital products, services, AI-powered tools and businesses that create new opportunities for you.'],
    ],
    outro: ['And that’s only the beginning.'],
  },
  {
    id: 'curriculum',
    kicker: '2 weeks · 6 sessions · 4 classes, 2 practicals',
    title: 'A little theory. A lot of practice.',
    nav: 'The curriculum',
    prose: [
      'The programme is designed around the things designers can actually accomplish with AI.',
      'We’ll start with understanding the tools and developing better workflows. Then we’ll move into design, product development, automation, career opportunities and business.',
      'Every topic has a practical component. You’ll experiment with different tools, work through real examples and apply what you learn to your own projects.',
    ],
    pull: 'By the end, you won’t just know more about AI. You’ll have things you’ve actually built with it.',
  },
  {
    kicker: 'Phase 01 · Days 01–04',
    title: 'Understand & create',
    lede: 'Before you can get the most out of AI, you need to understand how to work with it.',
    facts: [
      ['01. Understanding the AI landscape', 'Models, multimodal AI, agents, prompting, context engineering and choosing the right tools for the right tasks.'],
      ['02. Research, ideas & product thinking', 'Use AI to explore markets, understand users, analyse competitors, validate ideas and turn observations into product opportunities.'],
      ['03. Designing with AI', 'Explore visual directions, generate imagery, create illustrations, develop concepts and bring AI-generated assets into your design workflow.'],
      ['04. Figma meets AI', 'Explore AI-assisted design, prototyping, design systems, component workflows, Figma MCP and working with AI agents inside your design process.'],
    ],
  },
  {
    kicker: 'Phase 02 · Days 05–07',
    title: 'Build & automate',
    lede: 'Your ideas shouldn’t have to stop at the design file.',
    facts: [
      ['05. Building with AI', 'Go from Figma to functional websites and applications. Learn the fundamentals of AI-assisted coding, frontend, backend, APIs, databases, debugging and deployment.'],
      ['06. Building AI-powered products', 'Explore AI APIs, chat interfaces, structured outputs, agents, knowledge bases and how to introduce AI capabilities into actual products.'],
      ['07. Automation & AI agents', 'Connect tools, build automated workflows, process information, manage leads and create systems that can handle repetitive tasks.'],
    ],
  },
  {
    kicker: 'Phase 03 · Days 08–10',
    title: 'Grow & earn',
    lede: 'Knowing how to use AI is great. Knowing how to turn that ability into opportunities is even better.',
    facts: [
      ['08. Getting jobs with AI', 'Identify emerging roles, research companies, improve your portfolio, optimise your professional profile and use AI to prepare for interviews and applications.'],
      ['09. Finding clients & generating leads', 'Build prospect lists, research businesses, identify opportunities, personalise outreach, write proposals and create an AI-assisted sales pipeline.'],
      ['10. Building an AI-powered business', 'Productise your services, explore digital products, build micro-SaaS ideas, develop AI-powered services and discover new ways to monetise your skills.'],
    ],
  },
  {
    kicker: 'The implementation sprint · Days 11–14',
    title: 'This is where everything comes together.',
    facts: [
      ['11. Build something real', 'Choose a project and apply the skills you’ve learned to develop something useful.'],
      ['12. Document your work', 'Create a case study, improve your portfolio and prepare your project for presentation.'],
      ['13. Review & refine', 'Get feedback on your work, improve your project and develop an actionable career or business plan.'],
      ['14. Demo day', 'Present what you’ve built, share your process, learn from other participants and celebrate what you’ve accomplished.'],
    ],
    pull: 'Fourteen days of learning should result in more than fourteen days of notes.',
  },
  {
    title: 'Things we’ll build along the way.',
    nav: 'What we’ll build',
    lede: 'Learning is much easier when you have something to experiment with. Throughout the cohort, we’ll work through practical exercises that connect AI to real design and business problems.',
    facts: [
      ['From an idea to a product', 'Research a problem, develop a product direction, design the experience and turn it into a working application.'],
      ['From a repetitive task to an automated system', 'Connect your favourite tools and build an automation that can research, organise, qualify and respond to incoming leads.'],
      ['From a portfolio to an opportunity', 'Use AI to research companies, identify relevant opportunities and create a portfolio presentation that speaks directly to the work they do.'],
      ['From a service to a business', 'Develop an offer around your existing skills, identify your audience and create a system for attracting potential customers.'],
    ],
    outro: ['These aren’t hypothetical exercises. They’re the kinds of things you can take away and continue using after the cohort.'],
  },
  {
    title: 'Get familiar with the tools. Learn how to make them work together.',
    nav: 'The tools',
    lede: 'We’ll explore a range of AI tools and platforms throughout the programme.',
    facts: [
      ['Thinking & research', 'ChatGPT · Claude · Gemini · Perplexity · NotebookLM'],
      ['Design & visual creation', 'Figma · Midjourney · Adobe Firefly · Framer'],
      ['Building & development', 'Claude Code · Cursor · Lovable · v0 · Supabase · Vercel'],
      ['Automation & agents', 'n8n · Make · Zapier · MCP'],
      ['Business & lead generation', 'Apollo · Clay · HubSpot · LinkedIn · Google Sheets'],
    ],
    outro: ['You don’t need to master every tool before joining. We’ll focus on understanding what each tool is good at, when to use it and how to combine it with others.'],
    pull: 'The tools will change. The ability to work with them won’t.',
  },
  {
    kicker: 'Who is this for?',
    title: 'You don’t have to be an AI expert to get started.',
    nav: 'Who it’s for',
    lede: 'This cohort is for designers who are curious about what’s possible and want to do more with the skills they already have.',
    facts: [
      ['Product designers', 'Take your work beyond interfaces. Research faster, prototype more effectively and build functional products.'],
      ['UI/UX designers', 'Expand your design workflow with AI-assisted research, visual exploration, prototyping and implementation.'],
      ['Brand & graphic designers', 'Explore AI-generated imagery, creative direction, visual production and new ways to deliver value to clients.'],
      ['Web designers', 'Go beyond designing websites. Build them, integrate functionality and explore what AI-assisted development makes possible.'],
      ['Freelance designers', 'Find better opportunities, improve your services, generate leads and build systems that help you run your business.'],
      ['Designers exploring a career change', 'Explore design engineering, AI product development, automation and other opportunities at the intersection of design and technology.'],
    ],
    outro: ['You don’t need to know how to code. You don’t need to have built an AI product before.', 'You just need to be willing to experiment.'],
  },
  {
    kicker: 'The learning experience',
    title: 'More than watching someone share their screen.',
    nav: 'How you’ll learn',
    lede: 'I want this to be an experience where you’re actively involved in the learning process. We’ll work through concepts together, explore real examples, build things from scratch and spend time understanding why certain approaches work better than others.',
    facts: [
      ['Live sessions', 'Learn directly through demonstrations, practical walkthroughs and discussions.'],
      ['Hands-on assignments', 'Every major topic comes with something to experiment with and build.'],
      ['A community of designers', 'Work alongside other designers, share ideas, exchange feedback and learn from each other’s experiences.'],
      ['Office hours', 'Get help when you’re stuck, ask questions and receive guidance as you work through your projects.'],
      ['Project reviews', 'Get constructive feedback on your work and learn how to improve it.'],
      ['Resources & workflows', 'Take away useful prompts, templates, workflows, references and practical resources you can continue using.'],
    ],
    outro: ['The goal is to make sure you don’t just understand what is possible. You know how to make it happen.'],
  },
  {
    kicker: 'What you’ll leave with',
    title: 'You’ll leave with more than a certificate.',
    nav: 'What you’ll leave with',
    lede: 'By the end of the cohort, you’ll have a collection of practical assets and experiences that you can continue building on.',
    list: [
      'A personal AI toolkit and reusable workflows.',
      'An AI-assisted research and product brief.',
      'A visual concept and design exploration.',
      'A multi-screen Figma prototype.',
      'A functional, deployed application.',
      'An AI-powered product feature.',
      'An automated workflow or agent.',
      'A stronger portfolio and professional positioning.',
      'A researched list of potential clients or employers.',
      'An AI-assisted lead generation system.',
      'A business or product concept.',
      'A documented capstone project.',
    ],
    outro: ['Some of these will be built during live sessions. Others will be developed through your own assignments and project work.'],
    pull: 'The most important thing you’ll leave with is the confidence to figure out what to do next.',
  },
  {
    id: 'about',
    kicker: 'A little about the person behind this',
    title: 'Hey, I’m Paul.',
    nav: 'About Paul',
    prose: [
      'I’m a product and web designer interested in the intersection of design, technology and business.',
      'Over the years, I’ve become increasingly interested in what happens when designers move beyond their traditional roles and start building things themselves.',
      'I’ve worked with design tools, built digital products, explored AI-powered workflows and experimented with ways to make ideas happen without being limited by the traditional boundaries of design.',
      'I started putting this programme together because I believe we’re at an interesting point in the evolution of our industry.',
      'There’s an opportunity for designers to do more than create interfaces. We can build products, solve business problems, automate work, develop new services and create opportunities for ourselves.',
      'And I don’t think we should have to figure all of that out alone.',
      'I want to share what I’ve learned, explore what I’m still figuring out and create an environment where other designers can do the same.',
    ],
    link: { label: 'paulelite.com', href: 'https://paulelite.com' },
    pull: 'I’m not here to teach you how to chase every new AI tool. I’m here to help you become more capable of doing the work you actually want to do.',
  },
  {
    kicker: 'The cohort details',
    title: 'Everything you need to know before joining.',
    nav: 'The details',
    facts: [
      ['Duration', 'Two weeks: six sessions, made up of four classes and two practicals.'],
      ['Format', 'Online. Classes are live teaching and demonstrations. Practicals are guided, hands-on sessions. Project work continues between them.'],
      ['Access', 'You’ll have access to the learning resources, assignments and cohort community throughout the programme.'],
      ['Experience level', 'Designed for beginners and experienced designers alike. No previous AI or coding experience is required.'],
      ['What you’ll need', 'A computer, an internet connection, curiosity and a willingness to experiment.'],
      ['Tools', 'We’ll explore free and paid AI tools. Some platforms may require separate subscriptions, but we’ll identify free alternatives wherever possible.'],
      ['Community', 'You’ll learn alongside other designers, share your progress and get feedback on your work.'],
      ['Completion', 'You’ll receive a certificate of completion after meeting the programme’s requirements.'],
    ],
  },
];

// The enrolment section, around the form
export const JOIN = {
  title: 'Your next chapter starts here.',
  lead: [
    'You already have the design skills. Now it’s time to explore what else you can do with them.',
    'Join a group of designers learning to work differently, build independently and create opportunities with AI.',
  ],
  included: [
    'Six sessions over two weeks.',
    'Four live classes and two practicals.',
    'Guided assignments and projects.',
    'Access to the cohort community.',
    'Practical resources and workflows.',
    'Capstone project and demo day.',
  ],
  // Fill these in when they're set, e.g. ['Cohort starts', '12 January 2027']; while empty the form says they'll follow
  details: [],
  note: 'Limited spaces available to keep the learning experience practical and interactive.',
  button: 'Join the cohort',
};

// The last word before the footer
export const CLOSING = {
  title: 'The possibilities are bigger than the design file.',
  prose: [
    'You can spend the next few months watching AI evolve, trying random tools and wondering where to start.',
    'Or you can spend two weeks learning how to put it all together.',
    'Learn to design. Learn to build. Learn to automate. Learn to find opportunities.',
    'And discover what you can accomplish when you stop limiting yourself to what you’ve always done.',
  ],
  pull: 'Your design skills are the starting point. Not the limit.',
  cta: 'Join the AI for Designers cohort',
};

// Real quotes only: { text, name, role }
export const QUOTES = [];

export const FAQ_TITLE = 'A few things you might be wondering.';
export const FAQ = [
  {
    group: 'The cohort',
    items: [
      { q: 'Do I need to know how to code?', a: 'No. You don’t need previous coding experience. We’ll introduce AI-assisted building progressively, explaining the concepts you need to understand along the way.' },
      { q: 'Is this only for product designers?', a: 'Not at all. The programme is designed for product designers, UI/UX designers, graphic designers, brand designers, web designers and other creative professionals.' },
      { q: 'Do I need paid AI subscriptions?', a: 'Not necessarily. We’ll explore different tools and identify free alternatives where possible. However, some exercises may benefit from access to paid plans.' },
      { q: 'Will I actually build something?', a: 'Absolutely. Building is a central part of the programme. You’ll work on design exercises, functional applications, AI-powered features and automation workflows.' },
      { q: 'Will I learn how to get clients with AI?', a: 'Yes. We’ll explore prospecting, business research, lead generation, personalised outreach, proposals and building a repeatable client acquisition process.' },
      { q: 'Will this help me get a job?', a: 'We’ll cover career positioning, portfolio development, researching companies, identifying opportunities and improving your applications with AI. However, employment isn’t guaranteed.' },
      { q: 'Is the cohort self-paced?', a: 'No. This is a time-bound, instructor-led intensive. You’ll have live sessions, practical assignments and a shared learning schedule.' },
      { q: 'What if I get stuck?', a: 'You’ll have access to the cohort community where you can ask questions, share your work and get guidance throughout the programme.' },
      { q: 'Will I receive a certificate?', a: 'Yes, participants who satisfy the completion requirements will receive a certificate.' },
      { q: 'What happens after the two weeks?', a: 'You’ll leave with practical projects, workflows and resources you can continue using. The goal is for the learning to extend well beyond the cohort itself.' },
      { q: 'Can I join if I’m just starting my design career?', a: 'Yes. You don’t need years of experience. A basic understanding of design is helpful, but curiosity and willingness to learn matter more.' },
    ],
  },
];
