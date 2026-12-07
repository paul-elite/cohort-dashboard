import React, { useEffect, useState } from 'react';
import '../guide/guide.css';
import '../article/article.css';
import './join.css';
import SiteTop from '../article/SiteTop.jsx';
import { Roll, Words } from '../article/Article.jsx';
import { supabase } from '../supabase.js';

/* Joining the cohort (the user, 2026-12-07: Bachs transfers are back, "replace Selar"). Every Join button comes
   here. One field, the email; the place is saved against it, then the page goes to Bachs' checkout for the cohort
   product (worker/index.js /api/pay). Bachs sends the buyer back here, where the payment is confirmed; a paid email
   opens the dashboard by itself, with no one adding it by hand. */
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const money = (a, c) => { try { return new Intl.NumberFormat(c === 'NGN' ? 'en-NG' : 'en-US', { style: 'currency', currency: c, maximumFractionDigits: 0 }).format(Number(a)); } catch { return `${c} ${a}`; } };

export default function Join() {
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');           // the hidden field only bots fill in
  const [price, setPrice] = useState(null);
  const [cohort, setCohort] = useState(null);
  const [state, setState] = useState('idle');           // idle · sending · paid · pending · cancelled
  const [error, setError] = useState('');
  useEffect(() => { document.title = 'Join Design Tales 3.0 · Paul Elite'; }, []);
  useEffect(() => {
    fetch('/api/pay/info').then((r) => r.json()).then((j) => { if (j.data?.ready) setPrice(j.data); }).catch(() => {});
    supabase.from('settings').select('cohort_number, registration_open').eq('id', 1).maybeSingle().then(({ data }) => { if (data) setCohort(data); });
    const q = new URLSearchParams(location.search), ref = q.get('paid');
    if (q.get('pay') === 'cancelled') setState('cancelled');
    if (ref) {
      setState('sending');
      fetch('/api/pay/confirm?ref=' + encodeURIComponent(ref)).then((r) => r.json())
        .then((j) => { if (j.data) { setEmail(j.data.email || ''); setState(j.data.status === 'paid' ? 'paid' : 'pending'); } else setState('pending'); })
        .catch(() => setState('pending'));
    }
    if (ref || q.get('pay')) history.replaceState(null, '', location.pathname);
  }, []);

  const submit = async (ev) => {
    ev.preventDefault();
    if (company) return;
    const e = email.trim().toLowerCase();
    if (!EMAIL.test(e)) { setError('Enter an email address we can reach you on.'); document.getElementById('jn-email')?.focus(); return; }
    setState('sending'); setError('');
    const { error: regError } = await supabase.from('cohort_registrations').insert({ cohort_number: cohort?.cohort_number ?? null, full_name: '', email: e, whatsapp: '' });
    // an email that is already registered may simply not have paid yet: it goes on to pay like a new one
    if (regError && regError.code !== '23505') {
      setState('idle');
      setError(regError.code === 'P0001' ? 'Registration has closed for this cohort.' : 'We couldn’t save your place just now. Check your connection and try again.');
      return;
    }
    const res = await fetch('/api/pay', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: e }) }).then((r) => r.json()).catch(() => null);
    if (res?.data?.url) { location.href = res.data.url; return; }
    if (res?.error?.code === 'paid') { setState('paid'); return; }
    setState('idle');
    setError(res?.error?.message || 'The payment page couldn’t be opened. Try again in a minute.');
  };

  const closed = cohort && cohort.registration_open === false;
  const title = state === 'paid' ? 'You’re in' : state === 'pending' ? 'Almost there' : 'Join Design Tales 3.0';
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
            <p>We’re still waiting for the payment to be confirmed. Bank transfers can take a few minutes. Your place is kept{email ? <> for <strong>{email}</strong></> : null}, and the dashboard opens for that email as soon as the payment lands.</p>
            <p><a href="/dashboard" className="dt-btn"><Roll>Go to the dashboard</Roll></a></p>
          </>)}
          {(state === 'idle' || state === 'sending' || state === 'cancelled') && (<>
            <p>Six live sessions over two weeks, from Wednesday 9 to Sunday 20 December 2026. Enter the email you want your place under, then pay on the next page. That email is also how you sign in to the cohort dashboard.</p>
            {price && <p className="jn-price"><strong>{money(price.amount, price.currency)}</strong>{price.other.map((o) => <span key={o.currency}> · or {money(o.amount, o.currency)}</span>)}</p>}
            {state === 'cancelled' && <p className="jn-note" role="status">The payment was cancelled, so nothing was charged. You can start again below.</p>}
            {closed ? <p className="jn-note" role="status">Registration is closed for this cohort.</p> : (
              <form className="jn-form" onSubmit={submit} noValidate>
                <label htmlFor="jn-email">Email address</label>
                <div className="jn-row">
                  <input id="jn-email" type="email" inputMode="email" autoComplete="email" required placeholder="you@example.com" value={email} onChange={(e) => { setEmail(e.target.value); if (error) setError(''); }} aria-invalid={error ? 'true' : undefined} aria-describedby={error ? 'jn-err' : undefined} />
                  <button type="submit" className="dt-btn" disabled={state === 'sending'}><Roll>{state === 'sending' ? 'Opening…' : 'Continue to payment'}</Roll></button>
                </div>
                <input type="text" name="company" tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} className="jn-hp" aria-hidden="true" />
                {error && <p id="jn-err" className="jn-err" role="alert">{error}</p>}
                <p className="jn-small">Payment is handled by Bachs: card, bank transfer and more. Would your company pay? <a href="/letter">Get a letter for your boss</a>.</p>
              </form>
            )}
          </>)}
        </article>
      </div>
    </main>
  );
}
