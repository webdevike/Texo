// The Ask AI chat: how a person asks for changes to their app. The platform's panel renders this page with
// AssistantProps (the platform's layer-guide.md, "The Ask AI chat"); a user's layer can replace it with users/<id>/Assistant.tsx.
import { IconRocket, IconSparkles } from '@tabler/icons-react';
import {
  TexoChat,
  TexoConfirmation,
  TexoMessage,
  TexoPlan,
  TexoPromptInput,
  TexoSuggestion,
} from '@texo/ai-elements';
import { BaseStack, BaseText, BaseThemeIcon } from '@texo/ui';
import type { AssistantMessage, AssistantProps, ChangeState } from '@fuel/api';

const working: ChangeState[] = ['queued', 'editing', 'approved', 'publishing'];
const reviewed: ChangeState[] = [
  'preview',
  'approved',
  'publishing',
  'live',
  'discarded',
];
const planTitle: Record<ChangeState, string> = {
  queued: 'Making your change',
  editing: 'Making your change',
  preview: 'Made your change',
  approved: 'Publishing your change',
  publishing: 'Publishing your change',
  live: 'Published your change',
  failed: 'Change failed',
  discarded: 'Discarded your change',
};

function Reply({
  message,
  publish,
  discard,
}: {
  message: AssistantMessage;
  publish(): void;
  discard(): void;
}) {
  const change = message.change;
  if (!change) return <TexoMessage from="assistant" text={message.text} />;
  const running = working.includes(change.state);
  return (
    <TexoMessage from="assistant" text={message.text}>
      <TexoPlan
        title={planTitle[change.state]}
        streaming={running}
        defaultOpen={running || change.state === 'failed'}
        steps={change.steps.map((step) => ({
          id: step.id,
          title: step.title,
          status: step.status,
          description: step.detail,
        }))}
      />
      {reviewed.includes(change.state) && (
        <TexoConfirmation
          title="Publish this change?"
          icon={<IconRocket size={18} />}
          approveLabel="Publish"
          denyLabel="Discard"
          onApprove={publish}
          onDeny={discard}
          state={
            change.state === 'preview'
              ? 'requested'
              : change.state === 'discarded'
                ? 'denied'
                : 'approved'
          }
        />
      )}
    </TexoMessage>
  );
}

export default function Assistant({
  messages,
  job,
  suggestions,
  send,
  publish,
  discard,
}: AssistantProps) {
  const busy = !!job && working.includes(job.state);
  const reviewing = job?.state === 'preview';
  return (
    <TexoChat
      empty={
        <BaseStack align="center" gap="md">
          <BaseThemeIcon variant="light" size="xl" radius="xl">
            <IconSparkles size={24} />
          </BaseThemeIcon>
          <BaseStack align="center" gap="2xs">
            <BaseText fw={600}>Ask for a change to your app</BaseText>
            <BaseText size="sm" c="dimmed">
              Say what you want to see. You get a new version to compare before
              anything is published.
            </BaseText>
          </BaseStack>
          <TexoSuggestion
            wrap
            suggestions={suggestions}
            onSelect={send}
            disabled={!!job}
          />
        </BaseStack>
      }
      input={
        <TexoPromptInput
          label="Ask for a change"
          status={busy ? 'submitted' : 'ready'}
          disabled={reviewing}
          placeholder={
            reviewing
              ? 'Publish or discard this change first'
              : busy
                ? 'Working on your change'
                : 'Ask for a change'
          }
          onSubmit={({ text }) => send(text)}
        />
      }
    >
      {messages.map((message) =>
        message.role === 'user' ? (
          <TexoMessage key={message.id} from="user" text={message.text} />
        ) : (
          <Reply
            key={message.id}
            message={message}
            publish={publish}
            discard={discard}
          />
        ),
      )}
    </TexoChat>
  );
}
