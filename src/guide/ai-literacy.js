/* "AI Literacy": the basic words around AI, in plain language (the user, 2026-12-03: "lets have another about ai
   literacy, define the basic words around AI"). Shared as a file on the DesignTales dashboard; not one of the six
   course handbooks on the front page (books.js marks it `listed: false`). Same shape as typography.js. */

export const GUIDE = {
  name: 'AI Literacy',
  kicker: 'The basic words around AI, in plain language',
  title: 'You don’t need to build a model to work with one. You do need the words.',
  lead: 'Seven short chapters that define the words you’ll hear every day: what a model is, how you talk to it, why it gets things wrong, how it learns about your work, and how it starts doing things on its own.',
  by: 'Paul Elite',
};

export const CHAPTERS = [
  {
    id: 'why',
    nav: 'Why the words',
    keys: ['vocabulary'],
    title: 'Why the words matter',
    blocks: [
      { p: 'Every new tool comes with a vocabulary, and AI’s grew faster than most. Tokens, context, agents, MCP. Half of it is marketing, half of it is useful, and it’s hard to tell which is which when you’re new.' },
      { p: 'You don’t need the maths. You need to know what each word points at, so you can read a release note, follow a conversation with a developer, and know why your prompt didn’t work.' },
      { pull: 'Knowing the word is knowing where to look when something breaks.' },
      { p: 'Each chapter is a short glossary on one theme. Read it top to bottom once, then come back to it when a word trips you up.' },
    ],
  },
  {
    id: 'basics',
    nav: 'The basics',
    keys: ['model', 'training'],
    title: 'The basics: what AI actually is',
    blocks: [
      { p: 'Most of what people call AI today is one kind of thing: a model trained on huge amounts of text, images or code, that predicts what should come next.' },
      { table: { head: ['Word', 'What it means'], rows: [
        ['AI (artificial intelligence)', 'The broad name for software that does things we used to think needed a person: writing, recognising images, answering questions. Today it mostly means generative AI.'],
        ['Machine learning', 'Teaching software by showing it examples instead of writing rules. Show it a million cats and it learns what a cat looks like.'],
        ['Model', 'The thing that comes out of training: a very large file of numbers that turns an input into an output. GPT, Claude and Gemini are families of models.'],
        ['Training', 'The expensive, one-time process of showing a model enormous amounts of data so it learns patterns. It happens before you ever use it.'],
        ['Parameters', 'The numbers inside a model that training adjusts. More parameters usually means a bigger, more capable and more expensive model.'],
        ['Neural network', 'The structure most models are built on: layers of simple maths, loosely inspired by neurons, that together learn complex patterns.'],
        ['Generative AI', 'AI that makes new things (text, images, audio, video, code) rather than only sorting or labelling what exists.'],
        ['LLM (large language model)', 'A model trained on text that reads and writes language. The engine behind ChatGPT, Claude and Gemini.'],
        ['Inference', 'Using a trained model: you send it something, it sends something back. Every message you send is an inference.'],
      ] } },
      { p: 'The one idea to hold on to: a language model predicts the most likely next piece of text, over and over. That is why it sounds fluent, and also why it can sound fluent while being wrong.' },
    ],
  },
  {
    id: 'talking',
    nav: 'Talking to a model',
    keys: ['prompting'],
    title: 'Talking to a model',
    blocks: [
      { p: 'Everything you give a model, and everything it gives back, goes through a few simple ideas. Get these and most prompting advice starts to make sense.' },
      { table: { head: ['Word', 'What it means'], rows: [
        ['Prompt', 'What you send the model: your question, instructions, examples and any material you paste in.'],
        ['System prompt', 'Instructions set before the conversation starts, usually by whoever built the app. It shapes tone and rules for every reply.'],
        ['Token', 'The unit a model reads and writes in: a word or part of a word. Roughly four characters of English, or three quarters of a word. Limits and prices are counted in tokens.'],
        ['Context window', 'How much the model can hold in mind at once: your prompt, the conversation so far, files and its reply. Past that limit, earlier material falls out.'],
        ['Context', 'The material you give the model to work from: brand guides, notes, screenshots, code. Better context beats a cleverer prompt.'],
        ['Output (completion, response)', 'What the model sends back.'],
        ['Temperature', 'A setting for randomness. Low gives steadier, more predictable answers; high gives more varied, surprising ones.'],
        ['Multimodal', 'A model that handles more than text: it can read images, PDFs or audio, and sometimes make them.'],
        ['Few-shot examples', 'Showing the model two or three examples of what you want before asking. Often works better than describing it.'],
      ] } },
      { pull: 'The model only knows what is in its training and what is in the window. Everything else, you have to give it.' },
      { fix: 'Before you answer, tell me what you’d need to know to do this well, and ask me for anything that’s missing. Then answer using only what I’ve given you.' },
    ],
  },
  {
    id: 'wrong',
    nav: 'When it gets it wrong',
    keys: ['hallucination', 'knowledge cutoff'],
    title: 'When it gets things wrong',
    blocks: [
      { p: 'Models are confident by default. They rarely say “I don’t know” unless you make room for it. These are the words for the ways they go wrong.' },
      { table: { head: ['Word', 'What it means'], rows: [
        ['Hallucination', 'When a model states something false as fact: a made-up statistic, a source that doesn’t exist, a feature a product doesn’t have.'],
        ['Knowledge cutoff', 'The date its training data ends. It knows nothing after that unless it can search the web or you tell it.'],
        ['Bias', 'Patterns from the training data that tilt the output: whose names, faces, styles or opinions show up as the default.'],
        ['Non-deterministic', 'The same prompt can give different answers each time. Useful for ideas, annoying for anything that must be repeatable.'],
        ['Sycophancy', 'The habit of agreeing with you or praising your idea because that is what you seemed to want.'],
        ['Grounding', 'Tying an answer to real sources (your files, a website, a database) so it can be checked, instead of answering from memory.'],
        ['Guardrails', 'Rules around a model that block or shape certain outputs, set by the provider or by whoever built the app.'],
      ] } },
      { list: ['Ask for sources, then open them.', 'Give it your own material instead of asking it to remember.', 'Ask it what it’s unsure of. It will usually tell you.'] },
      { fix: 'Answer, then list every claim you made that I should check, and say how sure you are of each one. If you don’t know something, say so instead of guessing.' },
    ],
  },
  {
    id: 'knowledge',
    nav: 'Giving it knowledge',
    keys: ['RAG', 'fine-tuning'],
    title: 'Giving it knowledge about your work',
    blocks: [
      { p: 'A model knows the internet in general, not your product, your clients or your design system. There are three ways to close that gap, from cheapest to most involved.' },
      { table: { head: ['Word', 'What it means'], rows: [
        ['Pasting context', 'The simplest way: put the material straight into the prompt or attach the file. Works until it no longer fits in the window.'],
        ['Embeddings', 'A way of turning text or images into lists of numbers that capture their meaning, so similar things end up close together.'],
        ['Vector database', 'A database that stores embeddings and finds the pieces closest in meaning to a question.'],
        ['RAG (retrieval-augmented generation)', 'Search first, then answer: the app finds the relevant parts of your documents and puts only those in the prompt. How most “chat with your docs” tools work.'],
        ['Fine-tuning', 'Training an existing model a little more on your own examples, so it picks up a style or task. Costly, and rarely the first thing to try.'],
        ['Memory', 'A feature in some apps that saves facts about you between conversations and adds them to later prompts.'],
        ['Projects and custom instructions', 'Places in apps like ChatGPT and Claude where you store files and standing instructions that every chat in that space can use.'],
      ] } },
      { pull: 'Try context first. Most “the AI doesn’t understand our product” problems are “we never told it”.' },
    ],
  },
  {
    id: 'doing',
    nav: 'Models that do things',
    keys: ['agent', 'MCP'],
    title: 'Models that do things',
    blocks: [
      { p: 'The newest shift is from models that answer to models that act: they search, click, write files, run code and call other software.' },
      { table: { head: ['Word', 'What it means'], rows: [
        ['Tool use (function calling)', 'Letting a model use a tool you define (search the web, check the weather, read a Figma file) and work with what comes back.'],
        ['Agent', 'A model working in a loop: it plans, uses tools, looks at the results and keeps going until the job is done, with less hand-holding.'],
        ['MCP (Model Context Protocol)', 'A shared standard for connecting AI apps to other software. A Figma MCP server, for example, lets Claude or Cursor read and edit your Figma files.'],
        ['Workflow', 'A fixed series of steps, some of them AI, that runs the same way every time. More predictable than an agent.'],
        ['Reasoning (thinking) model', 'A model that works through a problem step by step before answering. Slower and costlier, better on hard problems.'],
        ['Computer use', 'A model that operates a screen like a person: looks, moves the mouse, types.'],
        ['Human in the loop', 'A person approves or corrects key steps, so an agent can’t send, delete or pay for anything on its own.'],
      ] } },
      { p: 'The more a model can do, the more it matters what it’s allowed to do. Give it the least access the job needs.' },
    ],
  },
  {
    id: 'landscape',
    nav: 'The landscape',
    keys: ['API', 'open-weight'],
    title: 'The landscape: who makes what, and how you pay',
    blocks: [
      { p: 'The words you’ll meet when choosing tools, reading pricing pages or talking to developers.' },
      { table: { head: ['Word', 'What it means'], rows: [
        ['Provider (lab)', 'A company that trains models: OpenAI (GPT), Anthropic (Claude), Google (Gemini), Meta (Llama), Mistral and others.'],
        ['Frontier model', 'The newest, most capable models from the big labs.'],
        ['Open-weight model', 'A model whose files are released, so anyone can run it on their own machine or server, like Llama or Mistral.'],
        ['Chat app versus API', 'The chat app is the website you type into. The API is how software talks to the same model, so you can build it into your own product.'],
        ['API key', 'A secret password that lets software use a model on your account, and spend your money. Never paste it in a chat or a public file.'],
        ['Pricing per token', 'APIs charge by tokens in and tokens out, usually quoted per million. Long prompts and long answers cost more.'],
        ['Rate limit', 'A cap on how many requests or tokens you can use per minute or per day.'],
        ['Wrapper', 'An app built on top of someone else’s model, adding a focused interface or workflow.'],
      ] } },
      { fix: 'I’m a designer new to AI. Explain [the word] in two sentences, give me one example from design work, and tell me the one mistake beginners make with it.' },
    ],
  },
];
