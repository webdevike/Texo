/**
 * A canned agent turn for the streaming demo: reasoning, a tool call from input to output, a long
 * markdown reply (headings, lists, a table, code, links, a task list) and its sources, played back
 * as AI SDK `UIMessage` parts one token at a time.
 */
import type {
  TexoToolPart,
  TexoUIMessage,
  TexoUIMessageAnyPart,
} from '@texo/ai-elements';

export const QUESTION =
  'Why did expenses drop in November, and which category should we fix first?';

const REASONING = `The user wants the cause of the November drop and a priority. I should pull the November expense report per category, compare it with October, then look at order batching and the supplier contract. Shipping looks like the outlier, so check its carrier changes before recommending anything.`;

const REPLY = `## Expense review for November

Operating expenses came in at **$48,210**, which is *6.4% under* the monthly budget. Most of the savings came from the [Acme Supply contract](https://example.com/contracts/acme-supply) that started on Nov 3.

### What changed

- Software fell from \`$4.12\` to \`$3.89\` per seat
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

### Fix Shipping first

1. Move Shipping to the same batching policy as the north routes
2. Renegotiate the weekend delivery fee
3. Re-run this report on Dec 1

- [x] Pull November expenses
- [ ] Share the summary with operations

The query behind the table:

\`\`\`sql
select category, sum(orders) as orders, sum(amount) as spend
from expenses
where incurred_on between '2026-11-01' and '2026-11-30'
group by category
order by category;
\`\`\`

---

Questions? See the ~~old~~ new [expense policy](https://example.com/policies/expenses) or reply here.
`;

const TOOL_INPUT = {
  report: 'expense_by_category',
  month: '2026-11',
  compareTo: '2026-10',
};
const TOOL_OUTPUT = {
  rows: 3,
  totals: { orders: 1901, spend: 48210, budget: 51500 },
  categories: [
    { category: 'Software', spend: 2381, change: -0.08 },
    { category: 'Office', spend: 2287, change: -0.05 },
    { category: 'Shipping', spend: 2727, change: 0.03 },
  ],
};

/** Model-like tokens: a word piece of up to 4 characters with the whitespace before it. */
const tokenize = (text: string) => text.match(/\s*[^\s]{1,4}/g) ?? [];

const reasoningTokens = tokenize(REASONING);
const replyTokens = tokenize(REPLY);
const TOOL_STREAMING_TICKS = 12;
const TOOL_RUNNING_TICKS = 30;

/** Ticks from the first reasoning token to the last source. */
export const TOTAL_TICKS =
  reasoningTokens.length +
  TOOL_STREAMING_TICKS +
  TOOL_RUNNING_TICKS +
  replyTokens.length +
  1;

/** The assistant message after `tick` ticks of the stream. */
export function messageAt(tick: number): TexoUIMessage {
  const parts: TexoUIMessageAnyPart[] = [{ type: 'step-start' }];
  let t = tick;
  const take = (n: number) => {
    const used = Math.min(Math.max(t, 0), n);
    t -= n;
    return used;
  };
  const reasoning = take(reasoningTokens.length);
  parts.push({
    type: 'reasoning',
    text: reasoningTokens.slice(0, reasoning).join(''),
    state: t < 0 ? 'streaming' : 'done',
  });
  if (t >= 0) {
    const streamingInput = take(TOOL_STREAMING_TICKS);
    const running = t >= 0 ? take(TOOL_RUNNING_TICKS) : 0;
    const state: TexoToolPart['state'] =
      t >= 0
        ? 'output-available'
        : running > 0
          ? 'input-available'
          : 'input-streaming';
    parts.push({
      type: 'tool-runReport',
      toolCallId: 'call-1',
      state,
      input:
        streamingInput < TOOL_STREAMING_TICKS
          ? { report: TOOL_INPUT.report }
          : TOOL_INPUT,
      ...(state === 'output-available' ? { output: TOOL_OUTPUT } : {}),
    });
  }
  if (t >= 0) {
    const reply = take(replyTokens.length);
    parts.push({
      type: 'text',
      text: replyTokens.slice(0, reply).join(''),
      state: t < 0 ? 'streaming' : 'done',
    });
  }
  if (t >= 0) {
    parts.push(
      {
        type: 'source-url',
        sourceId: 'acme-supply',
        url: 'https://example.com/contracts/acme-supply',
        title: 'Acme Supply contract',
      },
      {
        type: 'source-url',
        sourceId: 'policy',
        url: 'https://example.com/policies/expenses',
        title: 'Expense policy',
      },
    );
  }
  return { id: 'reply', role: 'assistant', parts };
}
