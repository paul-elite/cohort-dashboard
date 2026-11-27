/* The words on the registration page (2026-11-27), laid out after aiforui.dev. DRAFT: written in Paul's voice
   from what the cohort site itself shows. Edit freely; the layout reads everything from here.

   Left out on purpose until there are real ones to show: a count of past students, "trusted by" logos and
   testimonials. Add them as QUOTES below (each { text, name, role }) and they appear between sections. */

export const HERO = {
  title: ['Design interfaces that feel', 'right, and know why they do'],
  lead: 'A live cohort for designers who want to make interface decisions on purpose, not by feel.',
};

// The opening essay, one paragraph per line. **bold** is allowed.
export const ESSAY = [
  'You know the feeling. The screen is done, it works, and something is still off.',
  'Maybe the spacing. Maybe the type. Maybe that input that looks fine until somebody actually types into it. You can feel it, but you can’t name it, so you nudge things around until they look okay-ish and move on.',
  'That’s how most of us learned. Copy what looks good, hope it holds up. **It works, until it doesn’t.**',
];

export const WHY = {
  title: 'Taste is a skill, not a gift',
  body: [
    'The designers whose work feels effortless aren’t guessing. They know why a line of text sits where it sits, why one input feels calm and another feels cheap, why a layout breathes.',
    'Mind you, none of that is magic. It’s a set of decisions you can learn, practise and repeat. **That’s what this cohort is for.**',
  ],
};

// "What you'll learn": DRAFT, drawn from what the cohort space covers (its UI elements, type anatomy and input
// pages, and the live sessions). Rewrite to match the real curriculum.
export const LEARN = {
  intro: 'This is a cohort about the decisions behind interfaces, the ones you usually make by feel. You’ll learn:',
  items: [
    'How type actually works: its anatomy, sizes and spacing, so text reads well instead of just fitting.',
    'How to design the everyday pieces, buttons, inputs and the rest, so they feel solid in use, not just in a screenshot.',
    'How to look at your own screen like a reviewer and name exactly what’s off.',
    'How to explain your decisions, so feedback becomes a conversation instead of a guessing game.',
  ],
  outro: 'Every session comes with its notes, files and practice pages in the cohort space, so nothing gets lost between weeks.',
};

export const BIO = {
  title: 'Hey, I’m Paul',
  body: [
    'I’m a product designer. I write about the small decisions behind interfaces, the kind most people only notice when they’re wrong, and I build my own tools along the way.',
    'DesignTales is where I teach those decisions live, with real examples, in a small group where you can ask the awkward questions.',
  ],
  link: { label: 'paulelite.com', href: 'https://paulelite.com' },
  // the two live demos under the bio: pieces of the cohort space itself
  demos: [
    { kind: 'type', caption: 'Type anatomy', note: 'a page in the cohort space.' },
    { kind: 'input', caption: 'Input playground', note: 'a page in the cohort space.' },
  ],
};

// What every member gets: each true of the cohort site as it stands
export const INCLUDED = [
  { title: 'Live sessions', body: 'Taught live on Google Meet, with time for your questions in every session.', art: 'live' },
  { title: 'The cohort space', body: 'A home for the cohort: the calendar, every session’s notes, your to-dos and the tools we use.', art: 'space' },
  { title: 'Recordings and files', body: 'Session recordings, fonts and files shared with the group, kept in one place.', art: 'files' },
  { title: 'Practice pages', body: 'Hands-on pages for UI elements, type anatomy and inputs, to try ideas out as you learn them.', art: 'practice' },
];

// Real quotes only: { text, name, role }
export const QUOTES = [];

// Questions with answers the site already knows. Add more as people ask them.
export const FAQ = [
  {
    group: 'The cohort',
    items: [
      { q: 'Where do the sessions happen?', a: 'Live on Google Meet. Once you’re in, the cohort space has the link, the calendar and a reminder when a session is live.' },
      { q: 'Who is it for?', a: 'Designers at any stage, from just starting out to senior, and anyone switching into design. The form asks where you are so the sessions can meet you there.' },
      { q: 'What happens after I register?', a: 'Your seat is saved straight away. We’ll reach you by email and on WhatsApp with what happens next, before the first session.' },
    ],
  },
  {
    group: 'Help',
    items: [{ q: 'Can’t find the answer you’re looking for?', a: 'Register anyway and add your question under “What do you want to get out of the cohort?”. We’ll answer it when we reach out.' }],
  },
];
