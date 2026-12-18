import {
  IconRefresh,
  IconSparkles,
  IconThumbDown,
  IconThumbUp,
} from '@tabler/icons-react';
import {
  BaseAvatar,
  BaseButton,
  BaseStack,
  BaseText,
  BaseTitle,
  useBaseInterval,
} from '@texo/ui';
import {
  TexoChat,
  TexoCheckpoint,
  TexoContext,
  TexoMessage,
  TexoMessageGroup,
  TexoMessageScroller,
  TexoModelSelector,
  TexoPromptInput,
  TexoSuggestion,
  type TexoChatStatus,
  type TexoMessageFrom,
} from '@texo/ai-elements';
import { useState } from 'react';

import { defineDocs } from './define';

const overspendQuestion = 'Why did invoice totals jump last week?';

const overspendReply = `Spend rose **$1,240 (18%)** week over week. Most of it is price, not volume:

- **Acme Supply** on West charged $0.48 over list price on 5 orders ($301.20).
- ACC-03 was invoiced twice on Dec 11; the second invoice was 38 units.
- Units were flat at 4,310, so order volume did not change.

I can flag the Acme Supply orders for a refund request.`;

const threadStart: { id: number; from: TexoMessageFrom; text: string }[] = [
  { id: 1, from: 'user', text: overspendQuestion },
  { id: 2, from: 'assistant', text: overspendReply },
];

const invoiceSuggestions = [
  'Which accounts overspent?',
  'Compare suppliers this month',
  'Draft a refund request to Acme Supply',
];

const models = [
  {
    id: 'gpt-5',
    name: 'GPT-5',
    description: 'Best for audits across many suppliers',
    provider: 'OpenAI',
  },
  {
    id: 'gpt-5-mini',
    name: 'GPT-5 mini',
    description: 'Fast answers about one account',
    provider: 'OpenAI',
  },
  {
    id: 'claude-sonnet-4-5',
    name: 'Claude Sonnet 4.5',
    description: 'Careful with contracts and policies',
    provider: 'Anthropic',
  },
];

const efforts = [
  { id: 'low', name: 'Low', description: 'Quick lookups' },
  { id: 'medium', name: 'Medium', description: 'Most questions' },
  { id: 'high', name: 'High', description: 'Month-end audits' },
];

const longThread = [
  'Which suppliers charged over list price in December?',
  'Three of eleven: **Acme Supply** ($301.20 over), **Northwind Traders** ($88.40) and **Northline** ($23.00). Everyone else stayed within the 5 cent policy limit.',
  'Show Acme Supply by warehouse.',
  '| Warehouse | Orders | Over list price |\n| :--- | ---: | ---: |\n| West warehouse | 5 | $301.20 |\n| East hub | 2 | $0.00 |',
  'Is that a contract breach?',
  'Yes. The Acme Supply contract caps the markup at **$0.10 per unit** (section 4.2). All five West orders went over it, so the overcharge is refundable.',
];

const streamedReply =
  'ACC-03 was invoiced for 38 units at 9:12 PM, two hours after a full order from the same warehouse. The credit limit allows 40 units and the account placed 61 units in between, so at most 10 more fit. Treat it as a likely duplicate order: put the account on hold, ask the sales rep for the purchase order and compare the shipment record if the warehouse has one.';

export default defineDocs([
  {
    name: 'TexoChat',
    category: 'AI chat',
    summary:
      'A chat with the agent: the thread in a message scroller with the prompt input docked under it.',
    do: [
      'Give it a fixed `h` (or a parent with a height) so the thread scrolls and the input stays docked.',
      'Pass the turns as children, an `input` (a `TexoPromptInput`, with `TexoSuggestion` above it) and an `empty` state for a new chat.',
      'Map AI SDK `useChat` messages to `TexoMessage`s; pass its `status` and `stop` to the prompt input.',
    ],
    dont: ['Do not wrap the thread in a card; the chat is the surface.'],
    layout: 'block',
    examples: {
      'Invoice audit thread': () => {
        const [messages, setMessages] = useState(threadStart);
        return (
          <TexoChat
            h={420}
            input={
              <TexoPromptInput
                placeholder="Ask about order spend"
                onSubmit={({ text }) =>
                  setMessages([
                    ...messages,
                    { id: messages.length + 1, from: 'user', text },
                  ])
                }
              />
            }
          >
            {messages.map((message) => (
              <TexoMessage
                key={message.id}
                from={message.from}
                text={message.text}
                copy={message.from === 'assistant'}
              />
            ))}
          </TexoChat>
        );
      },
      'New chat': () => {
        const [messages, setMessages] = useState<string[]>([]);
        return (
          <TexoChat
            h={320}
            empty={
              <BaseStack gap="md" align="center">
                <BaseStack gap="2xs" align="center">
                  <BaseTitle order={4}>Ask the invoice auditor</BaseTitle>
                  <BaseText size="sm" c="dimmed">
                    Questions about orders, suppliers and credit terms.
                  </BaseText>
                </BaseStack>
                <TexoSuggestion
                  wrap
                  suggestions={invoiceSuggestions}
                  onSelect={(text) => setMessages([...messages, text])}
                />
              </BaseStack>
            }
            input={
              <TexoPromptInput
                placeholder="Ask about order spend"
                onSubmit={({ text }) => setMessages([...messages, text])}
              />
            }
          >
            {messages.map((text, index) => (
              <TexoMessage key={index} from="user" text={text} />
            ))}
          </TexoChat>
        );
      },
    },
  },
  {
    name: 'TexoMessage',
    category: 'AI chat',
    summary:
      'One chat turn: the person as a bubble on the right, the agent as markdown across the width.',
    do: [
      'Pass the text as `text`: markdown for the assistant (set `streaming` while it arrives), plain text for the person.',
      'Put agent steps (`TexoTrace`) or attachments in `children`; they show above the text.',
      'Add `copy` and `actions` (retry, good or bad response) under assistant turns; give toggles `active`.',
    ],
    dont: ['Do not put assistant replies in a bubble or a card.'],
    layout: 'block',
    examples: {
      Turn: () => (
        <BaseStack gap="lg">
          <TexoMessage from="user" text={overspendQuestion} />
          <TexoMessage
            from="assistant"
            text={overspendReply}
            copy
            actions={[
              {
                label: 'Good response',
                icon: <IconThumbUp size={16} />,
                active: true,
              },
              { label: 'Bad response', icon: <IconThumbDown size={16} /> },
              { label: 'Retry', icon: <IconRefresh size={16} /> },
            ]}
          />
        </BaseStack>
      ),
      'Avatar and header': () => (
        <TexoMessage
          from="assistant"
          avatar={
            <BaseAvatar size="sm" color="primary" radius="xl">
              <IconSparkles size={16} />
            </BaseAvatar>
          }
          header="Invoice auditor, 9:41 AM"
          text="ACC-03 was invoiced for **38 units** two hours after a full order. Want me to put its account on hold?"
        />
      ),
    },
  },
  {
    name: 'TexoMessageGroup',
    category: 'AI chat',
    summary:
      'Consecutive turns from one sender, set closer together than separate turns.',
    do: [
      'Group messages the same person sent in a row; put a `footer` status on the last one.',
    ],
    layout: 'block',
    examples: {
      'Two in a row': () => (
        <TexoMessageGroup>
          <TexoMessage from="user" text="Check ACC-03 for Dec 11." />
          <TexoMessage
            from="user"
            text="And the purchase order it used with Acme Supply."
            footer="Delivered"
          />
        </TexoMessageGroup>
      ),
    },
  },
  {
    name: 'TexoMessageScroller',
    category: 'AI chat',
    summary:
      "A transcript viewport that follows a streaming reply and keeps the reader's place when they scroll up.",
    do: [
      'Set `h` (or `mah`); it opens at the latest turn and shows Scroll to end when the reader is away from it.',
      'Use `TexoMessage` for turns: a new `from="user"` turn scrolls to the end on its own.',
      'Use the `ref` (`scrollToEnd`, `scrollToStart`) for your own jump controls.',
    ],
    dont: [
      'Do not scroll to the end yourself on every token; the scroller follows only while the reader is at the end.',
    ],
    layout: 'block',
    examples: {
      'Streaming reply': () => {
        const [shown, setShown] = useState(0);
        const words = streamedReply.split(' ');
        const interval = useBaseInterval(() => {
          if (shown >= words.length) interval.stop();
          else setShown(shown + 1);
        }, 60);
        return (
          <BaseStack gap="sm">
            <TexoMessageScroller h={300}>
              {longThread.map((text, index) => (
                <TexoMessage
                  key={index}
                  from={index % 2 ? 'assistant' : 'user'}
                  text={text}
                />
              ))}
              <TexoMessage from="user" text="Anything odd with ACC-03?" />
              {shown > 0 && (
                <TexoMessage
                  from="assistant"
                  text={words.slice(0, shown).join(' ')}
                  streaming={shown < words.length}
                />
              )}
            </TexoMessageScroller>
            <BaseButton
              variant="default"
              leftSection={<IconRefresh size={16} />}
              onClick={() => {
                setShown(0);
                interval.start();
              }}
              disabled={interval.active}
              w="fit-content"
            >
              Stream the reply
            </BaseButton>
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'TexoPromptInput',
    category: 'AI chat',
    summary:
      'The message field for the agent: growing text, file chips, tools and send that turns into stop.',
    do: [
      'Pass the AI SDK `useChat` `status` and `stop` as `status` and `onStop`; send `{ text, files }` from `onSubmit`.',
      'Put a `TexoModelSelector` and a `TexoContext` in `tools`.',
      'Turn on `allowAttachments` (with `accept`) only when the agent reads files.',
    ],
    dont: [
      'Do not add a separate send button or a Stop button next to it; the field has both.',
    ],
    layout: 'block',
    examples: {
      'With tools': () => {
        const [status, setStatus] = useState<TexoChatStatus>('ready');
        const [model, setModel] = useState('gpt-5');
        const [effort, setEffort] = useState('medium');
        return (
          <TexoPromptInput
            placeholder="Ask about order spend"
            status={status}
            onSubmit={() => setStatus('streaming')}
            onStop={() => setStatus('ready')}
            allowAttachments
            accept=".csv,.pdf,image/*"
            tools={
              <>
                <TexoModelSelector
                  models={models}
                  model={model}
                  onModelChange={setModel}
                  efforts={efforts}
                  effort={effort}
                  onEffortChange={setEffort}
                />
                <TexoContext usedTokens={12400} maxTokens={200000} />
              </>
            }
          />
        );
      },
      'With attachments': () => {
        const [files, setFiles] = useState(() => [
          new File(['date,account,units'], 'invoice-orders-dec-8.csv', {
            type: 'text/csv',
          }),
          new File(['%PDF'], 'acme-supply-contract.pdf', {
            type: 'application/pdf',
          }),
        ]);
        const [text, setText] = useState(
          'Check these orders against the contract markup.',
        );
        return (
          <TexoPromptInput
            allowAttachments
            accept=".csv,.pdf"
            attachments={files}
            onAttachmentsChange={setFiles}
            value={text}
            onChange={setText}
            onSubmit={() => undefined}
          />
        );
      },
    },
  },
  {
    name: 'TexoSuggestion',
    category: 'AI chat',
    summary:
      'A row of one-click prompts for the agent, above the prompt input or in an empty chat.',
    do: [
      'Write each prompt as the person would type it; it is sent as written.',
      'Keep it to three or four; set `wrap` in an empty state, leave it scrolling above the input.',
    ],
    layout: 'block',
    examples: {
      Prompts: () => {
        const [sent, setSent] = useState('');
        return (
          <BaseStack gap="xs">
            <TexoSuggestion
              suggestions={invoiceSuggestions}
              onSelect={setSent}
            />
            {sent && (
              <BaseText size="sm" c="dimmed">
                Sent: {sent}
              </BaseText>
            )}
          </BaseStack>
        );
      },
    },
  },
  {
    name: 'TexoModelSelector',
    category: 'AI chat',
    summary:
      "Two compact menus that pick the agent's model and how hard it thinks (effort).",
    do: [
      'Put it in `TexoPromptInput` `tools`.',
      'Send the ids with the message (`sendMessage({ text }, { body: { model, effort } })`).',
      'Give models a `provider` to group them and a one-line `description`.',
    ],
    examples: {
      'Model and effort': () => {
        const [model, setModel] = useState('gpt-5');
        const [effort, setEffort] = useState('medium');
        return (
          <TexoModelSelector
            models={models}
            model={model}
            onModelChange={setModel}
            efforts={efforts}
            effort={effort}
            onEffortChange={setEffort}
          />
        );
      },
    },
  },
  {
    name: 'TexoContext',
    category: 'AI chat',
    summary:
      'How much of the context window a chat uses: a ring and percent that open a token and cost card.',
    do: [
      "Pass `usage` from the AI SDK message metadata and the model's window as `maxTokens`.",
      'Put it in `TexoPromptInput` `tools`; it turns orange at 75% and red at 90%.',
    ],
    examples: {
      Usage: () => (
        <TexoContext
          usedTokens={12400}
          maxTokens={200000}
          usage={{
            inputTokens: 9800,
            outputTokens: 1620,
            reasoningTokens: 980,
            cachedInputTokens: 6200,
          }}
          cost={0.0421}
        />
      ),
      'Nearly full': () => (
        <TexoContext
          usedTokens={184000}
          maxTokens={200000}
          usage={{ inputTokens: 171000, outputTokens: 13000 }}
          cost={1.86}
        />
      ),
    },
  },
  {
    name: 'TexoCheckpoint',
    category: 'AI chat',
    summary:
      'A point in the chat the person can return to: a divider with a label and Restore.',
    do: [
      'Put it after the turn it saves; `onRestore` keeps that turn and drops every later one.',
      'Explain what Restore does in `tooltip`.',
    ],
    layout: 'block',
    examples: {
      'In a thread': () => {
        const [restored, setRestored] = useState(false);
        return (
          <BaseStack gap="lg">
            <TexoMessage
              from="assistant"
              text="Drafted the refund request to **Acme Supply** for $301.20."
            />
            <TexoCheckpoint
              label="Refund request drafted"
              time="2:14 PM"
              onRestore={() => setRestored(true)}
              tooltip="Go back to this point and remove the later messages"
            />
            {!restored && (
              <TexoMessage
                from="user"
                text="Make the tone firmer and cite section 4.2."
              />
            )}
          </BaseStack>
        );
      },
    },
  },
]);
