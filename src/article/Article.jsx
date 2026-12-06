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

/* The front page (the user, 2026-12-03): the "Design Tales — Building Better Software with AI" article from
   elitethedev.substack.com, in the handbooks' article template, with its six illustrations: the user's own
   Figma frames, exactly as published on Substack (public/article/topic-1…6.webp; "get me exactly those frames
   in images first"). Figures.jsx holds an earlier interactive take, unused for now. The cohort's old front page lives on at /register. Copy is the article's
   own; spelling slips fixed, nothing else changed. */
const JOIN = 'https://selar.com/7x516z4bo7';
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
const COVERS = new Set(['directing-type', 'ai-literacy', 'color', 'motion']);
const ART = { recording: '/icons/recording.svg', font: '/icons/font.svg', audio: '/icons/audio.svg', zip: '/icons/zip.svg', book: '/icons/book.svg' };
const artOf = (f) => (COVERS.has(f.id) ? `/icons/cover-${f.id}.svg?v=10` : ART[f.icon] || ART.zip);
function Resources() {
  const [files, setFiles] = useState(null);
  useEffect(() => {
    supabase.from('resources').select('id, name, kind, icon, href, added_at').eq('published', true).order('position').order('added_at', { ascending: false })
      .then(({ data }) => setFiles(data || []));
  }, []);
  if (!files || !files.length) return null;
  return (
    <section className="dt-fm" aria-labelledby="resources">
      <div className="dt-fm-bar"><h2 id="resources" className="dt-fm-title">Get started with these resources</h2></div>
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

// light or dark (2026-12-04): a sun or moon in the header. Light is the default; a choice of dark is kept in
// localStorage ('cohort-theme', the key main.jsx reads at load).
function ThemeSwitch() {
  const read = () => document.documentElement.dataset.tone === 'neutral';
  const [dark, setDark] = useState(read);
  const wave = useRef(null);
  const hover = useRef({ on: false, amp: 0, t0: 0, raf: 0 });
  const flip = () => {
    const d = !read();
    document.documentElement.dataset.tone = d ? 'neutral' : 'tint';
    try { localStorage.setItem('cohort-theme', d ? 'dark' : 'light'); } catch { /* storage off */ }
    setDark(d);
  };
  // hovering makes the dividing line ripple like water (2026-12-04): a travelling sine whose height swells in while
  // the pointer is on the switch and settles back to a straight line when it leaves
  const edge = (amp, phase) => {
    let d = 'M2 2L2 12';
    for (let x = 2; x <= 22; x += 0.5) d += `L${x} ${(12 + amp * Math.sin((x / 20) * Math.PI * 2.4 + phase) * Math.sin(((x - 2) / 20) * Math.PI)).toFixed(2)}`;
    return d + 'L22 2Z';
  };
  const run = (now) => {
    const h = hover.current;
    if (!h.t0) h.t0 = now;
    h.amp += ((h.on ? 1.5 : 0) - h.amp) * 0.09;
    wave.current?.setAttribute('d', edge(h.amp, -(now - h.t0) / 170));
    if (!h.on && h.amp < 0.02) { wave.current?.setAttribute('d', edge(0, 0)); h.raf = 0; h.t0 = 0; return; }
    h.raf = requestAnimationFrame(run);
  };
  const enter = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const h = hover.current; h.on = true; if (!h.raf) h.raf = requestAnimationFrame(run);
  };
  const leave = () => { hover.current.on = false; };
  useEffect(() => () => cancelAnimationFrame(hover.current.raf), []);
  return (
    <button type="button" className={'dt-theme' + (dark ? ' is-dark' : '')} onClick={flip} onPointerEnter={enter} onPointerLeave={leave} onFocus={enter} onBlur={leave} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={dark}>
      {/* the half-filled circle (2026-12-04: "use the semi circle type not sun and moon"), turned a quarter so the
          halves sit side by side; it turns half a revolution when the mode changes, so the filled half flips sides */}
      <svg className="dt-theme-half" viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
        <defs><clipPath id="dt-theme-clip"><circle cx="12" cy="12" r="8.2" /></clipPath></defs>
        <path ref={wave} d={edge(0, 0)} fill="currentColor" clipPath="url(#dt-theme-clip)" />
        <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </button>
  );
}

export default function Article() {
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
          {/* the six topic figures as one reel (the user, 2026-12-06): each recorded from this page at 2x, sped up 1.3x and
              joined with short crossfades (public/article/topics.mp4) */}
          <figure className="dt-fig dt-reel"><video src="/article/topics.mp4?v=1" poster="/article/topics-poster.jpg?v=1" width="1352" height="1260" autoPlay={!window.matchMedia("(prefers-reduced-motion: reduce)").matches} muted loop playsInline preload="metadata" aria-label="The six topics, one after another: prompt engineering, design systems, shipping, AI literacy, motion and type" /></figure>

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
              <div><dt>Investment</dt><dd>$80, or ₦100,000</dd></div>
              <div><dt>Early access</dt><dd>33% off, until Sunday 6 December 2026</dd></div>
            </dl>
          </section>
          <div className="dt-cta">
            <a href={JOIN} className="dt-btn"><Roll>Join the cohort</Roll></a>
          </div>
          <Resources />

          {/* "See you in class 👨‍🏫" taken out for now (the user, 2026-12-04) */}
        </article>
      </div>
    </main>
  );
}
