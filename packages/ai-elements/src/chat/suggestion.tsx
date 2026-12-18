// Adapted from shadcn/ui AI Elements Suggestion (https://ui.shadcn.com/docs/ai-elements/base/suggestion), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import { BaseBox, BaseButton, BaseGroup } from '@texo/ui';

import classes from './suggestion.module.css';

export interface TexoSuggestionProps {
  /** The prompts, each sent as written when clicked. */
  suggestions: string[];
  /** Called with the prompt the person clicked; send it as the message. */
  onSelect: (suggestion: string) => void;
  /** Wrap onto more lines instead of scrolling sideways. */
  wrap?: boolean;
  /** Turns every suggestion off (while a reply runs). */
  disabled?: boolean;
}

/** A row of prompts the person can send in one click, above the prompt input or in an empty thread. */
export function TexoSuggestion({
  suggestions,
  onSelect,
  wrap = false,
  disabled = false,
}: TexoSuggestionProps) {
  return (
    <BaseGroup
      gap="xs"
      wrap={wrap ? 'wrap' : 'nowrap'}
      className={classes.row}
      data-wrap={wrap || undefined}
      role="list"
      aria-label="Suggestions"
    >
      {suggestions.map((suggestion) => (
        <BaseBox key={suggestion} role="listitem" className={classes.item}>
          <BaseButton
            variant="default"
            radius="xl"
            size="sm"
            fw={400}
            disabled={disabled}
            onClick={() => onSelect(suggestion)}
          >
            {suggestion}
          </BaseButton>
        </BaseBox>
      ))}
    </BaseGroup>
  );
}
