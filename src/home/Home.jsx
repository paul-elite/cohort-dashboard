import React, { useEffect, useState } from 'react';
import { problem } from '../validate.js';
import '../guide/guide.css';
import '../article/article.css';
import './home.css';
import ThemeSwitch from '../article/ThemeSwitch.jsx';
import { BOOKS } from '../guide/books.js';
import { TIMELINE } from '../timeline/timeline.js';
import { ESSAYS, essayUrl } from '../essays.js';
import { NewsletterBlock } from '../newsletter/Signup.jsx';

/* The front page (2026-12-20, the user: "lets build the homepage of designtales based on transitions.dev"). The
   layout follows that site: a centred two-line hero with an interactive box, a quiet strip under it, then sections
   whose heading is a bold word and a muted line, each with a row of cards that runs to the edge of the screen, every
   card a small stage over a title and a line. The content is Design Tales' own and all real: the user's Substack
   essays (covers in public/essays), the handbooks in guide/books.js, and the cohort in timeline/timeline.js. The hero
   box searches and filters both rows. Earlier publication layout: git history of this file (2026-12-14). */

const Roll = ({ children }) => <span className="dt-roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>;
// a word written with "|" in front starts a new line (2026-12-26, the user: "hero text should be two lines")
const Words = ({ text }) => text.split(' ').map((w, k) => (
  <React.Fragment key={k}>{k > 0 && ' '}{w[0] === '|' && <br className="hx-br" />}<span className="dt-w"><span style={{ '--i': k }}>{w.replace(/^\|/, '')}</span></span></React.Fragment>
));
// the front page shows Blend Modes only (2026-12-26, the user: "remove all the notes and leave just blend modes").
// The other handbooks keep their own addresses. Before: typography, cursors and every handbook with words in it.
const GUIDES = BOOKS.filter((b) => b.slug === 'blend-modes');
// the wordmark's order: yellow, pink, orange, green, blue (never blue first)
const INK = ['#FBA523', '#FF4D8C', '#FE5722', '#00AC3A', '#008FFF'];
const SESSIONS = (TIMELINE.sessions || []).filter((s) => s.date);

/* ---------- the guide cards' stages: one small live demo per handbook, replayed with Play ---------- */
function Demo({ slug, glyph, tint }) {
  switch (slug) {
    case 'typography':
      return <div className="dm dm-type" aria-hidden="true"><span>Aa</span><span>Aa</span><span>Aa</span></div>;
    case 'design-systems':
      return (
        <div className="dm dm-tokens" aria-hidden="true">
          <div className="dm-swatches">{INK.slice(0, 4).map((c) => <b key={c} style={{ background: c }} />)}</div>
          <span className="dm-btn">Button</span>
          <code>--radius: 12px</code>
        </div>
      );
    case 'designing-with-ai':
    case 'prompt-engineering':
      return (
        <div className="dm dm-prompt" aria-hidden="true">
          <div className="dm-field"><span className="dm-typed">A calmer checkout, three directions</span></div>
          <div className="dm-dirs"><b /><b /><b /></div>
        </div>
      );
    case 'figma-to-live':
      return (
        <div className="dm dm-ship" aria-hidden="true">
          <div className="dm-frame"><i /><i /><i /></div>
          <span className="dm-arrow">→</span>
          <div className="dm-browser"><s /><i /><i /><i /></div>
        </div>
      );
    case 'automations':
      return <div className="dm dm-flow" aria-hidden="true"><b>Brief</b><b>Agent</b><b>Review</b><span className="dm-dot" /></div>;
    case 'getting-paid':
      return (
        <div className="dm dm-invoice" aria-hidden="true">
          <i /><i /><div><span>Total</span><strong>₦450,000</strong></div><em>Paid</em>
        </div>
      );
    case 'cursors':
      return (
        <div className="dm dm-cursor" aria-hidden="true">
          <span className="dm-target">Save</span>
          <svg className="dm-arrowhead" viewBox="0 0 16 16"><path d="M2 1.5 13.5 8 8 9.2 5.4 14.5z" /></svg>
        </div>
      );
    case 'claude-code':
      return (
        <div className="dm dm-term" aria-hidden="true">
          <div><span>&gt;</span> <span className="dm-typed">add a dark mode toggle</span></div>
          <div className="dm-lines"><i /><i /><i /></div>
        </div>
      );
    default:
      return <div className="dm dm-glyph" aria-hidden="true" style={{ '--g': tint }}><span>{glyph}</span></div>;
  }
}

function GuideCard({ b, tint }) {
  const [run, setRun] = useState(0);
  return (
    <li className="hc hc-guide" style={{ '--g': tint }}>
      <div className="hc-stage">
        <div className="hc-demo" key={run}><Demo slug={b.slug} glyph={b.glyph} tint={tint} /></div>
        <button type="button" className="hc-play" onClick={() => setRun((n) => n + 1)} aria-label={`Play the ${b.name} demo`}>Play</button>
      </div>
      <a className="hc-foot" href={b.paths[0]}>
        <span className="hc-glyph" aria-hidden="true">{b.glyph}</span>
        <span className="hc-title">{b.name}</span>
        <span className="hc-line">{b.line}</span>
      </a>
    </li>
  );
}

function EssayCard({ e }) {
  return (
    <li className="hc hc-essay">
      <a className="hc-link" href={essayUrl(e)}>
        <span className="hc-stage hc-cover">
          {e.img
            ? <img src={`/essays/${e.slug}.jpg`} alt="" loading="lazy" decoding="async" />
            : <span className="hc-type" aria-hidden="true"><span>{e.topic}</span><img src="/brand/designtales.svg" alt="" /></span>}
        </span>
        <span className="hc-title">{e.title}</span>
        <span className="hc-meta"><span className="hc-topic">{e.topic}</span><span>{e.date}</span></span>
      </a>
    </li>
  );
}

/* Every content section opens the same way (2026-12-20, the user: "structure each content like this where the
   structures that change are all in a predefined control component"): a byline, a row of counts, then a heading
   whose first words are strong and the rest muted, with a link at its end. What changes per section lives ONLY in
   SECTION_INTRO below; SectionIntro draws it. Counts are worked out from the content itself, never typed. */
const SECTION_INTRO = {
  // essays: no intro at all (2026-12-26, the user removed its byline strip, then its heading and "All essays" link)
  guides: {
    byline: 'Written by Paul Elite, product designer',
    stats: () => [[GUIDES.length, GUIDES.length === 1 ? 'field guide' : 'field guides']], // not a chapter count: some guides' chapter lists are still plans
    strong: 'Field guides', rest: ['for building with AI,', 'the first chapter of each free.'],
    more: { label: 'Read every chapter', href: '/subscribe' },
  },
  cohort: {
    byline: 'Taught live by Paul Elite',
    stats: () => [[SESSIONS.length, 'live sessions'], [SESSIONS.filter((x) => x.type === 'Class').length, 'classes'], [SESSIONS.filter((x) => x.type !== 'Class').length, 'practicals']],
    strong: 'The cohort', rest: ['teaches it live: six sessions', 'over two weeks, on Google Meet.'],
    more: { label: 'About the cohort', href: '/cohort' },
  },
};
function SectionIntro({ id }) {
  const c = SECTION_INTRO[id];
  return (
    <div className="si">
      {c.byline && (
        <div className="si-strip">
          <p>{c.byline}</p>
          <ul>{c.stats().map(([n, label]) => <li key={label}><strong>{n}</strong> {label}</li>)}</ul>
        </div>
      )}
      <div className="hs-head">
        <h2 id={id + '-h'}><strong>{c.strong}</strong> {c.rest.map((line, k) => <React.Fragment key={k}>{k > 0 && <br />}{line}</React.Fragment>)}</h2>
        {c.more && <a className="hs-more" href={c.more.href}>{c.more.label}</a>}
      </div>
    </div>
  );
}

/* The hero's box is the newsletter sign-up itself (2026-12-20, the user: "the CTA should be subscribe to our newsletter",
   then "remake the input to fit that"). Same endpoint and spam trap as newsletter/Signup.jsx; source home_hero. */
function HeroSignup() {
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [state, setState] = useState({ s: 'idle' });
  const submit = async (ev) => {
    ev.preventDefault();
    const bad = problem(ev.currentTarget); if (bad) return setState({ s: 'error', msg: bad });
    setState({ s: 'busy' });
    try {
      const r = await fetch('/api/newsletter/subscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, source: 'home_hero', website }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.error) throw new Error(j.error?.message || 'Couldn’t subscribe just now. Try again in a minute.');
      setState({ s: 'done' });
    } catch (err) { setState({ s: 'error', msg: err.message }); }
  };
  if (state.s === 'done') return (
    <div className="hx-sub hx-done" role="status">
      <span className="hx-done-mark" aria-hidden="true">✓</span>
      <p>You’re subscribed. The next issue goes to <strong>{email.trim().toLowerCase()}</strong>.</p>
    </div>
  );
  return (
    <form className="hx-sub" onSubmit={submit} noValidate>
      <div className="nl-hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label></div>
      <div className="hx-sub-row">
        <label htmlFor="hx-email" className="hx-sr">Email address</label>
        <input id="hx-email" type="email" required autoComplete="email" placeholder="Your email address" value={email}
          onChange={(e) => { setEmail(e.target.value); if (state.s === 'error') setState({ s: 'idle' }); }}
          aria-invalid={state.s === 'error' || undefined} aria-describedby={state.s === 'error' ? 'hx-err' : undefined} />
        <button type="submit" className="hx-submit" disabled={state.s === 'busy'} aria-busy={state.s === 'busy' || undefined}><Roll>{state.s === 'busy' ? 'Subscribing…' : 'Subscribe'}</Roll></button>
      </div>
      {state.s === 'error' && <p id="hx-err" className="hx-err" role="alert">{state.msg}</p>}
    </form>
  );
}

export default function Home() {
  useEffect(() => { document.title = 'Design Tales · A design publication by Paul Elite'; }, []);
  // only Binary Shape Operators shows here (2026-12-26, the user: "remove the notes articles on the page reserving just
  // shape operators and blend modes"); the rest stay in essays.js for the dashboard's Letters
  const essays = ESSAYS.filter((e) => e.slug === 'binary-shape-operators-for-designers'), guides = GUIDES;

  return (
    <main className="ar dt hp hx">
      <div className="ar-topbar dt-top">
        <a href="/" className="dt-brand" aria-label="Design Tales, home"><img src="/brand/designtales.svg" alt="" width="901" height="508" /></a>
        <nav className="dt-nav hp-nav">
          <a href="#essays" className="dt-menu"><Roll>Essays</Roll></a>
          <a href="#guides" className="dt-menu"><Roll>Guides</Roll></a>
          <a href="#cohort" className="dt-menu"><Roll>Cohort</Roll></a>
          <a href="/glossary" className="dt-menu"><Roll>Glossary</Roll></a>
          <a href="/help" className="dt-menu"><Roll>Help</Roll></a>
          <ThemeSwitch />
          <a href="/dashboard" className="dt-join" onClick={() => {
            // the login page glides its logo from here to its centre (only when you come from this page)
            const r = document.querySelector('.dt-brand img')?.getBoundingClientRect();
            if (r) try { sessionStorage.setItem('dt-logo-from', JSON.stringify({ x: r.left, y: r.top, w: r.width, t: Date.now() })); } catch {}
          }}><Roll>Log in</Roll></a>
        </nav>
      </div>

      <header className="hx-hero">
        <h1 aria-label="Notes about design, and building software with it."><span aria-hidden="true"><Words text="Notes about design, |and building software with it." /></span></h1>
        <p className="hx-dek">A design publication by <a href="https://x.com/elitethedev">Paul Elite</a>: essays, field guides for building with AI, and live classes for designers.</p>
        <HeroSignup />
      </header>

      <section id="essays" className="hs" aria-label="Essays">
        {essays.length
          ? <ul className="hs-row">{essays.map((e) => <EssayCard key={e.slug} e={e} />)}</ul>
          : <p className="hs-empty">No essays match that yet.</p>}
      </section>

      <section id="guides" className="hs" aria-labelledby="guides-h">
        <SectionIntro id="guides" />
        {guides.length
          ? <ul className="hs-row">{guides.map((b) => <GuideCard key={b.slug} b={b} tint={INK[GUIDES.indexOf(b) % INK.length]} />)}</ul>
          : <p className="hs-empty">No guides match that yet.</p>}
      </section>

      <section id="cohort" className="hs" aria-labelledby="cohort-h">
        <SectionIntro id="cohort" />
        <div className="hk">
          <article className="hk-card">
            <div className="hk-stage">
              <ol className="hk-sessions">
                {SESSIONS.map((s) => (
                  <li key={s.date}>
                    <span className="hk-date">{new Date(s.date + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                    <span className="hk-name">{s.title}</span>
                    <span className={'hk-tag ' + (s.type === 'Class' ? 'class' : 'build')}>{s.type}</span>
                  </li>
                ))}
              </ol>
            </div>
            <h3>Design Tales 3.0, 9 to 20 December</h3>
            <p>Building Better Software with AI: four practicals and two classes.</p>
          </article>
          <article className="hk-card">
            <div className="hk-stage hk-player" aria-hidden="true">
              <div className="hk-screen"><span className="hk-playbtn">▶</span></div>
              <div className="hk-bar"><i /></div>
              <div className="hk-notes"><b /><b /><b /></div>
            </div>
            <h3>Every class is recorded</h3>
            <p>Students get the recordings, the class notes and the handbooks on their own dashboard.</p>
          </article>
          <article className="hk-card">
            <div className="hk-stage hk-passwrap" aria-hidden="true">
              <div className="hk-pass">
                <span className="hk-pass-k">Free class pass</span>
                <span className="hk-pass-t">One class, on us</span>
                <span className="hk-pass-b">Choose your class</span>
              </div>
            </div>
            <h3>In an earlier cohort?</h3>
            <p>Past students can pick one class of the current cohort and attend it free. <a href="/free-class">Pick a free class</a></p>
          </article>
        </div>
      </section>

      <div className="hx-tail">
        <div id="newsletter" className="hp-nl"><NewsletterBlock source="home" /></div>
      </div>
    </main>
  );
}
