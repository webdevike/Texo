import {
  TexoActionCard,
  TexoActivityTree,
  TexoBubbles,
  TexoDataView,
  TexoPageLink,
  TexoQuestion,
  TexoReplyChips,
  TexoThread,
  TexoTyping,
  TexoWorkCard,
  useTexoEntrances,
  type TexoReplyChip,
} from '@texo/ai-elements';
import { BaseButton, BaseStack, BaseText } from '@texo/ui';
import { useState } from 'react';

import { defineDocs } from './define';

const followUps: TexoReplyChip[] = [
  { label: 'Show the unpaid ones' },
  { label: 'Remind the suppliers' },
  { label: 'Not now' },
];

export default defineDocs([
  {
    name: 'TexoThread',
    category: 'AI chat',
    summary:
      'The messages of a texting-style assistant chat: close together within one sender, further apart when the sender changes.',
    do: [
      'Pass `TexoBubbles` and `TexoTyping` as children, oldest first.',
      'Use it for a personal assistant that talks in short messages; use `TexoChat` for long, markdown-heavy answers.',
    ],
    dont: ['Do not add your own spacing between messages; the thread sets it.'],
    layout: 'block',
    examples: {
      'Order status': () => (
        <TexoThread>
          <TexoBubbles
            from="user"
            bubbles={['Where is the Acme Supply order?']}
          />
          <TexoBubbles
            from="assistant"
            bubbles={[
              'Order **PO-1042** shipped on Tuesday.',
              'It is due at the West warehouse on Friday.',
            ]}
            footer="Just now"
          />
        </TexoThread>
      ),
    },
  },
  {
    name: 'TexoBubbles',
    category: 'AI chat',
    summary:
      'One chat message as a run of short bubbles from one sender, with optional cards under it.',
    do: [
      'Give one string per bubble; assistant bubbles render markdown, user bubbles plain text.',
      'Put a `TexoDataView`, `TexoQuestion`, `TexoActionCard` or `TexoWorkCard` in `children` so it belongs to the message.',
      'Put a `TexoActivityTree` of what the assistant did in `activity`; it sits above the bubbles.',
      'Set `streaming` while the last bubble is still arriving and `entering` for messages that arrive live (`useTexoEntrances`).',
    ],
    dont: [
      'Do not put several turns of one sender in one bubble; split them into bubbles.',
    ],
    layout: 'block',
    examples: {
      'Assistant reply with a footer': () => (
        <TexoThread>
          <TexoBubbles
            from="assistant"
            bubbles={[
              'Three invoices are overdue.',
              'The oldest is **INV-2031** from Northwind Traders, 12 days late.',
            ]}
            footer="Seen 9:41 AM"
          />
        </TexoThread>
      ),
      'With a data card': () => (
        <TexoThread>
          <TexoBubbles from="user" bubbles={['What do we owe Acme Supply?']} />
          <TexoBubbles
            from="assistant"
            bubbles={['You owe Acme Supply this much right now.']}
          >
            <TexoDataView
              data={{
                kind: 'stat',
                label: 'Open balance',
                value: 4820.5,
                format: 'currency',
              }}
            />
          </TexoBubbles>
        </TexoThread>
      ),
    },
  },
  {
    name: 'TexoTyping',
    category: 'AI chat',
    summary: 'Three dots in a bubble while the assistant works on a reply.',
    do: [
      'Show it as the last child of `TexoThread` from sending until the reply starts to arrive, then replace it with the bubbles.',
    ],
    dont: ['Do not show it next to a streaming reply; the text is the signal.'],
    layout: 'block',
    examples: {
      'Waiting for a reply': () => (
        <TexoThread>
          <TexoBubbles
            from="user"
            bubbles={['Which orders are still unshipped?']}
          />
          <TexoTyping />
        </TexoThread>
      ),
    },
  },
  {
    name: 'TexoReplyChips',
    category: 'AI chat',
    summary:
      'Tappable answers under the newest assistant message; a tap is sent like a typed message.',
    do: [
      'Offer two to four short replies (24 characters or fewer) and only under the last message.',
      'Pass `disabled` while the assistant is answering.',
      'Every reply needs a `label`; extra fields on a reply come back in `onSelect`.',
    ],
    dont: [
      'Do not use them for open questions; use `TexoQuestion` for a choice that blocks the work.',
    ],
    layout: 'block',
    examples: {
      'Next steps': () => {
        const [sent, setSent] = useState<string | null>(null);
        return (
          <BaseStack gap="sm">
            <TexoThread>
              <TexoBubbles
                from="assistant"
                bubbles={['Five supplier invoices are unpaid.']}
              />
              {sent && <TexoBubbles from="user" bubbles={[sent]} />}
            </TexoThread>
            {!sent && (
              <TexoReplyChips
                replies={followUps}
                onSelect={(reply) => setSent(reply.label)}
              />
            )}
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'TexoPageLink',
    category: 'AI chat',
    summary: 'A page link under an assistant reply.',
    do: [
      "Label it with the page's title: `Open <title>`.",
      'Pass `onOpen` in an app that routes on the client, so a plain click opens the page in place; a modified click still opens a new tab.',
      'Put it inside the message it belongs to, after its bubbles and cards.',
    ],
    dont: [
      'Do not use it for actions (publish, retry); use `TexoReplyChips` or a card button.',
    ],
    layout: 'block',
    examples: {
      'After a change': () => {
        const [opened, setOpened] = useState<string | null>(null);
        return (
          <TexoThread>
            <TexoBubbles
              from="assistant"
              bubbles={['Made the Top suppliers page.']}
            >
              <TexoPageLink
                label="Open Top suppliers"
                href="/top-suppliers"
                onOpen={setOpened}
              />
            </TexoBubbles>
            {opened && (
              <BaseText size="xs" c="dimmed">
                Opened {opened}
              </BaseText>
            )}
          </TexoThread>
        );
      },
    },
  },
  {
    name: 'useTexoEntrances',
    category: 'AI chat',
    summary:
      'Which message ids arrived after the chat first showed messages, so only live messages play an entrance and loaded history does not.',
    do: [
      'Pass every message id in order on each render; give `TexoBubbles` `entering` when its id is in the returned set.',
    ],
    dont: ['Do not build the id list from only the newest message.'],
    layout: 'block',
    examples: {
      'Entrance for new messages': () => {
        const [texts, setTexts] = useState([
          'Is the Northline invoice paid?',
          'Yes, it was paid on December 3.',
        ]);
        const ids = texts.map((_, i) => `m${i}`);
        const entering = useTexoEntrances(ids);
        return (
          <BaseStack gap="sm" align="flex-start">
            <TexoThread>
              {texts.map((text, i) => (
                <TexoBubbles
                  key={ids[i]}
                  from={i % 2 === 0 ? 'user' : 'assistant'}
                  bubbles={[text]}
                  entering={entering.has(ids[i])}
                />
              ))}
            </TexoThread>
            <BaseButton
              size="xs"
              variant="light"
              onClick={() =>
                setTexts([
                  ...texts,
                  texts.length % 2 === 0
                    ? 'And the Acme Supply one?'
                    : 'Not yet, it is due Friday.',
                ])
              }
            >
              Add a message
            </BaseButton>
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'TexoQuestion',
    category: 'AI chat',
    summary:
      'A clarifying question with tap-to-answer options, pinned above the input until answered; another answer is typed in that input.',
    do: [
      'Put it directly above the prompt input while it is open; remove it once answered.',
      'Give two to four options; keys 1 to 4 pick them. Add a one-line `description` when options are close.',
      '`onAnswer` receives the option label; a typed message answers it too, so the prompt input is the one text field.',
      'Pass `disabled` while the answer is sent.',
    ],
    dont: [
      'Do not ask more than one question at a time.',
      'Do not add a second text field for the answer.',
    ],
    layout: 'block',
    examples: {
      'Which supplier': () => {
        const [answer, setAnswer] = useState<string | null>(null);
        return answer ? (
          <BaseText size="sm">You answered: {answer}</BaseText>
        ) : (
          <TexoQuestion
            question="Which supplier should I reorder from?"
            options={[
              {
                label: 'Acme Supply',
                description: 'Cheapest, delivers in 5 days',
              },
              {
                label: 'Northwind Traders',
                description: 'Delivers in 2 days',
              },
              { label: 'Northline' },
            ]}
            onAnswer={setAnswer}
          />
        );
      },
      'Custom header': () => (
        <TexoQuestion
          header="Before I send it"
          question="Who should get the payment reminder?"
          options={[{ label: 'All suppliers' }, { label: 'Overdue only' }]}
          onAnswer={() => {}}
        />
      ),
    },
  },
  {
    name: 'TexoWorkCard',
    category: 'AI chat',
    summary:
      'A compact live card for work the assistant started: one line with its state, the steps it took, and rounds on demand.',
    do: [
      'Set `state` to `working`, `waiting` (needs the person), `done` or `failed`; `status` is the one line beside it.',
      'Pass a `TexoActivityTree` of the real steps as `activity`; pass `rounds` (newest last) for a draft that was revised, and `onBack` to return to an earlier one while `waiting`.',
      'When it failed, say why once in `status` in plain words; pass the technical error as `details` (shown behind a closed Details disclosure).',
    ],
    dont: ['Do not use it to confirm a record change; use `TexoActionCard`.'],
    layout: 'block',
    examples: {
      'Building a page': () => (
        <TexoWorkCard
          title="Add an overdue invoices chart to Overview"
          status="Building it"
          state="working"
          activity={
            <TexoActivityTree
              live
              parts={[
                {
                  type: 'tool-spec',
                  toolCallId: 'spec',
                  state: 'output-available',
                  title: 'the Overview page spec',
                  input: 'root = Section("Overdue invoices", [chart])',
                  output: '1 line',
                },
                {
                  type: 'tool-check',
                  toolCallId: 'page',
                  state: 'input-available',
                  title: 'the Overview page in a browser',
                },
              ]}
            />
          }
        />
      ),
      Failed: () => (
        <TexoWorkCard
          title="Add a techs page"
          status="I couldn't make that change: the Techs page used code the app doesn't allow."
          state="failed"
          details={
            'Layer guard: "window" is not allowed in users/iowa/Techs.tsx'
          }
        />
      ),
      'Draft with rounds': () => {
        const [round, setRound] = useState(3);
        const rounds = [
          {
            n: 1,
            prompt: 'Show overdue invoices',
            summary: 'Added a table of overdue invoices',
          },
          {
            n: 2,
            prompt: 'Make it a chart',
            summary: 'Turned the table into a bar chart',
          },
          {
            n: 3,
            prompt: 'Group by supplier',
            summary: 'Grouped the bars by supplier',
          },
        ].slice(0, round);
        return (
          <TexoWorkCard
            title="Overdue invoices on Overview"
            status="Ready to compare"
            state="waiting"
            rounds={rounds}
            onBack={(n) => setRound(n)}
          />
        );
      },
    },
  },
  {
    name: 'TexoActionCard',
    category: 'AI chat',
    summary:
      'A record change the assistant proposes, shown field by field with Confirm and Cancel.',
    do: [
      'Show `changes` as exactly what will be written: `from` is the value now, `to` the value after.',
      'Drive `state` from the outcome: `proposed`, then `done`, `cancelled` or `failed` (with `error`).',
      'Name the record in `record`; leave it out for a new record.',
    ],
    dont: [
      'Do not write the change before `onConfirm`; the card only proposes it.',
    ],
    layout: 'block',
    examples: {
      'Update an order': () => {
        const [state, setState] = useState<
          'proposed' | 'done' | 'cancelled' | 'failed'
        >('proposed');
        return (
          <TexoActionCard
            title="Mark order PO-1042 as received"
            record="Order PO-1042"
            changes={[
              { field: 'status', from: 'Shipped', to: 'Received' },
              {
                field: 'received_units',
                label: 'Units received',
                from: 0,
                to: 120,
              },
            ]}
            state={state}
            onConfirm={() => setState('done')}
            onCancel={() => setState('cancelled')}
          />
        );
      },
      'Failed change': () => (
        <TexoActionCard
          title="Raise Northwind Traders' credit limit"
          record="Northwind Traders"
          changes={[{ field: 'credit_limit', from: 5000, to: 8000 }]}
          state="failed"
          error="The account is on hold."
          onConfirm={() => {}}
          onCancel={() => {}}
        />
      ),
    },
  },
  {
    name: 'TexoDataView',
    category: 'AI chat',
    summary:
      'A small view of real rows inside a chat reply: a compact table, one number, or a bar or line chart.',
    do: [
      'Pick the `kind` that answers the question: `stat` for one number, `table` for rows, `chart` for a trend or comparison.',
      'Set a `format` per column (`currency`, `number`, `percent`, `date`, `text`); for a table that is cut short pass `total` so it says how many matched.',
      'Put it in the `children` of a `TexoBubbles` message.',
    ],
    dont: ['Do not use it for full pages of data; link to the page instead.'],
    layout: 'block',
    examples: {
      'Table of invoices': () => (
        <TexoDataView
          data={{
            kind: 'table',
            columns: [
              { key: 'supplier', label: 'Supplier' },
              { key: 'due', label: 'Due', format: 'date' },
              { key: 'amount', label: 'Amount', format: 'currency' },
            ],
            rows: [
              { supplier: 'Acme Supply', due: '2026-12-01', amount: 1240.5 },
              {
                supplier: 'Northwind Traders',
                due: '2026-12-05',
                amount: 880,
              },
              { supplier: 'Northline', due: '2026-12-09', amount: 230 },
            ],
            total: 11,
          }}
        />
      ),
      'Spend by month': () => (
        <TexoDataView
          data={{
            kind: 'chart',
            type: 'bar',
            x: { key: 'month', label: 'Month' },
            series: [{ key: 'spend', label: 'Spend', format: 'currency' }],
            rows: [
              { month: 'Oct', spend: 6200 },
              { month: 'Nov', spend: 6900 },
              { month: 'Dec', spend: 8140 },
            ],
          }}
        />
      ),
    },
  },
]);
