// The app contract: everything app-specific the platform needs comes from the app's `texo.app.ts`.
// Worker-, browser- and Node-safe (no imports).

/** One scope filter: a value, or several (`IN`): `{office_id: [5, 6]}`; an empty list matches nothing. */
export type TexoScopeValue = string | number | readonly (string | number)[];
/** Row filters by table and field, e.g. `{orders: {rep: 'Sam'}}` or `{orders: {region: ['North', 'East']}}`. */
export type TexoScope = Record<string, Record<string, TexoScopeValue>>;

export type TexoUser = {
  name: string;
  /** Shown next to the name ("account owner"). */
  title: string;
  /** A role from config/tables.yaml `roles`. */
  role: string;
  /**
   * What "mine" means for this user: the rows a `{mine: true}` query returns, per table. Tables that
   * reference a scoped table (a `ref` field) are scoped through it. `{}` = everything (the owner).
   */
  scope: TexoScope;
  /**
   * The part of a wide scope that is the user's own (`{techs: {office: 'IA'}}` for a manager over Iowa and
   * Wisconsin), as filters like `scope`. A search kind whose `prefer` names `'home'` ranks these rows first.
   */
  home?: TexoScope;
  /** Human words for the scope ("orders you handle"), so pages never spell out a name. */
  scopeLabel: string;
  /** Ask AI's empty-state suggestions for this user (in place of the app's `suggestions`). */
  suggestions?: readonly string[];
};

export type TexoAppConfig = {
  /** Alchemy app and Worker name; stages deploy as `<name>-<stage>`. */
  name: string;
  /** Product name in the shell header and the browser tab. */
  title: string;
  /** One line on the sign-in screen. */
  description: string;
  /**
   * workers.dev account subdomain: origin(stage) = https://<name>-<stage>.<workersSubdomain>.workers.dev. Only the
   * cloud stages (`texo deploy`, `texo watch`) need it; a local-only app (`texo dev`) leaves it out.
   */
  workersSubdomain?: string;
  /** Path prefix of the app's secret files (`<secrets><key>`); a leading `~` is the home directory. Cloud stages only. */
  secrets?: string;
  /** The import name layer pages use for the generated data client (`api.gen.ts`). */
  apiModule: string;
  /** Demo identities (no real auth: the sign-in picker sends X-User). */
  users: Record<string, TexoUser>;
  /** Records the ⌘K palette finds, each kind opening its detail page. */
  search?: readonly TexoRecordSearch[];
  /** Ask AI's empty-state suggestions, in the app's own words ("Add a 90+ days column to Customers"). */
  suggestions?: readonly string[];
  /**
   * Each user's assistant: its name (default "Assistant") and voice, a line on how it talks ("warm and brief"), and
   * `dataToModel`, what its model may see of the rows it reads (`DataToModel`, default `redacted`).
   */
  assistant?: { name?: string; voice?: string; dataToModel?: DataToModel };
  /**
   * The change builder. `specModel`: the model of its spec path (a page spec before TSX), a Claude model id or alias;
   * default `defaultSpecModel` (watch.ts).
   */
  builder?: { specModel?: string };
};

/**
 * What Ask AI's model sees of row data (privacy.ts). The user always sees the real rows: tables, numbers and charts are
 * built from them by the Worker, and placeholders in the model's words are filled in for that user only.
 * - `aggregates`: field names and types, row ids, counts, and sums and averages of numeric fields that are not `pii`;
 *   no listed rows (a group's value is a placeholder, an enum value or a referenced id). For customer data.
 * - `redacted` (the default): rows as they are, with every `pii` value (config/tables.yaml) a placeholder like
 *   `«customers_17.name»`. Stored `pii` text the user types is replaced the same way before the model reads it.
 * - `full`: everything, as read. Demo data only.
 */
export type DataToModel = 'aggregates' | 'redacted' | 'full';
export const dataToModel = (app: TexoAppConfig): DataToModel =>
  app.assistant?.dataToModel ?? 'redacted';

/**
 * One kind of record in the ⌘K palette: the viewer's rows of `table` (their scope, like `{mine: true}`), each opening
 * `path` with the row's id. `title` and `description` are templates over the row's fields: `Invoice {id}`, `{name}`.
 * A calendar date field (`YYYY-MM-DD`) reads as `Dec 14, 2026`. The description is the row's second line: name the
 * fields that tell same-named rows apart (city, status, a date); the palette leads it with `#<id>` when neither
 * template shows the id.
 */
export type TexoRecordSearch = {
  table: string;
  /** Group label in the palette ("Invoices"). */
  label: string;
  /** The record page's route, with one `:id` parameter (`/invoices/:id`). */
  path: string;
  /**
   * The kind's list page, which filters its rows by the URL's `?q=` (`useSearchParam('q')` into `useRows`), where the
   * palette's "See all" row leads when more rows match than it shows. Default: `path` before `/:id` (`/invoices`).
   */
  list?: string;
  title: string;
  description?: string;
  /**
   * Breaks ties among same-named rows: after the id, exact-title and title-prefix tiers and before newest first,
   * rows with `field` equal to `value` come first (`{field: 'status', value: 'active'}`), each hint in order when a
   * list. `'home'` puts the rows in the viewer's `home` first (no effect for a user without one).
   */
  prefer?: TexoSearchPrefer | readonly TexoSearchPrefer[];
};
/** One `prefer` hint of a search kind: a field value, or `'home'` (the viewer's own part of their scope). */
export type TexoSearchPrefer =
  | { field: string; value: string | number }
  | 'home';
/** A kind's `prefer` hints as a list. */
export const preferences = (kind: TexoRecordSearch) =>
  kind.prefer === undefined
    ? []
    : Array.isArray(kind.prefer)
      ? (kind.prefer as readonly TexoSearchPrefer[])
      : [kind.prefer as TexoSearchPrefer];

/** `Invoice {id}` with `{id: 7}` -> `Invoice 7`; `show` turns each field's value into text. */
export const fillTemplate = (
  template: string,
  row: Record<string, unknown>,
  show: (value: unknown) => string,
) =>
  template.replace(/\{([a-z_][a-z0-9_]*)\}/g, (_, field: string) =>
    show(row[field]),
  );
/** The `{field}` names a template uses. */
export const templateFields = (template: string) =>
  [...template.matchAll(/\{([a-z_][a-z0-9_]*)\}/g)].map((m) => m[1]!);

/** Cloud stages (Alchemy on workers.dev). `local` is `texo dev` on this machine: one stage that is its own preview. */
export type Stage = 'prod' | 'preview';
export type StageName = Stage | 'local';

/** What the shell's stage badge says. */
export const stageLabel: Record<StageName, string> = {
  local: 'Local',
  preview: 'Preview',
  prod: 'Production',
};

export const origin = (app: TexoAppConfig, stage: Stage) => {
  if (!app.workersSubdomain)
    throw Error(
      `texo.app.ts has no workersSubdomain: the ${stage} stage is on workers.dev (a local app runs with texo dev)`,
    );
  return `https://${app.name}-${stage}.${app.workersSubdomain}.workers.dev`;
};

export const isUser = (app: TexoAppConfig, id: unknown): id is string =>
  typeof id === 'string' && Object.hasOwn(app.users, id);

export const isAdmin = (app: TexoAppConfig, id: unknown) =>
  isUser(app, id) && app.users[id]!.role === 'admin';
