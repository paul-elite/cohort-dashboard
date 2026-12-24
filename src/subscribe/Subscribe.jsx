import React, { useEffect, useState } from 'react';
import '../guide/guide.css';
import '../article/article.css';
import './subscribe.css';
import SiteTop from '../article/SiteTop.jsx';
import { SiteFooter } from '../newsletter/Signup.jsx';
import Paywall, { FREE, PAID } from './Paywall.jsx';

/* /subscribe (2026-12-14): the publication's free and paid tiers side by side, and the plans. After checkout Bachs
   sends the reader back here with ?done=1; access itself comes from the webhook, which also emails a sign-in link. */
export default function Subscribe() {
  const done = new URLSearchParams(location.search).has('done');
  const [reader, setReader] = useState(null);
  useEffect(() => { document.title = 'Subscribe · Design Tales'; }, []);
  useEffect(() => { fetch('/api/reader', { credentials: 'same-origin' }).then((r) => r.json()).then((j) => setReader(j.data)).catch(() => {}); }, []);
  const billing = async () => {
    const r = await fetch('/api/reader/billing', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: '{}' });
    const j = await r.json().catch(() => ({}));
    if (j.data?.url) location.assign(j.data.url);
  };
  return (
    <main className="ar">
      <SiteTop />
      <div className="ar-wrap">
        <article className="ar-article">
          <h1 className="ar-title">Subscribe to Design Tales</h1>
          <span className="ar-date">Field guides on design, and on building software with it · by Paul Elite</span>
          {done ? (
            <>
              <p><mark>Thank you. Your payment went through.</mark></p>
              <p>A sign-in link is on its way to the email you paid with. Open it on this device and every chapter is yours. It can take a minute to arrive; check spam if it doesn’t.</p>
              <p><a href="/">Back to Design Tales</a></p>
            </>
          ) : reader?.full && reader.via === 'subscription' ? (
            <>
              <p><mark>You’re subscribed.</mark></p>
              <p>Signed in as {reader.email}, on the {reader.plan} plan{reader.cancelling ? ', ending at the close of this period' : ''}. Every chapter of every guide is open to you.</p>
              <p><button type="button" className="pw-link" onClick={billing}>Manage billing</button> (change card, see invoices or cancel)</p>
            </>
          ) : reader?.full ? (
            <p>You’re signed in as {reader.email} through the cohort, so every guide is already open to you.</p>
          ) : (
            <>
              <p><mark>Read the opening chapter of every guide for free. Subscribe to read them all.</mark></p>
              <div className="sb-cols">
                <div className="sb-col"><h3>Free</h3><p>No account needed</p><ul>{FREE.map((x) => <li key={x}>{x}</li>)}</ul></div>
                <div className="sb-col"><h3>Subscriber</h3><p>$3.99 a month or $29.99 a year</p><ul>{PAID.map((x) => <li key={x}>{x}</li>)}</ul></div>
              </div>
              <Paywall title="Choose a plan" lead="No free trial: you’re charged when you subscribe, then on each renewal. Cancel any time and keep reading until the period ends." lapsed={reader?.lapsed} next="/" />
            </>
          )}
          <SiteFooter source="subscribe" />
        </article>
      </div>
    </main>
  );
}
