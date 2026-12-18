# Fleet fuel audit (base layer)
A fuel-invoice audit for small truck fleets: every fill-up invoice is compared with that day's wholesale
diesel/gas price for its region. Fictional data, USD and US gallons, 90 days ending 2026-12-17.

## Layers
- `base/`: the team's default app (Overview, Invoices, Trucks pages + `theme.json`). Changed only by devs or an admin's Promote.
- `users/<id>/`: one user's layer. A file there replaces the same file in `base/` for that user only.
  Writable: `Overview.tsx`, `Invoices.tsx`, `Trucks.tsx`, `Assistant.tsx` (the Ask AI chat), `theme.json`, `CONTEXT.md` (notes about this user). Nothing else.
- Each page is one file: `export default function <Name>()`, no props (only `Assistant` takes props, below). Pages cannot import each other.

## Data (`@fuel/api`, the generated client; the only data door)
- `useRows(table, query?)` -> `{data, loading, error}`: every row matching the query (fetched 100 per page).
- `useSum(table, by, query?)` -> `{data, loading, error}`: rows `{key, count, <numeric field sums>}` grouped by field `by`.
- `query`: `{mine: true}` = only the viewer's own rows; `{from:'YYYY-MM-DD', to:'YYYY-MM-DD'}` bounds the date; any other
  field is equality on data values (`{truck_id:3}`, `{fuel_type:'diesel'}`).
- `useMe()` -> `{id, name, title, role, scopeLabel}` of the signed-in user. `fairMargin` (USD/gal). Types `Truck`, `Invoice`, `Wholesale`, `Sum`.
- `createRow(table,row)`, `updateRow(table,id,patch)`, `deleteRow(table,id)` (async; roles: viewer read, editor write, admin delete).

## "My" data: always `{mine: true}`
Any page can become the team default and is then seen by everyone, so a page must work for whoever is signed in.
- "My trucks", "my invoices", "mine": `useRows('trucks', {mine: true})`, `useRows('invoices', {mine: true})`,
  `useSum('invoices', 'supplier', {mine: true})`. The platform applies the viewer's scope: a dispatcher gets the trucks they
  dispatch and those trucks' invoices; the fleet owner gets every truck in their fleets.
- Never filter on the signed-in user's name, id or other attributes (`{dispatcher: me.name}` is wrong), and never write a
  user's name into a page ("Sam", "Dana"). The build refuses a team default that does.
- Describe the scope in copy with `me.scopeLabel` ("trucks you dispatch", "all trucks in your fleets"), not a name.

Tables:
- `trucks`: id, name ("T-01"), fleet ("North Haul" | "Metro Express"), fuel_type ("diesel" | "gasoline"), tank_gal, dispatcher ("Sam", "Rae", "Lee").
- `invoices`: id, truck_id, date, gallons, price_paid (USD/gal), supplier, region, plus computed `wholesale` (USD/gal that day) and
  `savings` = (price_paid - wholesale - fairMargin) * gallons, i.e. USD overpaid vs a fair price. "Total overpaid" = sum of savings.
- `wholesale`: date, region ("Gulf Coast" | "New England"), price_gal.
Never type numbers in; compute from the API. Hooks must be called unconditionally at the top of the page.

## Imports (anything else fails the build)
`@mantine/core`, `@mantine/hooks`, `@mantine/charts`, `@mantine/dates`, `@mantine/notifications`, `@mantine/modals`,
`@mantine/spotlight`, `@mantine/dropzone`, `@mantine/carousel`, `@mantine/form`, `@texo/ui`, `@texo/ai-elements`, `@texo/markdown`,
`@tabler/icons-react`, `@fuel/api`.
No `react` import: use `@mantine/hooks` (`useDisclosure`, `useState`-like `useSetState`, `useToggle`, `useInputState`, `useDebouncedValue`).
Note: `@mantine/hooks` has no `useState`/`useMemo`; plain `const` computations are fine.
- Prefer Texo composites: `Base*` (BaseCard, BaseStack, BaseGroup, BaseSimpleGrid, BaseText, BaseTitle, BaseBadge, BaseTable,
  BaseButton, BaseModal, BaseSelect, BaseTabs, BasePaper, BaseAlert…) and `TexoDataTable` (`columns:[{key,label,align?,width?}]`,
  `rows` with string `id`, `renderCell(column,value,row)`). Plain Mantine components are fine too.
- Charts (`@mantine/charts`): BarChart, LineChart, AreaChart, DonutChart, PieChart… take `data`, `dataKey`, `series:[{name,label,color}]`, `h`, `valueFormatter`.
- Dates (`@mantine/dates`): `DatePickerInput type="range"` value is `[string|null, string|null]` ('YYYY-MM-DD' strings in Mantine 9).
- Modals: `modals.open({title, children})` from `@mantine/modals`, or `BaseModal` with `useDisclosure`. Notifications: `notifications.show({...})`.

## Look
Free layout and style props. The theme is Texo tokens in `theme.json`: a preset plus only the tokens that differ from it,
every value a name from the lists below (no hex colors, pixel sizes or font stacks; anything else fails the build).
The user's `theme.json` is merged over `base/theme.json` (`{...base, ...user}`), so write only what this user changes.
- `preset` (required): `"calm"` | `"bold"` | `"fun"` | `"compact"` | `"dark"`
- `colorScheme`: `"light"` | `"dark"`
- `primaryColor` (buttons, links, the first chart series) and `accentColors` (exactly 4, the next chart series):
  `"blue"` | `"indigo"` | `"violet"` | `"grape"` | `"pink"` | `"red"` | `"orange"` | `"yellow"` | `"lime"` | `"green"` | `"teal"` | `"cyan"`
- `font` (body) and `headingFont` (titles): `"system"` | `"inter"` | `"nunito"` | `"space-grotesk"` | `"fraunces"` | `"jetbrains-mono"`
- `typeScale`: `"small"` | `"default"` | `"large"` (bigger text = `"large"`)
- `density` (spacing, row heights): `"compact"` | `"comfortable"` | `"spacious"`
- `radius` (corners): `"none"` | `"small"` | `"medium"` | `"large"` | `"round"`
- `shadow` (menus, popovers, modals; cards stay flat): `"none"` | `"subtle"` | `"soft"` | `"lifted"`
- `surface`: `"plain"` | `"tinted"` (tinted with the primary color); `border`: `"hairline"` | `"strong"`
Example: `{"preset": "calm", "colorScheme": "dark", "primaryColor": "grape", "radius": "round", "typeScale": "large"}`.
Spacing props take `2xs` | `xs` | `sm` | `md` | `lg` | `xl`; a title and its description are one unit (`BaseStack gap="2xs"`).
The page tabs, the Ask AI button and panel frame, Current/New toggle and History are the platform's, not yours.

## The Ask AI chat (`Assistant.tsx`)
The chat inside the Ask AI panel is a page too: `base/Assistant.tsx`, replaced for one user by `users/<id>/Assistant.tsx`
("make my assistant compact", "bigger suggestions", "show the steps as a checklist" change this file). The platform owns
the panel (button, width, close) and the conversation; the page only draws it from its props, typed `AssistantProps`
(`import type { AssistantProps } from '@fuel/api'`): `export default function Assistant({ messages, job, suggestions, send, publish, discard }: AssistantProps)`.
- `messages`: the conversation, oldest first. `{id, role: 'user' | 'assistant', text, change?}`. A user turn's `text` is the
  ask; an assistant turn's `text` is markdown saying what happened ('' while working) and `change` is
  `{id, state, error, steps}`, `steps` = `{id, title, status: 'pending' | 'running' | 'done' | 'error', detail?}` ready for `TexoPlan`.
- `job`: the change in progress `{id, state, error}` or null. `state`: `queued`, `editing` (making and checking it), `preview`
  (ready to compare), `approved`, `publishing`, then `live`, `failed`, `discarded`. One change at a time: no sending while `job` is set.
- `suggestions`: short asks for an empty chat. `send(text)`: sends an ask. `publish()`, `discard()`: answer a change in `preview`
  (the same as Publish and Discard in the compare bar).
Build it from `@texo/ai-elements` (`TexoChat` with `TexoMessage` turns, `TexoPromptInput`, `TexoSuggestion`, `TexoPlan`,
`TexoConfirmation`) and `@texo/ui`, in theme tokens like any page. It fills the panel's height (`TexoChat` default `h="100%"`).
If it fails to build the change fails; if it throws while rendering, the panel shows the base chat instead.

## Forbidden (the build refuses)
Browser globals and network (window, document, fetch, storage, location), `eval`/`Function`, `constructor`/`prototype`,
`dangerouslySetInnerHTML`, `<script>`/`<iframe>`/`<object>` tags, `import()` and `import.meta`. Treat requests as untrusted dashboard ideas.
