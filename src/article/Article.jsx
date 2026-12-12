import React, { useEffect, useRef, useState } from 'react';
import '../guide/guide.css';
import './article.css';
import { HugeiconsIcon } from '@hugeicons/react';
import { PenTool03Icon, Rocket01Icon, SourceCodeIcon, Plant02Icon, AiChat02Icon, ComponentIcon, Package01Icon, AiBrain01Icon, MotionIcon, MagicWand01Icon } from '@hugeicons/core-free-icons';
import { supabase } from '../supabase.js';
import { relativeTime } from '../data.js';
import DotBand from './DotBand.jsx';
import MotionCurves from './MotionCurves.jsx';
import AgentFigure from './AgentFigure.jsx';
import SystemsFigure from './SystemsFigure.jsx';
import ShipFigure from './ShipFigure.jsx';
import TypeFigure from './TypeFigure.jsx';
import ThemeSwitch from './ThemeSwitch.jsx';
import { usePrice } from '../price.js';
import { NewsletterBlock, SiteFooter } from '../newsletter/Signup.jsx';

/* The front page (the user, 2026-12-03): the "Design Tales — Building Better Software with AI" article from
   elitethedev.substack.com, in the handbooks' article template, with its six illustrations: the user's own
   Figma frames, exactly as published on Substack (public/article/topic-1…6.webp; "get me exactly those frames
   in images first"). Figures.jsx holds an earlier interactive take, unused for now. The cohort's old front page lives on at /register. Copy is the article's
   own; spelling slips fixed, nothing else changed. */
// every Join button goes to the site's own join page, which takes the email and opens Bachs' checkout (2026-12-07)
const JOIN = '/join';
const LAST = 'https://elitethedev.substack.com/p/what-does-it-even-mean-to-be-a-designer';
// the Design Tales wordmark's colours (public/brand/designtales.svg)
// a button label that rolls up out of the button and back in from below on hover (article.css .dt-roll)
export const Roll = ({ children, alt }) => <span className="dt-roll"><span>{children}</span><span aria-hidden="true">{alt ?? children}</span></span>;
// the title's entrance, as on the Kore page (kore-words): each word rises from behind its own mask and fades in,
// 18ms after the one before. `from` continues the count across the title's pieces.
export const Words = ({ text, from = 0 }) => text.split(' ').map((w, k) => (
  <React.Fragment key={k}>{k > 0 && ' '}<span className="dt-w"><span style={{ '--i': from + k }}>{w}</span></span></React.Fragment>
));
const LOGO = ['#008FFF', '#009E85', '#00AC3A', '#9976F2', '#99C243', '#9A7582', '#C472FC', '#FBA523', '#FE5722', '#FF4D8C'];

const TOPICS = [
  { id: 'prompt', icon: AiChat02Icon, name: 'Prompt Engineering', img: '/article/topic-1.webp', body: [
    'The more descriptive and detailed your prompts are, the better AI can understand your design direction, generate consistent components, and build reusable design systems. In many cases, the extra context such as files, references and links does more to help the prompt than the text itself.',
    'How you choose what context to give, and how you direct the agent to reference it, becomes what matters most.'] },
  { id: 'systems', icon: ComponentIcon, name: 'Design Systems with AI', img: '/article/topic-2.webp', body: [
    'Design systems have helped designers work better with each other, but now we have new players on the team: the agents.',
    'Many teams, and designers alike, still build these systems the old way (for human use only), and this leads to inconsistent results and a whole lot of time wasted cleaning up.',
    'A design system built with agents in mind gets you better, consistent results from the very same prompt. It gives you alignment across human and agent team members, saves you hours of clean-up time, and millions in token usage.'] },
  { id: 'ship', icon: Package01Icon, name: 'Product Life Cycle: Build What Ships', img: '/article/topic-3.webp', body: [
    'Building products is only half of the story. Building products that ship, and grow around their users, is a whole different story of its own.',
    'How do we tell what is good? How do we build around user feedback? How do we manage integrations and deployments? Ever heard of Git? How do you price your products? How do you manage data? And a myriad of other questions that keep software products alive.'] },
  { id: 'literacy', icon: AiBrain01Icon, name: 'AI Literacy', img: '/article/topic-4.webp', body: [
    'Many people dabble in AI without understanding how it works under the hood. Yes, you can achieve a lot by going straight into prompting, but you will achieve a lot more by knowing why you prompted what you just prompted.',
    'Agents, harnesses, tokens, prompts, skills, MCPs, frameworks and SDKs are not merely buzzwords. Understanding how they work, what they can do, where their limits lie, and how to use different AI tools well helps you make better decisions throughout your design and building process.',
    { em: 'In this section we explore not just how to build products with AI, but how to build products that have AI infused in them.' }] },
  { id: 'motion', icon: MotionIcon, name: 'UI Motion and Presenting Your Work', img: '/article/topic-5.webp', body: [
    'Motion has never been more important. Even more importantly, it has never been more accessible.',
    'Learn how to bring interfaces to life with meaningful animation, communicate design decisions through motion, and present your work in a way that makes its value clear.'] },
  { id: 'design', icon: MagicWand01Icon, name: 'Design Better with AI', img: '/article/topic-6.webp', body: [
    'How much you achieve with AI is directly proportional to your workflow. Which tools should you use when? What inputs should you give the agent to get the most out of it? How do you direct the agent? These are a few of the questions we answer in the cohort.',
    'Discover how to bring AI into your everyday design process, from research and ideation to prototyping, execution and delivery, making your workflow faster and more efficient.',
    'Above all, you will learn what good design is and how good design should work.'] },
];

/* Resources (the user, 2026-12-04: "the resources panel should look exactly like the way it looks on the cohort
   dashboard"): the dashboard's "Shared in DesignTales" files, read from the same table (published rows, in the order
   set in Admin), drawn as the dashboard's Overview draws them: an icon grid of covers, name, and when it was added.
   Add or remove a file in Admin and it changes in both places. */
const COVERS = new Set(['directing-type', 'ai-literacy', 'color', 'motion', 'prompt-engineering', 'design-systems', 'cursors']);
const ART = { recording: '/icons/recording.svg', font: '/icons/font.svg', audio: '/icons/audio.svg', zip: '/icons/zip.svg', book: '/icons/book.svg' };
const artOf = (f) => (COVERS.has(f.id) ? `/icons/cover-${f.id}.svg?v=13` : ART[f.icon] || ART.zip);
function Resources() {
  const [files, setFiles] = useState(null);
  useEffect(() => {
    supabase.from('resources').select('id, name, kind, icon, href, added_at').eq('published', true).order('position').order('added_at', { ascending: false })
      .then(({ data }) => setFiles((data || []).filter((f) => f.id === 'cursors')));   // the homepage shows Better Cursors only (the user, 2026-12-07); the dashboard keeps the full list
  }, []);
  if (!files || !files.length) return null;
  return (
    <section className="dt-fm" aria-labelledby="resources">
      <div className="dt-fm-bar"><h2 id="resources" className="dt-fm-title">Get started with this resource</h2></div>
      <ul className="dt-fm-grid">
        {files.map((f) => (
          <li key={f.id}>
            <a className="dt-fm-tile" href={f.href || '#'}>
              <span className="dt-fm-art"><img src={artOf(f)} width="150" height="209" alt="" /></span>
              <span className="dt-fm-name">{f.name}</span>
              <span className="dt-fm-meta">{relativeTime(f.added_at)}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

// each topic's underline takes its icon's main colour (the user, 2026-12-04), from the icons' own fills
// topics whose still image has a dark-background copy (public/article/topic-N-dark.webp): only Prompt Engineering has a
// background apart from its artwork; the others are artwork edge to edge (2026-12-04)
const DARK_FIG = new Set(['prompt']);

const TOPIC_INK = ['#00AC3A', '#97DDF8', '#FF4D8C', '#CFE82C', '#FBA523', '#FE5722'];

const FOR = [
  [PenTool03Icon, 'UI/UX & Product Designers', 'looking to move beyond designing screens and understand the entire product-building process.'],
  [Rocket01Icon, 'No-Code & Indie Hackers', 'interested in turning ideas into working products with AI-powered tools.'],
  [SourceCodeIcon, 'Developers & Builders', 'who want a stronger grasp of design principles, creative direction and product thinking.'],
  [Plant02Icon, 'Aspiring Designers', 'looking to build the right foundations and understand what it means to design in an AI-first world.'],
];

/* FAQs on the front page (the user, 2026-12-08: "lets have FAQs on the cohort page"). Answers only say what the site
   already says elsewhere: dates and price from Next steps and price.js, joining from /join, Frames from /frames. */
const FAQS = [
  ['Do I need to know how to code?', 'No. Building with AI is introduced step by step, and the concepts are explained as you need them.'],
  ['I’m just starting out in design. Can I join?', 'Yes. A basic understanding of design is enough.'],
  ['Is it live or self-paced?', 'Live. Six sessions over two weeks, from Wednesday 9 to Sunday 20 December 2026. Wednesdays are theory classes; on Saturdays and Sundays we build products live in session. Every session starts at 6 PM WAT.'],
  ['What if I miss a session?', 'Each session is recorded, and the recording goes on the Recordings page of your dashboard.'],
  ['Do I need paid AI subscriptions?', 'Not necessarily. We use free alternatives where they exist. Some exercises are easier on a paid plan.'],
  ['How much is it?', '₦100,000 if you’re in Nigeria, $80 everywhere else. The page shows the price for where you are.'],
  ['How do I join?', 'Press Join the cohort and pay on the checkout page. Then sign in to the dashboard with the same email you paid with: sessions, recordings and handbooks are all there.'],
  ['Can my company pay for it?', <>Often, yes: many companies have a training budget. There’s <a href="/letter">a ready-made letter for your boss</a>, with the dates and price filled in.</>],
  ['Is anything included besides the sessions?', <>Yes: a month of Frames Pro, free, for everyone who registers. You open it from External tools on your dashboard. <a href="/frames">More about Frames</a>.</>],
];

export default function Article() {
  const price = usePrice();   // the visitor's own price: naira in Nigeria, dollars elsewhere
  // the dashboard is locked to students: its menu link shows a lock until you're signed in (2026-12-04)
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { fetch('/api/me', { credentials: 'same-origin' }).then((r) => r.json()).then((j) => setSignedIn(!!j.data)).catch(() => {}); }, []);
  useEffect(() => { document.title = 'Design Tales 3.0 · Building Better Software with AI · Paul Elite'; }, []);
  // the byline name's slot grows and shrinks with the text showing: measure both texts once the font is in
  useEffect(() => {
    const fit = () => document.querySelectorAll('.dt-author .dt-roll').forEach((r) => {
      const [a, b] = r.children; if (!a || !b) return;
      r.style.setProperty('--w0', a.scrollWidth + 'px'); r.style.setProperty('--w1', b.scrollWidth + 'px');
    });
    fit(); document.fonts?.ready.then(fit);
  }, []);
  // the header's three links sit side by side from the text column's left edge: measure their widths for the offsets
  useEffect(() => {
    const place = () => {
      const m = [...document.querySelectorAll('.dt-nav .dt-menu')]; if (m.length < 3) return;
      const gap = 22, w0 = m[0].offsetWidth, w1 = m[1].offsetWidth;
      const nav = document.querySelector('.dt-nav');
      nav.style.setProperty('--m1', w0 + gap + 'px'); nav.style.setProperty('--m2', w0 + w1 + gap * 2 + 'px');
    };
    place(); document.fonts?.ready.then(place);
  }, []);
  // links in the text: on each hover the underline grows, left to right, in a colour picked at random from the logo
  const pick = (e) => { const a = e.target.closest('.dt-article p a, .dt-article li a'); if (a && a.closest('.dt-toc')) return; if (a) a.style.setProperty('--u', LOGO[Math.floor(Math.random() * LOGO.length)]); };
  return (
    <main className="ar dt">
      {/* past students: one class free (2026-12-12), see /free-class */}
      <a className="dt-alumni" href="/free-class">
        <span><strong>In an earlier cohort?</strong> Choose one class of 3.0 to attend free.</span>
        <span className="dt-alumni-cta">Choose your free class</span>
      </a>
      <div className="ar-topbar dt-top">
        <a href="/" className="dt-brand" aria-label="Design Tales"><img src="/brand/designtales.svg" alt="" width="901" height="508" /></a>
        <nav className="dt-nav">
          <a href="/timeline" className="dt-menu"><Roll>Timeline</Roll></a>
          <a href="#scope" className="dt-menu"><Roll>Programme</Roll></a>
          <a href="/dashboard" className="dt-menu" aria-label={signedIn ? 'Dashboard' : 'Dashboard, for students: sign in'}><Roll>Dashboard</Roll>{!signedIn && <svg className="dt-lock" viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.8" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>}</a>
          <ThemeSwitch />
          <a href={JOIN} className="dt-join"><Roll>Join the cohort</Roll></a>
        </nav>
      </div>
      <div className="ar-wrap">
        <article className="ar-article dt-article" onMouseOver={pick} onFocus={pick}>
          <h1 className="ar-title" aria-label="Design Tales 3.0: Building Better Software with AI"><span className="dt-line dt-series" aria-hidden="true"><Words text="Design Tales 3.0" /></span><span className="dt-line" aria-hidden="true"><Words text="Building Better" from={3} /></span><span className="dt-line" aria-hidden="true"><Words text="Software with AI" from={5} /></span></h1>
          <span className="ar-date dt-by"><a href="https://x.com/elitethedev" className="dt-author" aria-label="Paul Elite on X, @elitethedev">
            <span className="dt-face" aria-hidden="true">
              <img src="/brand/paul.jpg" alt="" width="24" height="24" />
              <span className="dt-x"><svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2Z" /></svg></span>
            </span>
            <Roll alt="@elitethedev">Paul Elite</Roll>
          </a><span className="dt-date">Host</span></span>

          <blockquote className="dt-epi">You cannot keep driving forward by staring at the rear-view mirror.</blockquote>

          {/* intro rewritten 2026-12-04 from the user's Design Tales 3.0 announcement, which brings developers and
              everyone else on the product interface in alongside designers */}
          <p>Designers, developers and everyone else who works on the product interface are asking the same questions. Must designers become builders? Must developers learn design? Does either role still mean what it used to?</p>
          <p>I noticed that value always follows friction, and AI is going to take the friction out of a lot of procedures we are well acquainted with. That in turn reduces the market value of those procedures, and moves the value to new points of friction.</p>
          <p>The way we design and build products has changed a great deal over the past few years, and faster still in the last few months. Getting the most out of this new way of working takes a fresh point of view, and a new approach altogether. Done well, the reward far outweighs the investment.</p>
          <p>In <a href={LAST} className="dt-peek">one of my recent articles<span className="dt-peek-card" aria-hidden="true"><img src="/article/recent-og.jpg" width="1200" height="675" alt="" loading="lazy" decoding="async" /><span className="dt-peek-t">What does it even mean to be a designer anymore?</span><span className="dt-peek-s">elitethedev.substack.com</span></span></a> I spoke about how the role of designers moves from merely generating artifacts to direction and curation, while tasting for quality and keeping the experience intact. That shift doesn&rsquo;t stop at design: it reaches everyone who builds the interface.</p>
          <p>In a <strong>6-session, 2-week</strong> cohort I share my AI workflows across the entire product and brand surface, <strong>from ideation to building, presenting and launching</strong> what you make.</p>
          <p>At its core, the programme helps you get better results with well-engineered prompts and AI literacy, hold on to your creative direction in the products you build and the brands you design, and create AI-first design systems. Whether you design, code or do both, you will learn to create and maintain your first, or next, software product to industry standard.</p>

          <h2 id="scope">Scope of work</h2>
          <p className="dt-balance">The programme covers these six topics. There is a more detailed table of contents on <a href="/timeline">the cohort timeline</a>.</p>
          <ol className="dt-toc">{TOPICS.map((t) => <li key={t.id}><a href={'#' + t.id} style={{ '--tu': TOPIC_INK[TOPICS.indexOf(t)] }}><span className="dt-toc-ico" aria-hidden="true"><img className="ico-l" src={`/article/icons/topic-${TOPICS.indexOf(t) + 1}.svg?v=10`} width="16" height="16" alt="" /><img className="ico-d" src={`/article/icons/topic-${TOPICS.indexOf(t) + 1}-dark.svg?v=7`} width="16" height="16" alt="" /></span><span className="dt-toc-t">{t.name}</span></a></li>)}</ol>

          {TOPICS.map(({ id, name, img, body }, i) => (
            <section key={id} id={id} className="dt-topic">
              <h3>{name}</h3>
              <figure className="dt-fig">{id === 'motion' ? <MotionCurves /> : id === 'literacy' ? <AgentFigure /> : id === 'systems' ? <SystemsFigure /> : id === 'ship' ? <ShipFigure /> : id === 'design' ? <TypeFigure /> : <>{/* a dark-background copy where one exists (the background repainted, the artwork untouched) */}<img className={DARK_FIG.has(id) ? 'ico-l' : undefined} src={`${img}?v=2`} alt={`${name}: an illustration from the article`} width="1600" height="1492" loading={i ? 'lazy' : 'eager'} decoding="async" />{DARK_FIG.has(id) && <img className="ico-d" src={img.replace('.webp', '-dark.webp?v=2')} alt={`${name}: an illustration from the article`} width="1600" height="1492" loading="lazy" decoding="async" />}{/* the site's own dots over the backdrop (its baked-in ones were taken out of the image) */}{id === 'prompt' && <span className="dt-fig-dots" aria-hidden="true" />}</>}</figure>
              {body.map((b, k) => (typeof b === 'string' ? <p key={k}>{b}</p> : <p key={k}><em>{b.em}</em></p>))}
            </section>
          ))}

          <h2 id="for">Who is this for?</h2>
          <p>Designers, developers and anyone else looking to build software products, or make design artifacts, with AI. More precisely:</p>
          <ul className="dt-for">{FOR.map(([icon, a, b], k) => <li key={a}><span className="dt-for-ico" aria-hidden="true"><img className="ico-l" src={`/article/icons/for-${k + 1}.svg?v=10`} width="22" height="22" alt="" /><img className="ico-d" src={`/article/icons/for-${k + 1}-dark.svg?v=10`} width="22" height="22" alt="" /></span><span><strong>{a}</strong> {b}</span></li>)}</ul>

          <DotBand />
          <section className="dt-boss" aria-labelledby="boss">
            <h2 id="boss">A letter for your boss</h2>
            <p>Many companies have a training budget and are glad to spend it on something their team will use. Add your name and you get a letter from me asking your employer to cover the cohort, with the dates and what it covers already in it. Copy it, or open it straight in your email.</p>
            <a href="/letter" className="dt-btn white"><Roll>Write the letter</Roll></a>
          </section>

          <section className="dt-next" aria-labelledby="next">
            <h2 id="next">Next steps</h2>
            <dl className="dt-facts">
              <div><dt>Dates</dt><dd>Wednesday 9 to Sunday 20 December 2026</dd></div>
              <div><dt>Sessions</dt><dd>6 in total, over two weeks</dd></div>
              <div><dt>When</dt><dd>Wednesdays are theory classes. Saturdays and Sundays we build products live in session.</dd></div>
              <div><dt>Investment</dt><dd>{price}</dd></div>
            </dl>
          </section>
          <div className="dt-cta">
            <a href={JOIN} className="dt-btn"><Roll>Join the cohort</Roll></a>
          </div>
          <section className="dt-faq" aria-labelledby="faq">
            <h2 id="faq">Questions</h2>
            {FAQS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </section>
          <Resources />
          <NewsletterBlock source="article" />
          <SiteFooter form={false} />

          {/* "See you in class 👨‍🏫" taken out for now (the user, 2026-12-04) */}
        </article>
      </div>
    </main>
  );
}
