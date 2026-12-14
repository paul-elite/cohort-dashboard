import React, { useEffect } from 'react';
import '../guide/guide.css';
import '../article/article.css';
import './home.css';
import ThemeSwitch from '../article/ThemeSwitch.jsx';
import { BOOKS } from '../guide/books.js';
import { NewsletterBlock, SiteFooter } from '../newsletter/Signup.jsx';

/* The front page as a design publication (the user, 2026-12-14: "let the design tales homepage not be all about the
   cohort, we are starting a design publication"). Essays first, then field guides, then the cohort as one section.
   Everything listed is real: the essays are the user's own Substack posts (elitethedev.substack.com, covers saved in
   public/essays), the guides are the handbooks in guide/books.js. The cohort's article moved to /cohort. */
// the article's rolling button label and word-by-word title entrance (copied, so this page doesn't load the article's figures)
const Roll = ({ children }) => <span className="dt-roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>;
const Words = ({ text }) => text.split(' ').map((w, k) => (
  <React.Fragment key={k}>{k > 0 && ' '}<span className="dt-w"><span style={{ '--i': k }}>{w}</span></span></React.Fragment>
));
const SUB = 'https://elitethedev.substack.com/p/';

// newest first; `img` only where the post has its own cover (two use the Substack avatar, so they get a type card)
const ESSAYS = [
  { slug: 'what-does-it-even-mean-to-be-a-designer', title: 'What does it even mean to be a designer anymore?', dek: 'AI is not replacing designers. But it is gradually changing what it means to be one.', date: '17 Oct 2026', topic: 'Craft', img: true },
  { slug: 'pixel-the-universal-unit-for-digital', title: 'Pixel: the universal unit for digital craft', dek: 'The common language of designers and engineers.', date: '2 Oct 2025', topic: 'Foundations', img: true },
  { slug: 'the-designers-dilemma-more-users', title: 'The designer’s dilemma: more users or better users?', dek: 'How the 80/20 rule reshapes growth, retention and design priorities.', date: '23 Sep 2025', topic: 'Product', img: true },
  { slug: 'no-caption', title: 'No caption', dek: 'Reminiscing on 2016, the year I found Photoshop.', date: '22 Sep 2025', topic: 'Notes' },
  { slug: 'binary-shape-operators-for-designers', title: 'Binary shape operators for designers', dek: 'The secret geometry behind your favourite icons: shape operators and pathfinders.', date: '11 Sep 2025', topic: 'Foundations', img: true },
  { slug: 'what-everyday-object-teach-us-about', title: 'What everyday objects teach us about human behaviour', dek: 'Some of the best-designed things are the ones we use so often we hardly notice they exist.', date: '4 Sep 2025', topic: 'Behaviour' },
  { slug: 'the-death-of-struggle-if-ai-makes', title: 'The death of struggle: if AI makes everything easy, what’s the point?', dek: 'How effort shapes meaning in the age of automation.', date: '30 Jan 2025', topic: 'AI', img: true },
];
const [LEAD, ...REST] = ESSAYS;

// the handbooks that have words in them, plus Better Cursors (written in full); empty ones stay off the front page
const GUIDES = BOOKS.filter((b) => b.slug === 'typography' || b.slug === 'cursors' || !b.empty);
// the wordmark's order: yellow, pink, orange, green, blue (never blue first)
const INK = ['#FBA523', '#FF4D8C', '#FE5722', '#00AC3A', '#008FFF'];

const Cover = ({ e, eager }) => (
  <span className="hp-cover">
    {e.img
      ? <img src={`/essays/${e.slug}.jpg`} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
      : <span className="hp-cover-type" aria-hidden="true"><span>{e.topic}</span><img src="/brand/designtales.svg" alt="" /></span>}
  </span>
);

export default function Home() {
  useEffect(() => { document.title = 'Design Tales · A design publication by Paul Elite'; }, []);
  return (
    <main className="ar dt hp">
      <div className="ar-topbar dt-top">
        <a href="/" className="dt-brand" aria-label="Design Tales, home"><img src="/brand/designtales.svg" alt="" width="901" height="508" /></a>
        <nav className="dt-nav hp-nav">
          <a href="#essays" className="dt-menu"><Roll>Essays</Roll></a>
          <a href="#guides" className="dt-menu"><Roll>Guides</Roll></a>
          <a href="/cohort" className="dt-menu"><Roll>Cohort</Roll></a>
          <ThemeSwitch />
          <a href="/subscribe" className="dt-join"><Roll>Subscribe</Roll></a>
        </nav>
      </div>

      <div className="hp-wrap">
        <header className="hp-mast">
          <p className="hp-kicker">Design Tales</p>
          <h1 className="hp-title" aria-label="Stories about design, and about building software with it."><span aria-hidden="true"><Words text="Stories about design, and about building software with it." /></span></h1>
          <p className="hp-dek">A design publication by <a href="https://x.com/elitethedev">Paul Elite</a>. Essays, field guides and live classes for designers, developers and everyone who works on the interface.</p>
        </header>

        <section id="essays" className="hp-sec" aria-labelledby="essays-h">
          <div className="hp-sec-head"><h2 id="essays-h">Essays</h2><a href="https://elitethedev.substack.com/archive" className="hp-more">All essays on Substack</a></div>

          <a className="hp-lead" href={SUB + LEAD.slug}>
            <Cover e={LEAD} eager />
            <span className="hp-lead-text">
              <span className="hp-meta"><span className="hp-topic">{LEAD.topic}</span><span>{LEAD.date}</span></span>
              <span className="hp-lead-title">{LEAD.title}</span>
              <span className="hp-lead-dek">{LEAD.dek}</span>
              <span className="hp-read">Read the essay</span>
            </span>
          </a>

          <ul className="hp-grid">
            {REST.map((e) => (
              <li key={e.slug}>
                <a className="hp-card" href={SUB + e.slug}>
                  <Cover e={e} />
                  <span className="hp-meta"><span className="hp-topic">{e.topic}</span><span>{e.date}</span></span>
                  <span className="hp-card-title">{e.title}</span>
                  <span className="hp-card-dek">{e.dek}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="guides" className="hp-sec" aria-labelledby="guides-h">
          <div className="hp-sec-head"><h2 id="guides-h">Field guides</h2><p className="hp-sec-note">The opening chapter of each is free. <a href="/subscribe">Subscribe</a> to read every chapter, from $2.99 a month.</p></div>
          <ul className="hp-guides">
            {GUIDES.map((b, i) => (
              <li key={b.slug}>
                <a className="hp-guide" href={b.paths[0]} style={{ '--g': INK[i % INK.length] }}>
                  <span className="hp-glyph" aria-hidden="true">{b.glyph}</span>
                  <span className="hp-guide-name">{b.name}</span>
                  <span className="hp-guide-line">{b.line}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="cohort" className="hp-sec hp-cohort" aria-labelledby="cohort-h">
          <div className="hp-cohort-text">
            <p className="hp-kicker">The cohort · in session now</p>
            <h2 id="cohort-h">Design Tales 3.0: Building Better Software with AI</h2>
            <p>Six live sessions over two weeks, 9 to 20 December 2026: prompting, AI-first design systems, shipping, AI literacy, motion, and designing better with AI.</p>
            <div className="hp-cohort-cta">
              <a href="/cohort" className="dt-btn"><Roll>About the cohort</Roll></a>
              <a href="/free-class" className="dt-btn ghost"><Roll>Past student? Pick a free class</Roll></a>
            </div>
          </div>
          <img className="hp-cohort-art" src="/article/topic-2.webp?v=2" alt="" width="1600" height="1492" loading="lazy" decoding="async" />
        </section>

        <div id="newsletter" className="hp-nl"><NewsletterBlock source="home" /></div>
        <SiteFooter form={false} />
      </div>
    </main>
  );
}
