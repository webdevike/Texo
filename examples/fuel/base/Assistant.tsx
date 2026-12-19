// The Ask AI chat: this user's personal assistant. The platform's panel renders this page with AssistantProps (the
// platform's layer-guide.md, "The Ask AI chat"); a user's layer can replace it with users/<id>/Assistant.tsx.
import { IconSparkles } from '@tabler/icons-react';
import {
  TexoActionCard,
  TexoActivityTree,
  TexoBubbles,
  TexoChat,
  TexoDataView,
  TexoPageLink,
  TexoPromptInput,
  TexoQuestion,
  TexoReplyChips,
  TexoSuggestion,
  TexoThread,
  TexoWorkCard,
  useTexoEntrances,
  type TexoWorkState,
} from '@texo/ai-elements';
import { BaseStack, BaseText, BaseThemeIcon, TexoSpec } from '@texo/ui';
import { useNavigate, useRows, useSum } from '@fuel/api';
import type {
  AssistantActivity,
  AssistantChange,
  AssistantProps,
} from '@fuel/api';

/** The data a page spec drawing on a work card reads (the viewer's scope, as on the page). */
const specData = { useRows, useSum, useNavigate };
/** The card has no page state: slot params as the pages open (`$range`: Overview's 30 days). */
const specParams = { range: 30 };

const workState = (change: AssistantChange): TexoWorkState =>
  change.state === 'preview'
    ? 'waiting'
    : change.state === 'failed'
      ? 'failed'
      : ['live', 'discarded'].includes(change.state)
        ? 'done'
        : 'working';

/** What the assistant or the builder did (its thinking, queries, checks), live while it works. */
const activityTree = (activity: AssistantActivity | null | undefined) =>
  activity && (
    <TexoActivityTree
      parts={activity.parts}
      live={activity.live}
      seconds={activity.seconds}
    />
  );

export default function Assistant({
  name,
  messages,
  thinking,
  question,
  suggestions,
  send,
  reply,
  back,
  open,
  confirm,
  cancel,
}: AssistantProps) {
  const entering = useTexoEntrances(messages.map((m) => m.id));
  const last = messages.at(-1);
  // A reply shows its live activity once the turn started; before that, a live row stands in for it.
  const working = messages.some((m) => m.activity?.live);
  // A change's card shows once, on the newest message about it.
  const cardOn = new Map(
    messages.flatMap((m) => (m.change ? [[m.change.id, m.id]] : [])),
  );
  return (
    <TexoChat
      empty={
        <BaseStack align="center" gap="md">
          <BaseThemeIcon variant="light" size="xl" radius="xl">
            <IconSparkles size={24} />
          </BaseThemeIcon>
          <BaseStack align="center" gap="2xs">
            <BaseText fw={600}>Hi, I'm {name}</BaseText>
            <BaseText size="sm" c="dimmed" ta="center">
              Ask me about your fuel spend, change a record, or reshape your
              app. Nothing changes until you say so.
            </BaseText>
          </BaseStack>
          <TexoSuggestion
            wrap
            suggestions={suggestions}
            onSelect={send}
            disabled={thinking}
          />
        </BaseStack>
      }
      input={
        <BaseStack gap={0}>
          {question && (
            <TexoQuestion
              question={question.text}
              options={question.options}
              onAnswer={send}
              disabled={thinking}
            />
          )}
          <TexoPromptInput
            label={`Message ${name}`}
            status={thinking ? 'submitted' : 'ready'}
            placeholder={question ? 'Type your own answer' : `Message ${name}`}
            onSubmit={({ text }) => send(text)}
          />
        </BaseStack>
      }
    >
      {messages.length > 0 && (
        <TexoThread>
          {messages.map((message) => {
            const bubbles =
              message.question && !message.bubbles.length
                ? [message.question.text]
                : message.bubbles;
            const change = message.change;
            const action = message.action;
            return (
              <TexoBubbles
                key={message.id}
                from={message.role}
                bubbles={message.role === 'user' ? [message.text] : bubbles}
                entering={entering.has(message.id)}
                streaming={message.streaming}
                activity={activityTree(message.activity)}
              >
                {message.data && <TexoDataView data={message.data} />}
                {action && (
                  <TexoActionCard
                    title={action.title}
                    record={
                      action.record
                        ? `${action.table} #${action.record}`
                        : `New ${action.table} record`
                    }
                    changes={action.changes}
                    state={action.state}
                    error={action.error}
                    onConfirm={() => confirm(action.id)}
                    onCancel={() => cancel(action.id)}
                  />
                )}
                {change && cardOn.get(change.id) === message.id && (
                  <TexoWorkCard
                    title={change.prompt}
                    status={change.status}
                    state={workState(change)}
                    activity={activityTree(change.activity)}
                    rounds={change.rounds}
                    onBack={back}
                    details={change.details ?? undefined}
                    preview={
                      change.spec ? (
                        <TexoSpec
                          spec={change.spec}
                          streaming
                          data={specData}
                          params={specParams}
                        />
                      ) : undefined
                    }
                  />
                )}
                {message.link && (
                  <TexoPageLink
                    label={message.link.label}
                    href={message.link.to}
                    onOpen={open}
                  />
                )}
                {message === last && !thinking && message.replies && (
                  <TexoReplyChips replies={message.replies} onSelect={reply} />
                )}
              </TexoBubbles>
            );
          })}
          {thinking && !working && !last?.streaming && (
            <TexoBubbles
              from="assistant"
              bubbles={[]}
              activity={<TexoActivityTree parts={[]} live />}
            />
          )}
        </TexoThread>
      )}
    </TexoChat>
  );
}
