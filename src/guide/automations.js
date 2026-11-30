/* "Automations and Agents": one of the cohort's six handbooks (2026-11-30). Same shape as typography.js. */

export const GUIDE = {
  name: 'Automations and Agents',
  kicker: 'A handbook on handing off the repetitive',
  title: 'If you’ve done it three times by hand, it’s probably a workflow.',
  lead: 'Six chapters on finding work worth automating, building workflows that run on their own, knowing when you need an agent instead, and keeping a person in the loop where it matters.',
  by: 'Paul Elite',
};

export const CHAPTERS = [
  {
    id: 'spot',
    nav: 'What to automate',
    keys: ['trigger', 'repeated'],
    title: 'What’s worth automating',
    blocks: [
      { p: 'Good candidates are tasks that are repeated, predictable and boring: copying details from a form into a spreadsheet, sending the same follow-up email, turning meeting notes into tasks, collecting competitor updates every Monday.' },
      { table: { head: ['Automate', 'Keep by hand'], rows: [
        ['Moving data from one tool to another', 'Decisions about people or money'],
        ['First drafts of routine messages', 'The final word to an important client'],
        ['Weekly research and summaries', 'Anything you only do once'],
      ] } },
      { list: ['Write the task down step by step, exactly as you do it now.', 'Find the trigger: what starts it? A form, an email, a time of day.', 'Find the output: where does the result go?'] },
      { pull: 'You can’t automate a task you can’t describe.' },
    ],
  },
  {
    id: 'workflows',
    nav: 'Workflows',
    keys: ['steps', 'no-code'],
    title: 'Workflows: trigger, steps, output',
    blocks: [
      { p: 'A workflow is a fixed chain: when this happens, do these steps, in this order. No-code tools like Zapier, Make and n8n let you build one by connecting blocks, and most can now call an AI model as one of the steps.' },
      { code: `Trigger:  a new enquiry arrives through the website form
Step 1:   add the person to the clients spreadsheet
Step 2:   AI drafts a reply using our services page and the enquiry
Step 3:   send the draft to me for approval
Output:   on approval, the reply is sent and the sheet is marked "replied"` },
      { p: 'Start with the dullest version that works. Add the AI step last, once the plumbing is reliable.' },
    ],
  },
  {
    id: 'ai-steps',
    nav: 'AI as a step',
    keys: ['structured output'],
    title: 'Putting AI inside a workflow',
    blocks: [
      { p: 'An AI step is only as reliable as its instructions. Inside a workflow there is no one to ask follow-up questions, so the prompt has to say exactly what to produce and in what shape.' },
      { list: ['Ask for structured output, such as fields in JSON, when the next step needs to read it.', 'Give it the material: paste the enquiry, the page, the notes. Don’t make it guess.', 'Say what to do when it can’t: “If the enquiry isn’t about design work, return category: other.”'] },
      { fix: 'Read the enquiry below and return JSON with these fields only: name, company, what they need (one sentence), budget if mentioned (else null), urgency (low, medium or high), and category (design, build, both or other). Don’t add fields or commentary.' },
    ],
  },
  {
    id: 'agents',
    nav: 'Agents',
    keys: ['agent', 'tools'],
    title: 'When you need an agent instead',
    blocks: [
      { p: 'A workflow follows fixed steps. An agent decides its own steps: it is given a goal and some tools (search the web, read a page, write to a sheet) and works out the order itself. That makes agents good at open tasks like research, and riskier everywhere else.' },
      { table: { head: ['Use a workflow when', 'Use an agent when'], rows: [
        ['The steps are always the same', 'The steps depend on what it finds'],
        ['Mistakes are costly', 'A wrong turn is cheap to correct'],
        ['It runs hundreds of times', 'It runs occasionally, with you watching'],
      ] } },
      { pull: 'Give an agent the fewest tools it needs. Every tool is something it can get wrong.' },
    ],
  },
  {
    id: 'human',
    nav: 'A person in the loop',
    keys: ['approval'],
    title: 'Keep a person in the loop',
    blocks: [
      { p: 'Anything that speaks for you, spends money or can’t be undone should stop for approval. The automation does the work; you press send.' },
      { list: ['Emails to clients: draft automatically, send by hand.', 'Payments and refunds: never fully automatic.', 'Deleting anything: never automatic.', 'Posting publicly: review first.'] },
      { p: 'An approval step costs you seconds and saves you from the one time the AI misread the situation.' },
    ],
  },
  {
    id: 'running',
    nav: 'Keeping it running',
    keys: ['logs'],
    title: 'Keeping it running',
    blocks: [
      { p: 'Automations fail quietly. A connected account logs out, a form changes, a limit is reached, and nothing tells you. Build in a way to notice.' },
      { list: ['Send yourself a message when a run fails.', 'Keep the logs, and look at them once a week.', 'Write down what each automation does and what it is connected to.', 'Test it again whenever you change a tool it depends on.'] },
      { fix: 'Look at this workflow and list every way it could fail without anyone noticing: expired logins, empty fields, rate limits, changed formats. For each, suggest a check or an alert I can add.' },
    ],
  },
];
