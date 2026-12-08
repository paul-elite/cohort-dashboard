import React, { useEffect } from 'react';
import '../guide/guide.css';
import '../article/article.css';
import '../join/join.css';
import SiteTop from '../article/SiteTop.jsx';
import { Roll, Words } from '../article/Article.jsx';

/* Frames × Design Tales (the user, 2026-12-07: "frames @goframes app … is collaborating with us to give all our users
   one month free … make a very short page on important details"). Everything about Frames here is from its own
   pages (goframes.app, /pricing, /legal, read 2026-12-07). How the free month is claimed isn't public yet: fill in
   CLAIM when Frames confirms it; until then the page says the steps are on their way. */
// (the user, 2026-12-08: "let the way to claim it to be to register for the course first and then accessing frames
// directly from the dashboard") Frames gives Pro to the emails we hand them, so the dashboard tile opens Frames itself.
const CLAIM = [
  'Register for Design Tales, if you haven’t yet.',
  'Open your dashboard and go to External tools.',
  'Open Frames from there and sign in with Google, using the email you registered with. Pro is on for your month, no code to enter.',
];

export default function Frames() {
  useEffect(() => { document.title = 'Frames × Design Tales · a month of Pro, free'; }, []);
  const title = 'A month of Frames Pro, on us';
  return (
    <main className="ar dt">
      <SiteTop />
      <div className="ar-wrap">
        <article className="ar-article dt-article tp-article jn fr">
          {/* the header image is the share image (the user, 2026-12-07) */}
          <img className="fr-hero" src="/og-frames.png" alt="Frames and Design Tales" width="1200" height="630" />
          <h1 className="ar-title" aria-label={title}><span aria-hidden="true"><Words text={title} /></span></h1>
          <p>Frames is teaming up with Design Tales: everyone who registers for Design Tales gets one month of Frames Pro, free.</p>

          <h2>What Frames is</h2>
          <p>A mockup editor that runs in your browser. Drop in a screenshot or a screen recording and get it back inside an iPhone, as an image, a video, or an animated MP4 or GIF. Your files are processed in your browser, never uploaded.</p>
          <ul>
            <li>Auto zoom</li>
            <li>Manual zoom, with blocks you can move, resize and delete</li>
            <li>Scrolling screenshots: a long screenshot scrolls inside the phone and downloads as a video</li>
          </ul>

          <h2>What the free month unlocks</h2>
          <ul>
            <li>Full resolution exports, up to 4K</li>
            <li>Text on your exports</li>
            <li>Both screens of an iPhone Duo mockup in one video</li>
            <li>Unlimited transparent downloads, and transparent WEBM video</li>
            <li>WEBP, WEBM and GIF export</li>
          </ul>
          <p>Free anyway, with or without Pro: the editor, every device frame and aspect ratio, PNG, JPG and MP4 export, and no watermark.</p>

          <h2>How to claim it</h2>
          {CLAIM ? <ol>{CLAIM.map((s) => <li key={s}>{s}</li>)}</ol>
            : <p>The steps are on their way and will be right here. You’ll need a free Frames account, which you make by signing in with Google.</p>}

          <h2>After the month</h2>
          <p>Keeping Pro after that is $2.49 a month, $5.99 every three months, or $19.49 a year. You can cancel any time under Subscriptions, and your plan runs to the end of what you paid for. Mind you, Frames doesn’t refund payments once they’re made.</p>

          <h2>Questions</h2>
          <p>About your Frames account or billing: <a href="mailto:hello@goframes.app">hello@goframes.app</a>. About Design Tales: ask in the cohort.</p>

          <p><a href="/join" className="dt-btn"><Roll>Register for Design Tales</Roll></a></p>
          <p>Already registered? <a href="/dashboard">Open Frames from your dashboard</a>.</p>
        </article>
      </div>
    </main>
  );
}
