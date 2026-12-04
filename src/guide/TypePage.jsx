import React, { useEffect } from 'react';
import Logo from '../Logo.jsx';
import { Roll, Words } from '../article/Article.jsx';
import './guide.css';
import '../article/article.css';

/* A handbook emptied to its title (the user, 2026-12-04: "take out everything in the direction type page", then
   "do the same for the other one, the ai one"). Only the title is left, set like the homepage's: the display title
   rising in word by word, then the byline with Paul's photo and name, and a date. The handbooks' old words stay in
   guide/typography.js and guide/ai-literacy.js and the git history, unused. */
export const EMPTIED = {
  typography: { title: 'Directing Type', date: '15 October 2026' },
  'ai-literacy': { title: 'AI Literacy', date: '15 October 2026' },
};

export default function TypePage({ slug = 'typography' }) {
  const { title, date } = EMPTIED[slug];
  useEffect(() => { document.title = `${title} · Design Tales`; }, [title]);
  return (
    <main className="ar dt">
      <div className="ar-topbar">
        <a href="/" className="ar-back ar-logo" aria-label="Design Tales, home"><Logo height={36} /></a>
      </div>
      <div className="ar-wrap">
        <article className="ar-article dt-article tp-article">
          <h1 className="ar-title" aria-label={title}><span aria-hidden="true"><Words text={title} /></span></h1>
          <span className="ar-date dt-by"><a href="https://x.com/elitethedev" className="dt-author" aria-label="Paul Elite on X, @elitethedev">
            <span className="dt-face" aria-hidden="true">
              <img src="/brand/paul.jpg" alt="" width="24" height="24" />
              <span className="dt-x"><svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2Z" /></svg></span>
            </span>
            <Roll alt="@elitethedev">Paul Elite</Roll>
          </a><span className="dt-date">{date}</span></span>
        </article>
      </div>
    </main>
  );
}
