// Adapted from shadcn/ui AI Elements Model Selector (https://ui.shadcn.com/docs/ai-elements/base/model-selector), MIT, Copyright (c) 2023 shadcn. See NOTICE.md.
import { IconCheck, IconChevronDown } from '@tabler/icons-react';
import {
  BaseButton,
  BaseGroup,
  BaseMenu,
  BaseStack,
  BaseText,
  BaseVisuallyHidden,
  useBaseUncontrolled,
} from '@texo/ui';
import { Fragment, type ReactNode } from 'react';

/** A model the agent can run. */
export interface TexoModelOption {
  /** The id sent with the message (`gpt-5`, `claude-sonnet-4-5`). */
  id: string;
  /** The name shown ("GPT-5"). */
  name: string;
  /** One line on what it is good at, shown under the name in the menu. */
  description?: string;
  /** The company behind it; models are grouped under it in the menu. */
  provider?: string;
}

/** A level of how hard the model thinks. */
export interface TexoEffortOption {
  /** The id sent with the message (`low`, `medium`, `high`). */
  id: string;
  /** The name shown ("Medium"). */
  name: string;
  /** One line on the trade-off, shown under the name in the menu. */
  description?: string;
}

export interface TexoModelSelectorProps {
  /** The models to pick from, in menu order; models with a `provider` are grouped under it. */
  models: TexoModelOption[];
  /** Id of the selected model, with `onModelChange`; without it the first model starts selected. */
  model?: string;
  /** Called with the id of the model the person picked. */
  onModelChange?: (id: string) => void;
  /** Effort levels; without them only the model menu shows. */
  efforts?: TexoEffortOption[];
  /** Id of the selected effort, with `onEffortChange`; without it the first level starts selected. */
  effort?: string;
  /** Called with the id of the effort the person picked. */
  onEffortChange?: (id: string) => void;
  /** Turns both menus off. */
  disabled?: boolean;
}

/** Two compact menus for the prompt input's tools: which model the agent runs and how hard it thinks. */
export function TexoModelSelector({
  models,
  model,
  onModelChange,
  efforts,
  effort,
  onEffortChange,
  disabled = false,
}: TexoModelSelectorProps) {
  const [modelId, setModel] = useBaseUncontrolled({
    value: model,
    finalValue: models[0]?.id ?? '',
    onChange: onModelChange,
  });
  const [effortId, setEffort] = useBaseUncontrolled({
    value: effort,
    finalValue: efforts?.[0]?.id ?? '',
    onChange: onEffortChange,
  });
  const current = models.find((m) => m.id === modelId) ?? models[0];
  const currentEffort = efforts?.find((e) => e.id === effortId) ?? efforts?.[0];
  const providers = [...new Set(models.map((m) => m.provider ?? ''))];

  return (
    <BaseGroup gap="2xs" wrap="nowrap">
      <OptionMenu
        label={`Model ${current?.name ?? ''}`.trim()}
        trigger={current?.name ?? 'Model'}
        disabled={disabled || !models.length}
        sections={providers.map((provider) => ({
          title: provider,
          options: models.filter((m) => (m.provider ?? '') === provider),
        }))}
        selected={current?.id}
        onSelect={setModel}
      />
      {efforts && efforts.length > 0 && (
        <OptionMenu
          label={`Effort ${currentEffort?.name ?? ''}`.trim()}
          trigger={
            <>
              <BaseText span inherit c="dimmed" mr="2xs">
                Effort
              </BaseText>
              {currentEffort?.name}
            </>
          }
          disabled={disabled}
          sections={[{ title: 'Effort', options: efforts }]}
          selected={currentEffort?.id}
          onSelect={setEffort}
        />
      )}
    </BaseGroup>
  );
}

interface OptionMenuProps {
  label: string;
  trigger: ReactNode;
  disabled: boolean;
  sections: {
    title: string;
    options: (TexoModelOption | TexoEffortOption)[];
  }[];
  selected: string | undefined;
  onSelect: (id: string) => void;
}

function OptionMenu({
  label,
  trigger,
  disabled,
  sections,
  selected,
  onSelect,
}: OptionMenuProps) {
  return (
    <BaseMenu position="top-start" width={260} disabled={disabled}>
      <BaseMenu.Target>
        <BaseButton
          variant="subtle"
          color="gray"
          size="compact-sm"
          fw={500}
          aria-label={label}
          rightSection={<IconChevronDown size={16} />}
          disabled={disabled}
        >
          {trigger}
        </BaseButton>
      </BaseMenu.Target>
      <BaseMenu.Dropdown>
        {sections.map((section, index) => (
          <Fragment key={section.title || index}>
            {index > 0 && <BaseMenu.Divider />}
            {section.title && <BaseMenu.Label>{section.title}</BaseMenu.Label>}
            {section.options.map((option) => (
              <BaseMenu.Item
                key={option.id}
                onClick={() => onSelect(option.id)}
                rightSection={
                  option.id === selected ? <IconCheck size={16} /> : undefined
                }
              >
                <BaseStack component="span" gap={0}>
                  <BaseText span size="sm">
                    {option.name}
                    {option.id === selected && (
                      <BaseVisuallyHidden component="span">
                        , selected
                      </BaseVisuallyHidden>
                    )}
                  </BaseText>
                  {option.description && (
                    <BaseText span size="xs" c="dimmed">
                      {option.description}
                    </BaseText>
                  )}
                </BaseStack>
              </BaseMenu.Item>
            ))}
          </Fragment>
        ))}
      </BaseMenu.Dropdown>
    </BaseMenu>
  );
}
