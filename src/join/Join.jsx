import React, { useEffect, useState } from 'react';
import '../guide/guide.css';
import '../article/article.css';
import './join.css';
import SiteTop from '../article/SiteTop.jsx';
import { Roll, Words } from '../article/Article.jsx';

/* What a buyer sees when Bachs sends them back (the user, 2026-12-07: "scrap the middle page, let the join cohort go
   straight to the bachs portal"). Every Join button links to /join, which the Worker answers with a redirect to a
   Bachs checkout (worker/index.js join). Only two things load this page: /join?paid=<ref>, the return from a
   payment, which is confirmed here; and /join?pay=failed, when the checkout couldn't be opened. */
export default function Join() {
  const q = new URLSearchParams(location.search), ref = q.get('paid');
  const [state, setState] = useState(ref ? 'checking' : 'failed');   // checking · paid · pending · failed
  const [email, setEmail] = useState('');
  useEffect(() => {
    document.title = 'Join Design Tales 3.0';
    if (!ref) return;
    fetch(`/api/pay/confirm?ref=${encodeURIComponent(ref)}`).then((r) => r.json())
      .then((j) => { setEmail(j.data?.email || ''); setState(j.data?.status === 'paid' ? 'paid' : 'pending'); })
      .catch(() => setState('pending'));
  }, [ref]);
  const title = state === 'paid' ? 'You’re in' : state === 'failed' ? 'Payment isn’t open right now' : state === 'pending' ? 'Almost there' : 'Confirming your payment…';
  return (
    <main className="ar dt">
      <SiteTop />
      <div className="ar-wrap">
        <article className="ar-article dt-article tp-article jn">
          <h1 className="ar-title" aria-label={title}><span aria-hidden="true"><Words text={title} /></span></h1>
          {state === 'paid' && (<>
            <p>Your payment is confirmed and your place in the cohort is saved{email ? <> for <strong>{email}</strong></> : null}. Sign in to the dashboard with that same email to find the sessions, recordings and handbooks.</p>
            <p><a href="/dashboard" className="dt-btn"><Roll>Open the dashboard</Roll></a></p>
          </>)}
          {state === 'pending' && (<>
            <p>We’re still waiting for the payment to be confirmed. Bank transfers can take a few minutes. The dashboard opens for the email you paid with as soon as the payment lands.</p>
            <p><a href="/dashboard" className="dt-btn"><Roll>Go to the dashboard</Roll></a></p>
          </>)}
          {state === 'failed' && (<>
            <p>The payment page couldn’t be opened just now, and nothing was charged. Please try again in a moment.</p>
            <p><a href="/join" className="dt-btn"><Roll>Try again</Roll></a></p>
          </>)}
        </article>
      </div>
    </main>
  );
}
