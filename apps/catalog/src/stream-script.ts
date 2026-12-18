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
  'Why did fuel spend drop in November, and which truck should we fix first?';

const REASONING = `The user wants the cause of the November drop and a priority. I should pull the November fuel report per truck, compare it with October, then look at idle time and the supplier contract. T-11 looks like the outlier, so check its route changes before recommending anything.`;

const REPLY = `## Fuel spend review for November

Fleet fuel spend came in at **$48,210**, which is *6.4% under* the monthly budget. Most of the savings came from the [QuickFill contract](https://example.com/contracts/quickfill) that started on Nov 3.

### What changed

- Diesel fell from \`$4.12\` to \`$3.89\` per gallon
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

### Fix T-11 first

1. Move T-11 to the same idle policy as the north routes
2. Renegotiate the weekend delivery fee
3. Re-run this report on Dec 1

- [x] Pull November fill-ups
- [ ] Share the summary with operations

The query behind the table:

\`\`\`sql
select truck, sum(gallons) as gallons, sum(amount) as spend
from fillups
where filled_on between '2026-11-01' and '2026-11-30'
group by truck
order by truck;
\`\`\`

---

Questions? See the ~~old~~ new [fuel policy](https://example.com/policies/fuel) or reply here.
`;

const TOOL_INPUT = {
  report: 'fuel_by_truck',
  month: '2026-11',
  compareTo: '2026-10',
};
const TOOL_OUTPUT = {
  rows: 3,
  totals: { gallons: 1901, spend: 48210, budget: 51500 },
  trucks: [
    { truck: 'T-03', spend: 2381, change: -0.08 },
    { truck: 'T-07', spend: 2287, change: -0.05 },
    { truck: 'T-11', spend: 2727, change: 0.03 },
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
        sourceId: 'quickfill',
        url: 'https://example.com/contracts/quickfill',
        title: 'QuickFill supply contract',
      },
      {
        type: 'source-url',
        sourceId: 'policy',
        url: 'https://example.com/policies/fuel',
        title: 'Fleet fuel policy',
      },
    );
  }
  return { id: 'reply', role: 'assistant', parts };
}
