/* The site's data client (2026-11-27). The content moved from Supabase to Cloudflare D1, behind this site's
   own Worker (worker/index.js). This keeps the small part of the Supabase client the site used, so the pages
   call it as before:

     supabase.from(table).select(cols).eq(col, v).order(col, { ascending }).single() / .maybeSingle()
     supabase.from(table).insert(row) / .update(values).eq(…) / .delete().eq(…), each optionally .select().single()
     supabase.auth.signInWithOtp · getSession · onAuthStateChange · signOut

   Every call resolves to { data, error }, as Supabase's did; the Worker decides what each caller may do. */

async function call(path, body) {
  try {
    const res = await fetch(path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? undefined : { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'same-origin',
    });
    const out = await res.json().catch(() => null);
    if (!out) return { data: null, error: { message: `The server answered ${res.status}.`, code: String(res.status) } };
    return out;
  } catch (e) {
    return { data: null, error: { message: 'Couldn’t reach the server. Check your connection.', code: 'network' } };
  }
}

class Query {
  constructor(table) {
    this.q = { table, op: 'select', columns: '*', filters: [], order: [] };
  }
  select(columns = '*') {
    // after an insert or update, .select() asks for the written row back
    if (this.q.op === 'select') this.q.columns = columns;
    else this.q.returning = true;
    return this;
  }
  insert(values) { this.q.op = 'insert'; this.q.values = values; return this; }
  update(values) { this.q.op = 'update'; this.q.values = values; return this; }
  delete() { this.q.op = 'delete'; return this; }
  eq(col, val) { this.q.filters.push([col, 'eq', val]); return this; }
  order(col, { ascending = true } = {}) { this.q.order.push([col, ascending]); return this; }
  single() { this.q.single = 'one'; return this; }
  maybeSingle() { this.q.single = 'maybe'; return this; }
  then(resolve, reject) { return call('/api/db', this.q).then(resolve, reject); }
}

const listeners = new Set();
const announce = (session) => listeners.forEach((fn) => fn(session ? 'SIGNED_IN' : 'SIGNED_OUT', session));

export const supabase = {
  from: (table) => new Query(table),
  auth: {
    // the link goes only to emails on the admins list; it signs this browser in and opens /admin
    signInWithOtp: async ({ email }) => call('/api/auth/link', { email }),
    getSession: async () => {
      const r = await call('/api/auth/session');
      return { data: { session: r.data ? r.data.session : null }, error: r.error };
    },
    onAuthStateChange: (fn) => {
      listeners.add(fn);
      return { data: { subscription: { unsubscribe: () => listeners.delete(fn) } } };
    },
    signOut: async () => {
      const r = await call('/api/auth/logout', {});
      announce(null);
      return r;
    },
  },
};
