/* "From Figma to Live": one of the cohort's six handbooks (2026-11-30). Same shape as typography.js. */

export const GUIDE = {
  name: 'From Figma to Live',
  kicker: 'A handbook on building what you design',
  title: 'You don’t need to learn to code. You need to learn to direct the thing that codes.',
  lead: 'Seven chapters on turning a Figma file into a working, deployed site or app with AI coding tools: setting up, building in small steps, data, debugging and shipping.',
  by: 'Paul Elite',
};

export const CHAPTERS = [
  {
    id: 'map',
    nav: 'The map',
    keys: ['frontend', 'backend', 'deploy'],
    title: 'The map: what a website is made of',
    blocks: [
      { p: 'You don’t have to write code to build with AI, but you do need the map. When something breaks, you need to know which part to point at.' },
      { table: { head: ['Part', 'What it is', 'You’ll hear'], rows: [
        ['Frontend', 'What people see and click', 'React, Next.js, HTML, CSS'],
        ['Backend', 'What runs on a server: logins, payments, emails', 'API, server, functions'],
        ['Database', 'Where things are kept', 'Postgres, Supabase'],
        ['Hosting', 'Where it lives on the internet', 'Vercel, Netlify, Cloudflare'],
        ['Repository', 'The project’s history', 'Git, GitHub'],
      ] } },
      { p: 'A portfolio or a landing page is frontend and hosting only. An app people log into needs all five. Start with the first kind.' },
    ],
  },
  {
    id: 'setup',
    nav: 'Setting up',
    keys: ['coding agent', 'Git'],
    title: 'Setting up: one tool, one folder, one repository',
    blocks: [
      { p: 'Pick one AI coding tool and learn it well: a coding agent that works in your project folder, reads the files and runs commands (Claude Code, Cursor and others work this way). Switching tools every week costs more than any tool’s weakness.' },
      { list: ['Make one folder for the project.', 'Start Git on day one and commit after every step that works. Git is your undo button.', 'Write a short rules file (AGENTS.md or CLAUDE.md): the stack, your tokens, and how you like to work.', 'Ask the agent to explain any command before it runs one you don’t understand.'] },
      { pull: 'Commit every time something works. It costs nothing, and it is the only way back when something breaks.' },
    ],
  },
  {
    id: 'from-figma',
    nav: 'From the file',
    keys: ['Figma MCP', 'screenshots'],
    title: 'Getting the design across',
    blocks: [
      { p: 'There are two ways to show an AI your design: a screenshot, or the file itself. Screenshots work, but the model guesses the values. Figma MCP lets the coding tool read the frame: exact colours, sizes, spacing, text and components.' },
      { list: ['Tidy the file first: named layers, auto layout, variables, components.', 'Hand over one section at a time, not the whole page.', 'Give the tokens before the screens, so every screen uses them.', 'Check each section against the frame before moving on.'] },
      { fix: 'Using Figma MCP, read the frame I’ve selected and build only its header section as a component, using our design tokens. Match the spacing and type sizes exactly, list any values that aren’t tokens, and show me a screenshot of the result next to the frame.' },
    ],
  },
  {
    id: 'small-steps',
    nav: 'Small steps',
    keys: ['one change at a time'],
    title: 'Build in small steps',
    blocks: [
      { p: 'The most common mistake is asking for everything at once. “Build my whole site” produces a lot of code quickly and a mess slowly. Ask for one change at a time, check it in the browser, commit, then ask for the next.' },
      { table: { head: ['Too big', 'Right size'], rows: [
        ['Build the website', 'Build the header and navigation'],
        ['Make it responsive', 'Make the project grid two columns below 800px'],
        ['Add a blog', 'Add a blog list page that reads posts from a folder'],
      ] } },
      { pull: 'Small steps feel slower. They are much faster.' },
    ],
  },
  {
    id: 'data',
    nav: 'Data and logins',
    keys: ['environment variables', 'secrets'],
    title: 'When it needs data, logins and payments',
    blocks: [
      { p: 'Once a site remembers things (users, orders, messages) it needs a backend and a database. Hosted services like Supabase or Firebase give you both, with logins built in. Let the AI wire them up, but understand the one rule that matters most.' },
      { p: 'Keys and passwords are secrets. They live in environment variables on the server, never in the code you commit, and never in the browser. If you ever paste a secret key into a chat or a commit, rotate it: make a new one and delete the old.' },
      { fix: 'Add sign-up and log-in to this site using Supabase. Keep all keys in environment variables, use only the public key in the browser, and protect the database tables so each user can only read their own rows. Explain each step before you do it.' },
    ],
  },
  {
    id: 'debugging',
    nav: 'When it breaks',
    keys: ['error message'],
    title: 'When it breaks',
    blocks: [
      { p: 'It will break. That is normal, not a sign you’re doing it wrong. Debugging with AI is mostly about giving it the evidence instead of a description.' },
      { list: ['Copy the exact error message, from the terminal or the browser console, and paste it in full.', 'Say what you did, what you expected and what happened instead.', 'If the AI has tried three fixes that didn’t work, stop. Go back to your last commit and try a smaller step.', 'Ask it to explain the cause before it changes anything.'] },
      { pull: 'Paste the error, not your summary of the error.' },
    ],
  },
  {
    id: 'shipping',
    nav: 'Shipping it',
    keys: ['domain'],
    title: 'Shipping it',
    blocks: [
      { p: 'Deploying means putting the site on a host so anyone can visit it. Hosts like Vercel, Netlify and Cloudflare connect to your GitHub repository and publish every time you push. Your first deploy should happen in week one, not at the end.' },
      { list: ['Deploy early, even when it is unfinished. Problems are easier to fix one at a time.', 'Connect your own domain once it works on the host’s address.', 'Before sharing it: check it on a phone, check every link, and check the page title and preview image.'] },
      { fix: 'Prepare this project to deploy: check the build runs without errors, list every environment variable it needs, add a page title and social preview image for each page, and tell me the exact steps to deploy it to Vercel from GitHub.' },
    ],
  },
];
