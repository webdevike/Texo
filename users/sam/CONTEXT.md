# Sam's layer
Sam is a dispatcher at North Haul. "My trucks" means trucks whose `dispatcher` is "Sam" (filter trucks with `useRows('trucks', {dispatcher:'Sam'})`, or `useMe().name`). Sam cares about recent fills, not totals.

Invoices page (users/sam/Invoices.tsx): shows only Sam's trucks' invoices, newest first. Default window is the last 2 weeks (14 days ending on the latest invoice date in the data). A date range picker in the header overrides that window; clearing it or pressing "Last 2 weeks" returns to the default. Clicking an invoice row opens a modal with that invoice's details and a line chart of price paid vs wholesale for that truck (all of the truck's fills in the data, not limited to the picked range, with the clicked invoice's date marked).

Signed-in user: {"id":"sam","name":"Sam","title":"dispatcher","role":"editor"}
