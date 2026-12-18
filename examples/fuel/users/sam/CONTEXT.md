# Sam's layer
Sam is a dispatcher at North Haul. "My trucks" means the trucks Sam dispatches: query them with `{mine: true}`
(`useRows('trucks', {mine: true})`, `useRows('invoices', {mine: true})`), never with his name. Sam cares about recent fills, not totals.

Invoices page (users/sam/Invoices.tsx): shows only Sam's trucks' invoices, newest first.
- Default window: the last 2 weeks (14 days ending on the latest invoice date in the data).
- A date range picker (added 2026-12-18 at Sam's request) replaces that window when a full range is picked; clearing it returns to the last 2 weeks.
- Clicking an invoice opens a modal with its details (incl. fair price = wholesale + `fairMargin`) and a line chart of price paid vs wholesale for that truck across all of its fills in the data, with the clicked invoice marked.
