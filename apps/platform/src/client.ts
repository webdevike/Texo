// The data client layer pages import (as the app's `apiModule`, through the generated api.gen.ts, which binds it to the
// app's row types). It is the only data door for pages: raw fetch is banned there.
// Reads are cached per URL for the page's lifetime, so flipping Current | New re-renders instantly.
// A write clears the cache and loads every read on the page again, so lists and details show the saved row.
import { useEffect, useState, useSyncExternalStore } from 'react';
import type { TexoUser } from './app';
export {
  href,
  Link,
  useNavigate,
  useParams,
  usePageTitle,
  type LinkProps,
  type NavigateOptions,
  type PathParams,
} from './router';

/**
 * Filters: `mine: true` = only the signed-in user's rows (their scope, e.g. a sales rep's orders and those orders'
 * invoices; everything for the owner). `from`/`to` (YYYY-MM-DD) bound the date; any other field is equality.
 */
export type Query = { mine?: boolean; from?: string; to?: string } & Record<
  string,
  string | number | boolean | undefined
>;
export type Sum = { key: string | number; count: number } & Record<
  string,
  number
>;
/** The signed-in user. `scopeLabel` names what `{mine: true}` returns for them ("orders you handle"). */
export type Me = {
  id: string;
  name: string;
  title: string;
  role: string;
  scopeLabel: string;
};
type Loaded<T> = {
  data: T | undefined;
  loading: boolean;
  error: string | null;
};

let session = '';
/** Set by the platform when it mounts a user's layer. */
export function setSession(user: string) {
  session = user;
}

const cache = new Map<string, Promise<unknown>>();
async function get<T>(path: string): Promise<T> {
  const res = await fetch(path, { headers: { 'X-User': session } });
  if (!res.ok)
    throw Error(
      (await res.json().catch(() => ({ error: res.statusText }))).error,
    );
  return res.json();
}
/** Query string; `mine: true` is sent as `mine=1`, false and empty values are dropped. */
export const queryString = (q: Query = {}) =>
  new URLSearchParams(
    Object.entries(q)
      .filter(([, v]) => v !== undefined && v !== '' && v !== false)
      .map(([k, v]) => [k, v === true ? '1' : String(v)]),
  ).toString();
function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  let p = cache.get(session + key);
  if (!p) {
    p = load();
    cache.set(session + key, p);
    p.catch(() => cache.delete(session + key));
  }
  return p as Promise<T>;
}
/** Bumped by every write, so each read on the page loads again (keeping its data on screen meanwhile). */
let revision = 0;
const revisionListeners = new Set<() => void>();
const onRevision = (listener: () => void) => {
  revisionListeners.add(listener);
  return () => {
    revisionListeners.delete(listener);
  };
};
function useLoad<T>(load: () => Promise<T>, key: string): Loaded<T> {
  const [state, setState] = useState<Loaded<T>>({
    data: undefined,
    loading: true,
    error: null,
  });
  const current = useSyncExternalStore(onRevision, () => revision);
  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true }));
    load().then(
      (data) => live && setState({ data, loading: false, error: null }),
      (e) =>
        live &&
        setState({ data: undefined, loading: false, error: String(e.message) }),
    );
    return () => {
      live = false;
    };
  }, [key, current]); // `key` identifies the request; `load` is a fresh closure every render
  return state;
}
async function write(method: string, path: string, body?: object) {
  const res = await fetch(path, {
    method,
    headers: { 'X-User': session, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw Error(json.error);
  cache.clear();
  revision++;
  revisionListeners.forEach((l) => l());
  return json;
}

/** The client for one app: `Rows` maps each table to its row type (generated in api.gen.ts). */
export function createClient<Rows extends Record<string, object>>(
  users: Record<string, TexoUser>,
  pageLimit: number,
) {
  type Table = keyof Rows & string;
  /** Every row matching the query, fetched `pageLimit` per page. */
  function fetchRows<T extends Table>(
    table: T,
    query?: Query,
  ): Promise<Rows[T][]> {
    return cached(`/api/t/${table}?${queryString(query)}`, async () => {
      const all: Rows[T][] = [];
      for (let page = 1; page <= 50; page++) {
        const res = await get<{ rows: Rows[T][]; total: number }>(
          `/api/t/${table}?${queryString({ ...query, page, limit: pageLimit })}`,
        );
        all.push(...res.rows);
        if (all.length >= res.total || !res.rows.length) break;
      }
      return all;
    });
  }
  /**
   * One row by id, in the viewer's scope: null when there is no such row or it is outside the viewer's scope (the API
   * answers 404 for both). `id` may come straight from a route param.
   */
  function fetchRow<T extends Table>(
    table: T,
    id: string | number,
  ): Promise<Rows[T] | null> {
    if (!/^[1-9]\d*$/.test(String(id))) return Promise.resolve(null);
    const path = `/api/t/${table}/${id}`;
    return cached(path, async () => {
      const res = await fetch(path, { headers: { 'X-User': session } });
      if (res.status === 404) return null;
      if (!res.ok)
        throw Error(
          (await res.json().catch(() => ({ error: res.statusText }))).error,
        );
      return res.json();
    });
  }
  /** Totals grouped by `by`: count plus SUM of every numeric and computed field. */
  function fetchSum(table: Table, by: string, query?: Query): Promise<Sum[]> {
    const path = `/api/t/${table}/sum?${queryString({ ...query, by })}`;
    return cached(path, () => get<Sum[]>(path));
  }
  return {
    fetchRows,
    fetchRow,
    fetchSum,
    /** The signed-in user: `{id, name, title, role, scopeLabel}`. */
    useMe(): Me {
      const { name, title, role, scopeLabel } = users[session]!;
      return { id: session, name, title, role, scopeLabel };
    },
    /** `const {data: invoices = [], loading} = useRows('invoices', {mine: true, from: '2026-12-01'})` */
    useRows<T extends Table>(table: T, query?: Query) {
      return useLoad(
        () => fetchRows(table, query),
        table + '?' + queryString(query),
      );
    },
    /** `const {data: order, loading} = useRow('orders', id)`: `data` is null when the row is missing or outside the viewer's scope. */
    useRow<T extends Table>(table: T, id: string | number) {
      return useLoad(() => fetchRow(table, id), table + '/' + id);
    },
    /** `const {data: bySupplier = []} = useSum('invoices', 'supplier', {mine: true})` */
    useSum(table: Table, by: string, query?: Query) {
      return useLoad(
        () => fetchSum(table, by, query),
        table + '/' + by + '?' + queryString(query),
      );
    },
    createRow: (table: Table, row: object) =>
      write('POST', `/api/t/${table}`, row),
    updateRow: (table: Table, id: number, patch: object) =>
      write('PATCH', `/api/t/${table}/${id}`, patch),
    deleteRow: (table: Table, id: number) =>
      write('DELETE', `/api/t/${table}/${id}`),
  };
}
