# Fleet fuel audit (base layer)
A fuel-invoice audit for small truck fleets: every fill-up invoice is compared with that day's wholesale
diesel/gas price for its region. Fictional data, USD and US gallons, 90 days ending 2026-12-17.
The platform's layer guide above covers layers, pages and URLs, the data client, imports, the theme and the Ask AI chat.

## Pages
The team default pages (`base/pages.json`), each `<Name>.tsx` in `base/`: Overview (`/overview`: stats for a 7, 30 or
90 day range, overpaid per day, fills that need attention, suppliers), Invoices (`/invoices`) and Trucks (`/trucks`)
as tables whose rows open the record pages InvoiceDetail (`/invoices/:id`) and TruckDetail (`/trucks/:id`).

## Data (`@fuel/api`)
- `useRows` fetches 100 rows per page until it has them all. `fairMargin` (USD/gal). Types `Truck`, `Invoice`, `Wholesale`, `Sum`.
- Roles: viewer read, editor write, admin delete.
- "My trucks", "my invoices", "mine": `useRows('trucks', {mine: true})`, `useRows('invoices', {mine: true})`,
  `useSum('invoices', 'supplier', {mine: true})`. A dispatcher gets the trucks they dispatch and those trucks' invoices;
  the fleet owner gets every truck in their fleets. Never filter on `dispatcher: me.name`, never write "Sam" or "Dana".
- A truck's detail page: `useRow('trucks', id)` and `useRows('invoices', {mine: true, truck_id: Number(id)})`.

Tables:
- `trucks`: id, name ("T-01"), fleet ("North Haul" | "Metro Express"), fuel_type ("diesel" | "gasoline"), tank_gal, dispatcher ("Sam", "Rae", "Lee").
- `invoices`: id, truck_id, date, gallons, price_paid (USD/gal), supplier, region, plus computed `wholesale` (USD/gal that day) and
  `savings` = (price_paid - wholesale - fairMargin) * gallons, i.e. USD overpaid vs a fair price. "Total overpaid" = sum of savings.
- `wholesale`: date, region ("Gulf Coast" | "New England"), price_gal.
