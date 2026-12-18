// The app contract: everything app-specific the platform needs comes from the app's `texo.app.ts`.
// Worker-, browser- and Node-safe (no imports).

/** Row filters by table and field, e.g. `{trucks: {dispatcher: 'Sam'}}`. */
export type TexoScope = Record<string, Record<string, string | number>>

export type TexoUser = {
  name: string
  /** Shown next to the name ("fleet owner"). */
  title: string
  /** A role from config/tables.yaml `roles`. */
  role: string
  /**
   * What "mine" means for this user: the rows a `{mine: true}` query returns, per table. Tables that
   * reference a scoped table (a `ref` field) are scoped through it. `{}` = everything (the owner).
   */
  scope: TexoScope
  /** Human words for the scope ("trucks you dispatch"), so pages never spell out a name. */
  scopeLabel: string
}

export type TexoAppConfig = {
  /** Alchemy app and Worker name; stages deploy as `<name>-<stage>`. */
  name: string
  /** Product name in the shell header and the browser tab. */
  title: string
  /** One line on the sign-in screen. */
  description: string
  /** workers.dev account subdomain: origin(stage) = https://<name>-<stage>.<workersSubdomain>.workers.dev */
  workersSubdomain: string
  /** Path prefix of the app's secret files (`<secrets><key>`); a leading `~` is the home directory. */
  secrets: string
  /** The app's pages, in tab order. Each is `<Name>.tsx` in base/ and may be overridden in users/<id>/. */
  pages: readonly string[]
  /** The import name layer pages use for the generated data client (`api.gen.ts`). */
  apiModule: string
  /** Demo identities (no real auth: the sign-in picker sends X-User). */
  users: Record<string, TexoUser>
}

export type Stage = 'prod' | 'preview'

export const origin = (app: TexoAppConfig, stage: Stage) =>
  `https://${app.name}-${stage}.${app.workersSubdomain}.workers.dev`

export const isUser = (app: TexoAppConfig, id: unknown): id is string =>
  typeof id === 'string' && Object.hasOwn(app.users, id)

export const isAdmin = (app: TexoAppConfig, id: unknown) => isUser(app, id) && app.users[id]!.role === 'admin'
