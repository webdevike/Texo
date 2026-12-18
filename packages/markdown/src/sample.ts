/**
 * A long model reply that uses every construct the renderer supports, for tests and demos that
 * stream it token by token.
 */
export const TEXO_MARKDOWN_SAMPLE = `## Expense review for November

Operating expenses came in at **$48,210**, which is *6.4% under* the monthly budget. Most of the savings came from the [Acme Supply contract](https://example.com/contracts/acme-supply) that started on Nov 3.

### What changed

- Average software price per seat fell from \`$4.12\` to \`$3.89\`
- Shipping costs dropped on the north routes
  - Software and Office now consolidate orders weekly
  - Travel still books each trip separately
- Two warehouses were closed for inventory counts for a week

### Per category

| Category | Orders | Spend | vs. October |
| :--- | ---: | ---: | :---: |
| Software | 612 | $2,381 | -8% |
| Office | 588 | $2,287 | -5% |
| Shipping | 701 | $2,727 | +3% |

> Shipping is the only category that went up. Its carrier added a second pickup stop mid-month.

### Next steps

1. Move Shipping to the same batching policy as the north routes
2. Renegotiate the weekend delivery fee
3. Re-run this report on Dec 1

- [x] Pull November expenses
- [ ] Share the summary with operations

Here is the query that produced the table:

\`\`\`sql
select category, sum(orders) as orders, sum(amount) as spend
from expenses
where incurred_on between '2026-11-01' and '2026-11-30'
group by category
order by category;
\`\`\`

---

Questions? Reply here or see the ~~old~~ new [expense policy](https://example.com/policies/expenses).
`;
