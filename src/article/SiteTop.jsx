import React from 'react';
import './sitetop.css';
import ThemeSwitch from './ThemeSwitch.jsx';

/* The front page's header for the other public pages: the wordmark home, the light/dark switch (2026-12-06), and Join
   the cohort (Selar), under the progressive blur (sitetop.css). */
const JOIN = 'https://selar.com/7x516z4bo7';

export default function SiteTop() {
  return (
    <div className="ar-topbar dt-top">
      <a href="/" className="dt-brand" aria-label="Design Tales, home"><img src="/brand/designtales.svg" alt="" width="901" height="508" /></a>
      <nav className="dt-nav">
        <ThemeSwitch />
        <a href={JOIN} className="dt-join"><span className="dt-roll"><span>Join the cohort</span><span aria-hidden="true">Join the cohort</span></span></a>
      </nav>
    </div>
  );
}
