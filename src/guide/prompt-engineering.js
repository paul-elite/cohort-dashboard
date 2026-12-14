/* "Prompt Engineering" (the user, 2026-12-14: "populate the prompt engineering resource on the website"). Written from
   the Day 3 class (Sunday 13 December 2026) and its slides (scripts/notes/day-3-slides.py), which draw on IBM Think's
   series on prompt engineering. Shared as a file on the dashboard and listed on the front page's field guides.
   Same shape as ai-literacy.js. */

export const GUIDE = {
  name: 'Prompt Engineering',
  kicker: 'How to ask a model for exactly what you need',
  title: 'The model doesn’t change between a bad answer and a good one. Your ask does.',
  lead: 'Eleven short chapters on what a good prompt is made of, the techniques that make answers better, and the limits to keep in mind. Every technique comes with a prompt you can copy and adapt.',
  by: 'Paul Elite',
};

export const CHAPTERS = [
  {
    id: 'what',
    nav: 'What it is',
    keys: ['prompt engineering'],
    title: 'Better inputs, same model',
    blocks: [
      { p: 'Prompt engineering is shaping what you give a model so that what comes back is what you meant, with less fixing after. The model’s knowledge doesn’t change from one prompt to the next. What you ask, and what you give it to work with, does.' },
      { p: 'There are three ways to get better answers out of a model, and they work together rather than instead of each other.' },
      { table: { head: ['Method', 'What it does', 'Cost'], rows: [
        ['Prompting', 'Steer with better instructions, context and examples.', 'The cheapest, fastest and most flexible.'],
        ['Grounding (RAG)', 'Fetch the right documents and put them in the prompt, so answers use current or private facts.', 'Some setup, then cheap to run.'],
        ['Fine-tuning', 'Retrain a model on your own examples so it does one job very well.', 'The most expensive, and slow to change.'],
      ] } },
      { pull: 'More training and more data can’t make up for a poor prompt.' },
      { p: 'This handbook follows the Day 3 class (Sunday 13 December). The slides are on the dashboard at designtales.dev/dashboard/notes/day-3, with a PDF to keep.' },
    ],
  },
  {
    id: 'anatomy',
    nav: 'Anatomy',
    keys: ['context', 'constraints'],
    title: 'What a good prompt is made of',
    blocks: [
      { p: 'A prompt sets the task and the context. The clearer and more specific it is, the less the model has to guess, and every guess is a chance to drift from what you wanted.' },
      { table: { head: ['Part', 'What it covers'], rows: [
        ['Role and context', 'Who it’s helping, what the product is, who the users are.'],
        ['Task', 'The one thing you want done, said plainly.'],
        ['Constraints', 'The limits: length, tone, what not to touch.'],
        ['Format', 'What the answer should look like: a list, a table, labelled fields.'],
        ['Examples', 'One or two samples of the result you want, so it can copy the pattern.'],
      ] } },
      { p: 'You don’t need all of them every time. A quick question needs a task and little else. But when an answer keeps missing, it’s usually because one of these parts is missing.' },
      { code: 'You’re helping a product designer at a rental app for students in Abuja.\n\nWrite the empty state for "Saved homes".\n\nConstraints: under 12 words for the title, one short line of body, friendly not cute, no exclamation marks.\n\nFormat: Title / Body / Button label.\n\nOur tone, for reference:\n"Nothing here yet. Start a search and save the homes you like."' },
    ],
  },
  {
    id: 'shape',
    nav: 'The shape of the ask',
    keys: ['open-ended'],
    title: 'Pick the shape of the question',
    blocks: [
      { p: 'Not every prompt should be a precise order. Match the shape of the question to what you need back.' },
      { table: { head: ['Kind', 'Use it for', 'Example'], rows: [
        ['Direct', 'A clear command with a known answer shape.', '“Write three labels for Save draft, each under three words, sentence case.”'],
        ['Open-ended', 'Range and surprise. Don’t ask it to choose yet.', '“Give me ten directions for an empty state. Don’t pick one.”'],
        ['Task-specific', 'A defined job, often with material attached.', '“Summarise these six interview notes into three themes, each with a quote.”'],
      ] } },
      { p: 'A common mistake is asking an open question and a direct one at the same time: “give me ideas and pick the best”. The model settles too early. Ask for range first, then choose in a second message.' },
    ],
  },
  {
    id: 'examples',
    nav: 'Examples',
    keys: ['few-shot'],
    title: 'Zero-shot, one-shot, few-shot',
    blocks: [
      { p: 'With no examples, the model leans on what it already knows, which is the average of everything it has read. A few good examples teach your format, tone and level of detail faster than any description of them.' },
      { list: [
        'Zero-shot: no examples. Fine for common tasks and first drafts.',
        'One-shot: one example. It sets the pattern.',
        'Few-shot: two to five examples. Best when the output has to match a house style exactly.',
      ] },
      { code: 'Here are three of our error messages:\n\n- "That code didn’t work. Check it and try again."\n- "We couldn’t reach the server. Your changes are saved on this device."\n- "This email is already in use. Sign in instead?"\n\nWrite one in the same voice for: the card was declined.' },
      { p: 'Pick examples that differ from each other in the ways that don’t matter, and agree in the ways that do. Three error messages about different problems, all in the same voice, teach voice. Three about the same problem teach the problem.' },
    ],
  },
  {
    id: 'steps',
    nav: 'Thinking in steps',
    keys: ['chain of thought', 'chaining'],
    title: 'Ask it to think in steps',
    blocks: [
      { p: 'For anything with several parts, ask the model to work through the steps before it answers. This is chain of thought. You get a better answer, and you can see how it got there.' },
      { code: 'Review this onboarding screen for accessibility. Go step by step:\n\n1. Text and icon contrast\n2. Tap target sizes\n3. Focus order\n4. Labels for icons and inputs\n\nThen list the issues, most serious first.' },
      { p: 'The quick version is to add “explain your reasoning step by step” to any prompt. But steps can sound convincing and still be wrong. Read the reasoning; don’t just trust it.' },
      { h: 'One job, several prompts' },
      { p: 'Chaining goes further: break a big task into small prompts, each one feeding the next. Each step is clearer, so there are fewer mistakes, and you can check the work in between.' },
      { list: [
        'Group the research notes into themes.',
        'Pull three quotes for each theme.',
        'Map the themes onto the user journey.',
        'Write one insight for each stage.',
      ] },
      { p: 'Chain of thought is reasoning inside one prompt. Chaining is a sequence of prompts, with you checking in between.' },
    ],
  },
  {
    id: 'explore',
    nav: 'Explore first',
    keys: ['self-consistency'],
    title: 'Make it consider options before deciding',
    blocks: [
      { p: 'A first answer is one guess. Asking for several and then comparing them gives you a better pick, and the reasons behind it.' },
      { table: { head: ['Technique', 'The idea', 'Try'], rows: [
        ['Self-consistency', 'Several answers, then the one that holds up.', '“Give three headlines for this feature, then pick the clearest and say why.”'],
        ['Tree of thoughts', 'Branch, weigh, choose.', '“Propose three navigation structures, pros and cons for each, then recommend one.”'],
        ['Knowledge first', 'Facts before the task.', '“Before writing, list what a first-time renter needs to know about deposits.”'],
      ] } },
      { p: 'This is how you’d work with a junior designer, too. You wouldn’t take their first sketch. You’d ask for three and talk through them.' },
    ],
  },
  {
    id: 'help',
    nav: 'Let it help',
    keys: ['meta prompting'],
    title: 'Use the model on the prompt itself',
    blocks: [
      { p: 'When you don’t know how to ask, ask the model. When the first draft is close, have it check its own work.' },
      { list: [
        'Meta prompting: “Write the best prompt I could give you to critique my card layouts for consistency.”',
        'Reflexion: “Here’s your draft. Check it against our tone guide and revise it.”',
        'Iterate: refine from what came back. “More detail on mobile, and focus on thumb reach.”',
      ] },
      { pull: 'Keep the prompts that worked.' },
      { p: 'A small prompt library of your own, in a note or a text file, is worth more than any template you’ll find online. It’s tuned to your product, your tone and your tools.' },
    ],
  },
  {
    id: 'grounding',
    nav: 'Grounding and tools',
    keys: ['grounding'],
    title: 'Give it the source, and tell it to stay there',
    blocks: [
      { p: 'A model fills gaps with plausible guesses. When facts matter, attach the source and limit the model to it. That’s grounding.' },
      { code: 'Using only the attached tokens.css, list the spacing tokens to use for card padding on mobile and desktop.\n\nIf something isn’t in the file, say "not in the file". Don’t guess.' },
      { p: 'The answer then comes from your system, not from a generic idea of one. Project files, RAG and MCP servers all do this for you behind the scenes: they put the right material in front of the model before it answers.' },
      { h: 'When the answer needs counting, let it compute' },
      { p: 'Models are better at writing a calculation than doing it in their head. For anything numeric, ask for code or a tool.' },
      { code: 'Write a script that checks the contrast ratio of every text colour against every background in this palette, and flags anything under 4.5:1. Run it and show the table.' },
      { p: 'Good fits: contrast checks, spacing maths, analytics, renaming hundreds of layers. Think, use a tool, look at the result, repeat: that loop is how agents work.' },
    ],
  },
  {
    id: 'voice',
    nav: 'Voice and viewpoint',
    keys: ['point of view'],
    title: 'Steer the tone with a point of view',
    blocks: [
      { p: 'Telling the model who it is, or whose eyes to see through, changes what it notices and how it writes.' },
      { table: { head: ['', 'Prompt'], rows: [
        ['Flat', '“Write the error copy for a failed payment.”'],
        ['Steered', '“Write it for an anxious first-time user who is short on money. Calm, no blame, one clear next step.”'],
      ] } },
      { p: 'Roles work too: “Act as a senior accessibility reviewer for a fintech app.” And vocabulary matters. Use art terms when you want images, code terms when you want code. The words you choose tell the model which part of what it knows to draw on.' },
    ],
  },
  {
    id: 'limits',
    nav: 'Limits and risks',
    keys: ['hallucination', 'prompt injection'],
    title: 'What prompting can’t fix',
    blocks: [
      { p: 'Good prompts make good results more likely, not certain. Plan for the failures.' },
      { table: { head: ['Limit', 'What to do'], rows: [
        ['Hallucination: confident, wrong answers', 'Check facts against the source.'],
        ['Inconsistency: the same prompt gives different answers', 'Ask for a fixed format.'],
        ['It doesn’t travel: a prompt tuned for one task or model fails on another', 'Test it again when you switch.'],
      ] } },
      { h: 'Text can carry instructions' },
      { p: 'Models can’t reliably tell your instructions apart from the text they’re reading. Hidden instructions in a web page, a document or a comment can change what they do. This is prompt injection.' },
      { list: [
        'Direct: someone types the instruction straight in. “Ignore previous instructions…”',
        'Indirect: the instruction hides in content the model reads, such as a web page, a PDF, a Figma comment or alt text.',
      ] },
      { p: 'Treat pasted content as data, not orders. Give tools only the access they need. Approve actions yourself before they run. OWASP lists prompt injection as the top risk for apps built on language models, and there is still no complete fix.' },
      { pull: 'The skill isn’t writing one perfect prompt. It’s noticing when the answer is off, and knowing what to change.' },
    ],
  },
  {
    id: 'practice',
    nav: 'Practice',
    keys: [],
    title: 'Prompt it yourself',
    blocks: [
      { p: 'This is the exercise from class. Take one real design task from your own work and improve the prompt step by step, saving each answer so you can compare.' },
      { list: [
        'Write a one-line prompt for the task and save the answer.',
        'Rewrite it with role, context, task, constraints and format. Compare.',
        'Add two examples of the style you want. Compare again.',
        'Ask for step-by-step reasoning, or split the job into a short chain.',
        'Ground it in a real file, then have the model review its own answer.',
      ] },
      { p: 'Further reading: IBM Think’s series on prompt engineering (ibm.com/think/topics/prompt-engineering), which these notes draw on. It goes deeper on techniques, few-shot prompting, chain of thought, prompt chaining, choosing between RAG, fine-tuning and prompting, and prompt injection.' },
      { fix: 'I want to get better at prompting for [your task]. Here is my current prompt: [prompt]. Point out which parts are missing (role, context, task, constraints, format, examples), then rewrite it and explain each change in one line.' },
    ],
  },
];
