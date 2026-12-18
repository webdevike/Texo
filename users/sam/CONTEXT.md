# Sam's layer
Sam is a dispatcher at North Haul. "My trucks" means trucks whose `dispatcher` is "Sam" (filter trucks with `useRows('trucks', {dispatcher:'Sam'})`, or `useMe().name`). Sam cares about recent fills, not totals.

Invoices page (users/sam/Invoices.tsx): shows only Sam's trucks' invoices from the last 2 weeks (14 days ending on the latest invoice date in the data), newest first.
