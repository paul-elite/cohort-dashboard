// the Help pages' calls to the Worker (worker/account.js): JSON in, JSON out, a thrown Error carries the Worker's words
export async function call(path, body) {
  const r = await fetch(path, body
    ? { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }
    : { credentials: 'same-origin' });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) { const e = new Error(j.error?.message || 'Something went wrong. Try again in a minute.'); e.code = j.error?.code; throw e; }
  return j.data;
}
