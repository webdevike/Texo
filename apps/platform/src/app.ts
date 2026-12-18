// The app contract: everything app-specific the platform needs comes from the app's `texo.app.ts`.
// Worker-, browser- and Node-safe (no imports).

/** Row filters by table and field, e.g. `{orders: {rep: 'Sam'}}`. */
export type TexoScope = Record<string, Record<string, string | number>>;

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
  /** Human words for the scope ("orders you handle"), so pages never spell out a name. */
  scopeLabel: string;
};

export type TexoAppConfig = {
  /** Alchemy app and Worker name; stages deploy as `<name>-<stage>`. */
  name: string;
  /** Product name in the shell header and the browser tab. */
  title: string;
  /** One line on the sign-in screen. */
  description: string;
  /** workers.dev account subdomain: origin(stage) = https://<name>-<stage>.<workersSubdomain>.workers.dev */
  workersSubdomain: string;
  /** Path prefix of the app's secret files (`<secrets><key>`); a leading `~` is the home directory. */
  secrets: string;
  /** The import name layer pages use for the generated data client (`api.gen.ts`). */
  apiModule: string;
  /** Demo identities (no real auth: the sign-in picker sends X-User). */
  users: Record<string, TexoUser>;
  /** Records the ⌘K palette finds, each kind opening its detail page. */
  search?: readonly TexoRecordSearch[];
};

/**
 * One kind of record in the ⌘K palette: the viewer's rows of `table` (their scope, like `{mine: true}`), each opening
 * `path` with the row's id. `title` and `description` are templates over the row's fields: `Invoice {id}`, `{name}`.
 * A calendar date field (`YYYY-MM-DD`) reads as `Dec 14, 2026`.
 */
export type TexoRecordSearch = {
  table: string;
  /** Group label in the palette ("Invoices"). */
  label: string;
  /** The record page's route, with one `:id` parameter (`/invoices/:id`). */
  path: string;
  title: string;
  description?: string;
};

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

export type Stage = 'prod' | 'preview';

export const origin = (app: TexoAppConfig, stage: Stage) =>
  `https://${app.name}-${stage}.${app.workersSubdomain}.workers.dev`;

export const isUser = (app: TexoAppConfig, id: unknown): id is string =>
  typeof id === 'string' && Object.hasOwn(app.users, id);

export const isAdmin = (app: TexoAppConfig, id: unknown) =>
  isUser(app, id) && app.users[id]!.role === 'admin';
