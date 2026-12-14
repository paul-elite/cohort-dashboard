import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './workspace.css';
import { hydrate } from './data.js';
import { startManners } from './manners.js';
import { fetchContent, readCache, writeCache } from './content.js';
import { bookAt } from './guide/books.js';

startManners();
const root = createRoot(document.getElementById('root'));
const path = location.pathname.replace(/\/+$/, '');

function Notice({ title, body, action }) {
  return (
    <div className="boot">
      <div className="boot-card">
        <p className="boot-title">{title}</p>
        {body && <p className="boot-body">{body}</p>}
        {action}
      </div>
    </div>
  );
}

// The cohort registration form (2026-11-27): its own small page, no dashboard content needed
// The front page is the cohort's public page (laid out after aiforui.dev); /register is the same page.
// The cohort space (the dashboard) is at /dashboard; its old addresses (/calendar, /sessions/…) move there.
// The typography handbook (2026-11-28) is a public page of its own, in the front page's layout.
// Six handbooks since 2026-11-30, each at its own address (src/guide/books.js).
const book = bookAt(path);
const guide = !!book;
// A letter for your boss (2026-11-30): a public page in the handbooks' template.
const letter = path === '/letter';
// the employer's copy of a letter, made for one person's name (2026-12-04)
const letterFor = path.startsWith('/letter/for/');
// The cohort timeline (2026-12-03): sessions in order and every handbook chapter, from src/timeline/timeline.js.
const timeline = path === '/timeline';
// Joining and paying (2026-12-07): one field, then Bachs' checkout
const join = path === '/join';
// Frames × Design Tales (2026-12-07): a short page on the free month of Frames Pro
const frames = path === '/frames';
const newsletter = path === '/newsletter';
const freeClass = path === '/free-class';
// the cohort's article moved off the front page to /cohort (2026-12-14): the front page is now the publication (src/home)
const cohort = path === '/cohort';
// the publication's plans (2026-12-14)
const subscribe = path === '/subscribe';
// the old cohort page at /register is retired (the user, 2026-12-04: "forget about that other site totally"):
// anyone who still has the link lands on the homepage
// reloading lands you where you were (the user, 2026-12-04): the public pages build after load, too late for the
// browser's own scroll restore, so the spot is kept per page in sessionStorage and put back once the page is tall
// enough to reach it (or after a couple of seconds at most). A link to an #anchor still wins.
function keepScroll() {
  const key = 'scroll:' + location.pathname;
  try { history.scrollRestoration = 'manual'; } catch { /* old browsers */ }
  let t = 0;
  addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { try { sessionStorage.setItem(key, String(Math.round(scrollY))); } catch { /* storage off */ } }, 120); }, { passive: true });
  addEventListener('pagehide', () => { try { sessionStorage.setItem(key, String(Math.round(scrollY))); } catch { /* storage off */ } });
  let want = 0;
  try { want = +sessionStorage.getItem(key) || 0; } catch { /* storage off */ }
  if (!want || location.hash) return;
  const until = performance.now() + 2500;
  const tryIt = () => {
    if (document.documentElement.scrollHeight - innerHeight >= want - 2) { scrollTo({ top: want, behavior: 'instant' }); return; }
    if (performance.now() < until) requestAnimationFrame(tryIt); else scrollTo({ top: want, behavior: 'instant' });
  };
  requestAnimationFrame(tryIt);
}

if (path === '/register') location.replace('/' + location.search);
else if (path === '' || cohort || subscribe || guide || letter || letterFor || timeline || join || frames || newsletter || freeClass) {
  keepScroll();
  // a long page that scrolls, unlike the dashboard's window (workspace.css locks html and body to the screen)
  document.documentElement.classList.add('lp-doc');
  // light or dark (2026-11-28): the visitor's own choice if they made one, else light. The style
  // sheet's dark rules hang on data-tone="neutral", a name left from when the page darkened as it scrolled.
  {
    let saved = null;
    try { saved = localStorage.getItem('cohort-theme'); } catch { /* storage unavailable */ }
    // light unless the visitor has chosen dark with the switch (2026-12-04: "light mode should be the default not system")
    const dark = saved === 'dark';
    document.documentElement.dataset.tone = dark ? 'neutral' : 'tint';
  }
  if (freeClass) import('./freeclass/FreeClass.jsx').then(({ default: FreeClass }) => root.render(<React.StrictMode><FreeClass /></React.StrictMode>));
  else if (newsletter) import('./newsletter/NewsletterPage.jsx').then(({ default: NewsletterPage }) => root.render(<React.StrictMode><NewsletterPage /></React.StrictMode>));
  else if (frames) import('./frames/Frames.jsx').then(({ default: Frames }) => root.render(<React.StrictMode><Frames /></React.StrictMode>));
  else if (join) import('./join/Join.jsx').then(({ default: Join }) => root.render(<React.StrictMode><Join /></React.StrictMode>));
  else if (timeline) import('./timeline/Timeline.jsx').then(({ default: Timeline }) => root.render(<React.StrictMode><Timeline /></React.StrictMode>));
  else if (letterFor) import('./letter/LetterRead.jsx').then(({ default: LetterRead }) => root.render(<React.StrictMode><LetterRead /></React.StrictMode>));
  else if (letter) import('./letter/Letter.jsx').then(({ default: Letter }) => root.render(<React.StrictMode><Letter /></React.StrictMode>));
  // Directing Type is emptied to its title (2026-12-04); AI Literacy is back as a full handbook since Day 1 (2026-12-09)
  else if (guide && book.empty) import('./guide/TypePage.jsx').then(({ default: TypePage }) => root.render(<React.StrictMode><TypePage slug={book.slug} /></React.StrictMode>));
  else if (guide) Promise.all([import('./guide/Guide.jsx'), book.load()]).then(([{ default: Guide }, data]) => root.render(<React.StrictMode><Guide book={data} slug={book.slug} /></React.StrictMode>));
  // the front page is the Design Tales article since 2026-12-03 (the user); the cohort's own page stays at /register
  else if (path === '') import('./home/Home.jsx').then(({ default: Home }) => root.render(<React.StrictMode><Home /></React.StrictMode>));
  else if (subscribe) import('./subscribe/Subscribe.jsx').then(({ default: Subscribe }) => root.render(<React.StrictMode><Subscribe /></React.StrictMode>));
  else if (cohort) import('./article/Article.jsx').then(({ default: Article }) => root.render(<React.StrictMode><Article /></React.StrictMode>));
  else import('./register/Register.jsx').then(({ default: Register }) => root.render(<React.StrictMode><Register /></React.StrictMode>));
} else if (path === '/admin' || path.startsWith('/admin/')) {
  import('./admin/Admin.jsx').then(({ default: Admin }) => root.render(<React.StrictMode><Admin /></React.StrictMode>));
} else if (path === '/dashboard' || path.startsWith('/dashboard/')) {
  boot();
} else {
  location.replace('/dashboard' + location.pathname + location.search + location.hash);
}

/* Paint straight away from the last copy this browser saw, then refresh from Supabase.
   A first visit waits for the network; if that fails it says so instead of showing stale content. */
async function boot() {
  // the dashboard is locked (the user, 2026-12-04: "dashboard should be locked", "it should actually lead to the
  // login for the dashboard"): anyone not signed in as a paid student or an admin gets the sign-in page
  let me = null;
  try { me = (await (await fetch('/api/me', { credentials: 'same-origin' })).json()).data; } catch { /* offline: the sign-in page */ }
  // class notes stay open to anyone with the link (the user, 2026-12-09: "should open in the dashboard without loggin in")
  const openPage = /^\/dashboard\/notes\/[a-z0-9-]+\/?$/.test(location.pathname);
  if (!me && !openPage) {
    const { default: StudentGate } = await import('./StudentGate.jsx');
    root.render(<React.StrictMode><StudentGate /></React.StrictMode>);
    return;
  }
  const { default: App } = await import('./App.jsx');
  const render = (v) => root.render(<React.StrictMode><App key={v} me={me} /></React.StrictMode>);
  const cached = readCache();
  if (cached) { hydrate(cached); render('cache'); }
  else root.render(<Notice title="Loading the cohort…" />);
  try {
    const fresh = await fetchContent();
    writeCache(fresh);
    if (!cached || JSON.stringify(cached) !== JSON.stringify(fresh)) { hydrate(fresh); render('live'); }
  } catch (e) {
    console.error('Could not load content', e);
    if (!cached) {
      root.render(<Notice title="Couldn’t load the cohort" body="Check your connection and try again."
        action={<button type="button" className="ws-btn primary" onClick={boot}>Try again</button>} />);
    }
  }
}
