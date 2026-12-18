// The data client layer pages import (as the app's `apiModule`, through the generated api.gen.ts, which binds it to the
// app's row types). It is the only data door for pages: raw fetch is banned there.
// Reads are cached per URL for the page's lifetime, so flipping Current | New re-renders instantly.
// A write clears the cache and loads every read on the page again, so lists and details show the saved row.
// A list read stops after 50 pages: the rows say so (`truncated`), and the layer shows a notice above the page while a
// `useRows` with a truncated read is mounted.
import { useEffect, useState, useSyncExternalStore } from 'react';
import type { TexoUser } from './app';
export {
  href,
  Link,
  useNavigate,
  useParams,
  usePageTitle,
  useSearchParam,
  type LinkProps,
  type NavigateOptions,
  type PathParams,
} from './router';

/**
 * Filters: `mine: true` = only the signed-in user's rows (their scope, e.g. a sales rep's orders and those orders'
 * invoices; everything for the owner). `<date field>_from`/`<date field>_to` (YYYY-MM-DD, inclusive) bound that date
 * field (`{closed_from: '2026-09-01'}`), plain `from`/`to` the table's first date field; `q`: rows matching these words
 * as the ⌘K search finds them (tables in the app's `search` only; `{mine: true, q}` is the palette's "See all"); any
 * other field is equality.
 * `sort`: field names (computed fields and `id` too; on sums the group fields, `count` or a total), comma separated,
 * `-` first for descending: `'-past_due'`, `'office,-balance'`. `limit`: at most this many rows (lists) or groups (sums).
 */
export type Query = {
  mine?: boolean;
  from?: string;
  to?: string;
  sort?: string;
  limit?: number;
  q?: string;
} & Record<string, string | number | boolean | undefined>;
/**
 * One group of a sum: `count`, the total of every numeric and computed field and each group field by name (`Group`).
 * `key` is the group's value (one field) or its values joined with ' · ' (several).
 */
export type Sum<Group extends object = Record<never, never>> = {
  key: string | number;
  count: number;
} & Group &
  Record<string, number>;
/**
 * The rows of a list read, with the API's `total` (rows matching the query) and `truncated`: the read stopped after 50
 * pages, short of `total` (a `limit` is not truncation).
 */
export type RowList<Row> = Row[] & { total: number; truncated: boolean };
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
/** A truncated list read on screen: `read` of `total` rows of `table`. */
type Truncation = { table: string; read: number; total: number };
const maxPages = 50;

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
const truncations = new Set<Truncation>();
let truncationList: readonly Truncation[] = [];
const truncationListeners = new Set<() => void>();
function setTruncations() {
  truncationList = [...truncations];
  truncationListeners.forEach((l) => l());
}
/** The truncated reads of the mounted `useRows` calls, for the layer's notice (`useSyncExternalStore`). */
export const truncatedReads = {
  subscribe(listener: () => void) {
    truncationListeners.add(listener);
    return () => {
      truncationListeners.delete(listener);
    };
  },
  current: () => truncationList,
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
  /** Each group field of a sum by name, typed from the row where it is a field. */
  type Groups<T extends Table, G extends string> = {
    [K in G]: K extends keyof Rows[T] ? Rows[T][K] : string | number | null;
  };
  /**
   * Every row matching the query (at most `query.limit`), fetched `pageLimit` per page and at most 50 pages: past
   * that the list says `truncated`.
   */
  function fetchRows<T extends Table>(
    table: T,
    query: Query = {},
  ): Promise<RowList<Rows[T]>> {
    const { limit, ...filters } = query;
    const want = limit && limit > 0 ? limit : Infinity;
    const size = Math.min(pageLimit, want);
    return cached(`/api/t/${table}?${queryString(query)}`, async () => {
      const rows: Rows[T][] = [];
      let total = 0;
      for (let page = 1; page <= maxPages; page++) {
        const res = await get<{ rows: Rows[T][]; total: number }>(
          `/api/t/${table}?${queryString({ ...filters, page, limit: size })}`,
        );
        total = res.total;
        rows.push(...res.rows);
        if (rows.length >= Math.min(total, want) || !res.rows.length) break;
      }
      if (rows.length > want) rows.length = want;
      return Object.assign(rows, {
        total,
        truncated: rows.length < Math.min(total, want),
      });
    });
  }
  /**
   * One row by id, in the viewer's scope: null when there is no such row or it is outside the viewer's scope (the API
   * answers 200 null for both). `id` may come straight from a route param.
   */
  function fetchRow<T extends Table>(
    table: T,
    id: string | number,
  ): Promise<Rows[T] | null> {
    if (!/^[1-9]\d*$/.test(String(id))) return Promise.resolve(null);
    const path = `/api/t/${table}/${id}`;
    return cached(path, () => get<Rows[T] | null>(path));
  }
  /**
   * Totals grouped by `by` (a field, or several: `['office', 'status']`): count plus SUM of every numeric and
   * computed field, and each group field by name.
   */
  function fetchSum<T extends Table, G extends string>(
    table: T,
    by: G | readonly G[],
    query?: Query,
  ): Promise<Sum<Groups<T, G>>[]> {
    const path = `/api/t/${table}/sum?${queryString({ ...query, by: typeof by === 'string' ? by : by.join(',') })}`;
    return cached(path, () => get<Sum<Groups<T, G>>[]>(path));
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
    /**
     * `const {data: invoices = [], loading} = useRows('invoices', {mine: true, from: '2026-12-01'})`. `total`: the rows
     * matching the query; `truncated`: the read stopped short of them (the layer then shows a notice).
     */
    useRows<T extends Table>(table: T, query?: Query) {
      const state = useLoad(
        () => fetchRows(table, query),
        table + '?' + queryString(query),
      );
      const rows = state.data;
      useEffect(() => {
        if (!rows?.truncated) return;
        const truncation = { table, read: rows.length, total: rows.total };
        truncations.add(truncation);
        setTruncations();
        return () => {
          truncations.delete(truncation);
          setTruncations();
        };
      }, [rows]);
      return {
        ...state,
        total: rows?.total,
        truncated: rows?.truncated ?? false,
      };
    },
    /** `const {data: order, loading} = useRow('orders', id)`: `data` is null when the row is missing or outside the viewer's scope. */
    useRow<T extends Table>(table: T, id: string | number) {
      return useLoad(() => fetchRow(table, id), table + '/' + id);
    },
    /**
     * `const {data: bySupplier = []} = useSum('invoices', 'supplier', {mine: true})`; several group fields:
     * `useSum('accounts', ['office', 'status'])`.
     */
    useSum<T extends Table, G extends string>(
      table: T,
      by: G | readonly G[],
      query?: Query,
    ) {
      return useLoad(
        () => fetchSum(table, by, query),
        table + '/' + String(by) + '?' + queryString(query),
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
