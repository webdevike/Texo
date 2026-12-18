// Adapted from shadcn/ui AI Elements Context (https://ui.shadcn.com/docs/ai-elements/base/context), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import {
  BaseButton,
  BaseDivider,
  BaseGroup,
  BaseHoverCard,
  BaseProgress,
  BaseRingProgress,
  BaseStack,
  BaseText,
} from '@texo/ui';

import classes from './context.module.css';

/** Token counts for the conversation, in the shape of the AI SDK `LanguageModelUsage`. */
export interface TexoContextUsage {
  inputTokens?: number;
  outputTokens?: number;
  reasoningTokens?: number;
  cachedInputTokens?: number;
}

export interface TexoContextProps {
  /** Tokens the conversation uses now. */
  usedTokens: number;
  /** The model's context window in tokens (the AI SDK does not send it; set it from the model). */
  maxTokens: number;
  /** Breakdown shown in the card: pass `message.metadata.usage` from the AI SDK. */
  usage?: TexoContextUsage;
  /** What the conversation has cost so far, in US dollars. */
  cost?: number;
}

const compact = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

/** Token counts as people say them: 980, 12.4K, 1.2M. */
function formatTexoTokens(tokens: number): string {
  return compact.format(tokens);
}

function formatCost(cost: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: cost < 1 ? 4 : 2,
    minimumFractionDigits: 2,
  }).format(cost);
}

/**
 * How much of the model's context window the conversation uses: a small ring and percentage
 * that open a card with a bar, the token breakdown and the cost on hover.
 */
export function TexoContext({
  usedTokens,
  maxTokens,
  usage,
  cost,
}: TexoContextProps) {
  const share = maxTokens > 0 ? Math.min(1, usedTokens / maxTokens) : 0;
  const percent = Math.round(share * 100);
  const color =
    percent >= 90
      ? 'red'
      : percent >= 75
        ? 'orange'
        : 'var(--mantine-primary-color-filled)';
  const used = formatTexoTokens(usedTokens);
  const max = formatTexoTokens(maxTokens);
  const rows = [
    ['Input', usage?.inputTokens],
    ['Output', usage?.outputTokens],
    ['Reasoning', usage?.reasoningTokens],
    ['Cached', usage?.cachedInputTokens],
  ].filter((row): row is [string, number] => typeof row[1] === 'number');

  return (
    <BaseHoverCard position="top" openDelay={100} closeDelay={150} width={260}>
      <BaseHoverCard.Target>
        <BaseButton
          variant="subtle"
          color="gray"
          size="compact-sm"
          fw={500}
          aria-label={`${percent}% of context used, ${used} of ${max} tokens`}
          leftSection={
            <BaseRingProgress
              size={18}
              thickness={3}
              roundCaps
              sections={[{ value: percent, color }]}
              rootColor="var(--mantine-color-default-border)"
            />
          }
          className={classes.trigger}
        >
          {percent}%
        </BaseButton>
      </BaseHoverCard.Target>
      <BaseHoverCard.Dropdown>
        <BaseStack gap="sm">
          <BaseStack gap="xs">
            <BaseGroup justify="space-between" gap="sm" wrap="nowrap">
              <BaseText size="sm" fw={500}>
                Context window
              </BaseText>
              <BaseText size="sm" c="dimmed" className={classes.number}>
                {used} / {max}
              </BaseText>
            </BaseGroup>
            <BaseProgress
              value={percent}
              size="sm"
              color={color}
              aria-label="Context used"
            />
          </BaseStack>
          {rows.length > 0 && (
            <BaseStack gap="2xs">
              {rows.map(([label, value]) => (
                <BaseGroup
                  key={label}
                  justify="space-between"
                  gap="sm"
                  wrap="nowrap"
                >
                  <BaseText size="sm" c="dimmed">
                    {label}
                  </BaseText>
                  <BaseText size="sm" className={classes.number}>
                    {formatTexoTokens(value)}
                  </BaseText>
                </BaseGroup>
              ))}
            </BaseStack>
          )}
          {cost !== undefined && (
            <>
              <BaseDivider />
              <BaseGroup justify="space-between" gap="sm" wrap="nowrap">
                <BaseText size="sm" c="dimmed">
                  Cost
                </BaseText>
                <BaseText size="sm" fw={500} className={classes.number}>
                  {formatCost(cost)}
                </BaseText>
              </BaseGroup>
            </>
          )}
        </BaseStack>
      </BaseHoverCard.Dropdown>
    </BaseHoverCard>
  );
}
