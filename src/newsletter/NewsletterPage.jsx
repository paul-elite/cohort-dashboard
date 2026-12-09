import React, { useEffect } from 'react';
import '../guide/guide.css';
import '../article/article.css';
import './newsletter.css';
import ThemeSwitch from '../article/ThemeSwitch.jsx';
import { SignupForm, BLURB } from './Signup.jsx';

// the article's rolling button label (same markup as Article.jsx's Roll, kept here so this page doesn't load the article)
const Roll = ({ children }) => <span className="dt-roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>;

/* /newsletter (2026-12-09): a page to link to from anywhere, in the article's template. */
export default function NewsletterPage() {
  useEffect(() => { document.title = 'The Design Tales newsletter · Paul Elite'; }, []);
  return (
    <main className="ar dt">
      <div className="ar-topbar dt-top">
        <a href="/" className="dt-brand" aria-label="Design Tales"><img src="/brand/designtales.svg" alt="" width="901" height="508" /></a>
        <nav className="dt-nav">
          <ThemeSwitch />
          <a href="/join" className="dt-join"><Roll>Join the cohort</Roll></a>
        </nav>
      </div>
      <div className="ar-wrap">
        <article className="ar-article dt-article">
          <h1 className="ar-title">The Design Tales newsletter</h1>
          <p>{BLURB}</p>
          <div className="nl-block nl-page">
            <SignupForm source="newsletter_page" />
          </div>
          <p className="nl-small">By Paul Elite. Every issue has an unsubscribe link at the bottom, and replies come straight to me.</p>
          <p className="ar-end"><a href="/">Design Tales 3.0</a></p>
        </article>
      </div>
    </main>
  );
}
