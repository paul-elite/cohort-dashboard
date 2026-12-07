import { useEffect, useState } from 'react';

/* The cohort's price for the person looking at the page (the user, 2026-12-07: "remove the or $80, just charge
   people from outside Nigeria $80"). The Worker reads the visitor's country and answers with one price: naira in
   Nigeria, dollars everywhere else (worker/index.js payInfo). Until it answers, and if it can't, the naira price. */
export const money = (a, c) => { try { return new Intl.NumberFormat(c === 'NGN' ? 'en-NG' : 'en-US', { style: 'currency', currency: c, maximumFractionDigits: 0 }).format(Number(a)); } catch { return `${c} ${a}`; } };
let cached = null;
export function usePrice() {
  const [price, setPrice] = useState(cached || '₦100,000');
  useEffect(() => {
    if (cached) return;
    fetch('/api/pay/info').then((r) => r.json()).then((j) => { if (j.data?.ready) { cached = money(j.data.amount, j.data.currency); setPrice(cached); } }).catch(() => {});
  }, []);
  return price;
}
