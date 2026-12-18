import { IconFile, IconTool } from '@tabler/icons-react';
import {
  BaseAnchor,
  BaseGroup,
  BaseImage,
  BasePaper,
  BaseStack,
  BaseText,
} from '@texo/ui';
import { TexoStreamingMarkdown } from '@texo/markdown';
import type { ReactNode } from 'react';

import { TexoSources } from './references';
import {
  TexoConfirmation,
  TexoReasoning,
  TexoTool,
  type TexoApprovalResponse,
} from './steps';
import { TexoTrace } from './trace';
import {
  getTexoToolStatus,
  groupTexoMessageParts,
  isReasoningPart,
  type TexoFilePart,
  type TexoToolPart,
  type TexoUIMessage,
} from './ui-message';

export interface TexoMessagePartsProps {
  /** A `UIMessage` from AI SDK `useChat` (or any message with the same parts). */
  message: TexoUIMessage;
  /** This message is still streaming: `status === 'streaming'` for the last message. */
  streaming?: boolean;
  /** Answers a tool approval; pass AI SDK `addToolApprovalResponse`. */
  onToolApproval?: (response: TexoApprovalResponse) => void;
  /** Renders a tool part yourself (a chart for `tool-getWeather`); return undefined for the default `TexoTool`. */
  renderTool?: (part: TexoToolPart) => ReactNode;
  /** Tools that run in the browser, so a call without output after the stream waits instead of failing. */
  clientTools?: string[];
}

function FileChip({ part }: { part: TexoFilePart }) {
  if (part.mediaType.startsWith('image/')) {
    return (
      <BaseImage
        src={part.url}
        alt={part.filename ?? 'Attached image'}
        h={120}
        w="auto"
        maw="100%"
        radius="md"
      />
    );
  }
  return (
    <BasePaper withBorder radius="md" px="sm" py="2xs">
      <BaseGroup gap="xs" wrap="nowrap">
        <IconFile size={16} />
        <BaseAnchor
          href={part.url}
          target="_blank"
          rel="noopener noreferrer"
          size="sm"
          truncate
          maw={240}
        >
          {part.filename ?? part.mediaType}
        </BaseAnchor>
      </BaseGroup>
    </BasePaper>
  );
}

/**
 * Renders a chat message's parts in order with the Texo AI elements: text as streaming markdown,
 * reasoning and tool calls as one trace, tool approvals as confirmations, files as attachments and
 * sources as one list after the reply.
 */
export function TexoMessageParts({
  message,
  streaming = false,
  onToolApproval,
  renderTool,
  clientTools,
}: TexoMessagePartsProps) {
  const segments = groupTexoMessageParts(message);
  const lastText = segments.findLast((s) => s.kind === 'text');
  return (
    <BaseStack gap="sm" data-message-parts>
      {segments.map((segment) => {
        switch (segment.kind) {
          case 'text':
            return (
              <TexoStreamingMarkdown
                key={segment.index}
                streaming={
                  streaming &&
                  segment === lastText &&
                  segment.part.state !== 'done'
                }
              >
                {segment.part.text}
              </TexoStreamingMarkdown>
            );
          case 'steps': {
            const lines: ReactNode[] = [];
            const approvals: ReactNode[] = [];
            segment.parts.forEach((part, i) => {
              const key = `${segment.index}-${i}`;
              if (isReasoningPart(part)) {
                lines.push(
                  <TexoReasoning key={key} part={part} streaming={streaming} />,
                );
                return;
              }
              const custom = renderTool?.(part);
              if (custom !== undefined) {
                lines.push(<BaseStack key={key}>{custom}</BaseStack>);
                return;
              }
              const clientSide =
                clientTools?.includes(part.type.replace(/^tool-/, '')) ?? false;
              if (
                getTexoToolStatus(part, streaming, clientSide).needsApproval
              ) {
                approvals.push(
                  <TexoConfirmation
                    key={key}
                    part={part}
                    onRespond={onToolApproval}
                  />,
                );
                return;
              }
              lines.push(
                <TexoTool
                  key={key}
                  part={part}
                  streaming={streaming}
                  clientSide={clientSide}
                  icon={<IconTool size={16} />}
                />,
              );
            });
            return (
              <BaseStack key={segment.index} gap="xs">
                {lines.length > 0 && <TexoTrace>{lines}</TexoTrace>}
                {approvals}
              </BaseStack>
            );
          }
          case 'files':
            return (
              <BaseGroup key={segment.index} gap="xs">
                {segment.parts.map((part, i) => (
                  <FileChip key={i} part={part} />
                ))}
              </BaseGroup>
            );
          case 'sources':
            return <TexoSources key={segment.index} sources={segment.parts} />;
        }
      })}
      {streaming && segments.length === 0 && (
        <BaseText size="sm" c="dimmed">
          Thinking
        </BaseText>
      )}
    </BaseStack>
  );
}
