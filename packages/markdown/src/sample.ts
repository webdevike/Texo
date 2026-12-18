/**
 * A long model reply that uses every construct the renderer supports, for tests and demos that
 * stream it token by token.
 */
export const TEXO_MARKDOWN_SAMPLE = `## Fuel spend review for November

Fleet fuel spend came in at **$48,210**, which is *6.4% under* the monthly budget. Most of the savings came from the [QuickFill contract](https://example.com/contracts/quickfill) that started on Nov 3.

### What changed

- Diesel price per gallon fell from \`$4.12\` to \`$3.89\`
- Idle time dropped on the north routes
  - T-03 and T-07 now shut down after 5 minutes idle
  - T-11 still idles through lunch stops
- Two trucks were out for maintenance for a week

### Per truck

| Truck | Gallons | Spend | vs. October |
| :--- | ---: | ---: | :---: |
| T-03 | 612 | $2,381 | -8% |
| T-07 | 588 | $2,287 | -5% |
| T-11 | 701 | $2,727 | +3% |

> T-11 is the only truck that went up. Its route added a second depot stop mid-month.

### Next steps

1. Move T-11 to the same idle policy as the north routes
2. Renegotiate the weekend delivery fee
3. Re-run this report on Dec 1

- [x] Pull November fill-ups
- [ ] Share the summary with operations

Here is the query that produced the table:

\`\`\`sql
select truck, sum(gallons) as gallons, sum(amount) as spend
from fillups
where filled_on between '2026-11-01' and '2026-11-30'
group by truck
order by truck;
\`\`\`

---

Questions? Reply here or see the ~~old~~ new [fuel policy](https://example.com/policies/fuel).
`;
