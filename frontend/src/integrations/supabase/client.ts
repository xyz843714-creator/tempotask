// Local API client — drop-in Supabase replacement

const BASE_URL = "http://localhost:3001/api";

async function fetchApi(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem("tt_token");
  const res = await fetch(BASE_URL + endpoint, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await res.json();
  if (!res.ok) return { data: null, error: { message: data.error || "Request failed" } };
  return { data, error: null };
}

// ── Query Builder ──────────────────────────────────────────────────────────────
class QueryBuilder {
  private _table: string;
  private _filters: Record<string, unknown> = {};
  private _single = false;
  private _body: unknown = null;
  private _method = "GET";

  constructor(table: string) { this._table = table; }

  select(_cols = "*") { return this; }
  eq(col: string, val: unknown) { this._filters[col] = val; return this; }
  single() { this._single = true; return this; }

  insert(body: unknown) {
    this._method = "POST";
    this._body = Array.isArray(body) ? body[0] : body;
    return { select: () => this, then: this.then.bind(this) };
  }

  update(body: unknown) { this._method = "PUT"; this._body = body; return this; }
  delete() { this._method = "DELETE"; return this; }

  then(resolve: (val: { data: unknown; error: unknown }) => void, reject?: (e: unknown) => void) {
    this._execute().then(resolve).catch(reject);
    return this;
  }

  async _execute(): Promise<{ data: unknown; error: unknown }> {
    let endpoint = `/${this._table}`;
    const id = this._filters["id"];
    if (id) endpoint += `/${id}`;

    const options: RequestInit = { method: this._method };
    if (this._body) options.body = JSON.stringify(this._body);

    const result = await fetchApi(endpoint, options);
    if (result.error) return result;

    let data = result.data;
    if (Array.isArray(data)) {
      Object.entries(this._filters).forEach(([col, val]) => {
        if (col !== "id") data = (data as Record<string, unknown>[]).filter(r => r[col] === val);
      });
      if (this._single) data = (data as unknown[])[0] ?? null;
    }
    return { data, error: null };
  }
}

// ── Auth ───────────────────────────────────────────────────────────────────────
const auth = {
  async signInWithPassword({ email, password }: { email: string; password: string }) {
    const r = await fetchApi("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (r.error) return { data: { user: null, session: null }, error: r.error };
    const d = r.data as { token: string; user: Record<string, unknown> };
    localStorage.setItem("tt_token", d.token);
    return { data: { user: d.user, session: { access_token: d.token } }, error: null };
  },

  async signUp({ email, password, options }: { email: string; password: string; options?: { data?: Record<string, unknown> } }) {
    const r = await fetchApi("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, name: options?.data?.name || email }),
    });
    if (r.error) return { data: { user: null, session: null }, error: r.error };
    const d = r.data as { token: string; user: Record<string, unknown> };
    localStorage.setItem("tt_token", d.token);
    return { data: { user: d.user, session: { access_token: d.token } }, error: null };
  },

  async signOut() {
    localStorage.removeItem("tt_token");
    return { error: null };
  },

async getSession() {
  const token = localStorage.getItem("tt_token");
  if (!token) return { data: { session: null } };
  const r = await fetchApi("/auth/me");
  if (r.error) { 
    localStorage.removeItem("tt_token"); 
    return { data: { session: null } }; 
  }
  return { data: { session: { access_token: token, user: r.data } } };
},

  onAuthStateChange(callback: (event: string, session: unknown) => void) {
    const token = localStorage.getItem("tt_token");
    if (token) {
      fetchApi("/auth/me").then(({ data, error }) => {
        if (data && !error) {
          callback("SIGNED_IN", { user: data, access_token: token });
        } else {
          localStorage.removeItem("tt_token");
          callback("SIGNED_OUT", null);
        }
      });
    } else {
      setTimeout(() => callback("SIGNED_OUT", null), 0);
    }
    return { data: { subscription: { unsubscribe: () => {} } } };
  },
};

export const supabase = {
  auth,
  from: (table: string) => new QueryBuilder(table),
};

export type { };
