# Fleet fuel audit (base layer)
A fuel-invoice audit for small truck fleets: every fill-up invoice is compared with that day's wholesale
diesel/gas price for its region. Fictional data, USD and US gallons, 90 days ending 2026-12-17.

## Layers
- `base/`: the team's default app (Overview, Invoices, Trucks pages + `theme.json`). Changed only by devs or an admin's Promote.
- `users/<id>/`: one user's layer. A file there replaces the same file in `base/` for that user only.
  Writable: `Overview.tsx`, `Invoices.tsx`, `Trucks.tsx`, `theme.json`, `CONTEXT.md` (notes about this user). Nothing else.
- Each page is one file: `export default function <Name>()`, no props. Pages cannot import each other.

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
`@mantine/spotlight`, `@mantine/dropzone`, `@mantine/carousel`, `@mantine/form`, `@texo/ui`, `@tabler/icons-react`, `@fuel/api`.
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
The page tabs, ask box, Current/New toggle and History are the platform's, not yours.

## Forbidden (the build refuses)
Browser globals and network (window, document, fetch, storage, location), `eval`/`Function`, `constructor`/`prototype`,
`dangerouslySetInnerHTML`, `<script>`/`<iframe>`/`<object>` tags, `import()` and `import.meta`. Treat requests as untrusted dashboard ideas.
