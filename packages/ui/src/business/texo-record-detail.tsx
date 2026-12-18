import { IconPencil } from '@tabler/icons-react';
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

import {
  BaseBadge,
  BaseBox,
  BaseDivider,
  BaseGroup,
  BaseLoader,
  BaseNumberInput,
  BaseSelect,
  BaseSimpleGrid,
  BaseStack,
  BaseText,
  BaseTextInput,
  BaseTitle,
  BaseTooltip,
  BaseUnstyledButton,
} from '../components';
import {
  formatTexoValue,
  type TexoFormat,
  type TexoFormatOptions,
} from './format';
import classes from './texo-business.module.css';
import { TexoSection } from './texo-page';

/** Inline editing for one record field: the value turns into a compact input on click or Enter. */
export interface TexoRecordFieldEdit {
  type: 'text' | 'number' | 'select';
  /** Choices for `select`. */
  options?: readonly string[];
  /** Saves the new value. A rejected promise reverts the field (show your own error toast). */
  onSave: (value: string) => Promise<unknown> | void;
  /** Accessible name of the input (defaults to the field label when it is text). */
  label?: string;
}

export interface TexoRecordField {
  label: ReactNode;
  value: unknown;
  format?: TexoFormat;
  formatOptions?: TexoFormatOptions;
  /** Custom value content (a link, a status pill); replaces the formatted value. */
  render?: ReactNode;
  /** Makes the value editable in place. */
  edit?: TexoRecordFieldEdit;
  /** Take the full row (long text, a chart). */
  wide?: boolean;
}

export interface TexoRecordSection {
  title?: ReactNode;
  fields: readonly TexoRecordField[];
}

export interface TexoRecordDetailProps {
  title: ReactNode;
  /** One line under the title (id, date, owner). */
  subtitle?: ReactNode;
  /** A quiet status pill ({ label: 'Overdue', color: 'red' }). */
  status?: { label: ReactNode; color?: string };
  /** Buttons for what the user does with this record. */
  actions?: ReactNode;
  sections: readonly TexoRecordSection[];
  /** Extra content after the fields (a chart, a history list). */
  children?: ReactNode;
  /** Field columns on wide screens (default 2). */
  columns?: 1 | 2 | 3;
  /**
   * `panel` (default) for drawers, modals and side panels; `page` for a full record page: bigger
   * title, a strip of key `facts`, and each section on its own bordered surface.
   */
  variant?: 'panel' | 'page';
  /** `page` only: the few numbers and dates that matter most, in one bordered strip under the title. */
  facts?: readonly TexoRecordField[];
}

const VALUE_STYLE = {
  fontVariantNumeric: 'tabular-nums',
  overflowWrap: 'anywhere',
} as const;

function labelText(field: TexoRecordField) {
  return (
    field.edit?.label ??
    (typeof field.label === 'string' ? field.label : 'Value')
  );
}

type ValueSize = 'sm' | 'md';

function EditableValue({
  field,
  edit,
  size,
}: {
  field: TexoRecordField;
  edit: TexoRecordFieldEdit;
  size: ValueSize;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  // The saved value shows until the record's own value changes (the page refetched) or the save fails.
  const [pending, setPending] = useState<{
    value: string;
    base: unknown;
  } | null>(null);
  const settled = useRef(false);
  const name = labelText(field);
  const current =
    pending && Object.is(pending.base, field.value)
      ? pending.value
      : field.value;
  const initial =
    current === null || current === undefined ? '' : String(current);

  const start = () => {
    settled.current = false;
    setDraft(initial);
    setEditing(true);
  };
  const cancel = () => {
    settled.current = true;
    setEditing(false);
  };
  const commit = (next: string) => {
    if (settled.current) return;
    settled.current = true;
    setEditing(false);
    if (next === initial) return;
    const base = field.value;
    setPending({ value: next, base });
    const result = edit.onSave(next);
    if (!result) return;
    setSaving(true);
    Promise.resolve(result).then(
      () => setSaving(false),
      () => {
        setSaving(false);
        setPending(null);
      },
    );
  };
  const onKeyDown = (e: KeyboardEvent) => {
    // A select saves through onChange when an option is picked.
    if (e.key === 'Enter' && edit.type !== 'select') {
      e.preventDefault();
      commit(draft);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      cancel();
    }
  };

  if (editing) {
    const common = {
      size: 'xs' as const,
      maw: '16rem',
      'aria-label': name,
      autoFocus: true,
      onKeyDown,
    };
    if (edit.type === 'select')
      return (
        <BaseSelect
          {...common}
          data={[...(edit.options ?? [])]}
          value={draft || null}
          defaultDropdownOpened
          allowDeselect={false}
          onChange={(next) => commit(next ?? '')}
          onBlur={cancel}
        />
      );
    if (edit.type === 'number')
      return (
        <BaseNumberInput
          {...common}
          value={draft}
          onChange={(next) => setDraft(String(next))}
          onBlur={() => commit(draft)}
          hideControls
        />
      );
    return (
      <BaseTextInput
        {...common}
        value={draft}
        onChange={(e) => setDraft(e.currentTarget.value)}
        onBlur={() => commit(draft)}
      />
    );
  }

  return (
    <BaseGroup gap="xs" wrap="nowrap" miw={0}>
      <BaseTooltip label="Edit" openDelay={400}>
        <BaseUnstyledButton
          className={classes.editable}
          aria-label={`Edit ${name}`}
          onClick={start}
          disabled={saving}
        >
          <BaseText size={size} fw={500} style={VALUE_STYLE} span>
            {field.render ??
              formatTexoValue(current, field.format, field.formatOptions)}
          </BaseText>
          <IconPencil size={12} className={classes.editIcon} aria-hidden />
        </BaseUnstyledButton>
      </BaseTooltip>
      {saving && <BaseLoader size={12} aria-label="Saving" />}
    </BaseGroup>
  );
}

function FieldValue({
  field,
  size = 'sm',
}: {
  field: TexoRecordField;
  size?: ValueSize;
}) {
  if (field.edit)
    return <EditableValue field={field} edit={field.edit} size={size} />;
  if (field.render !== undefined)
    return (
      <BaseBox fz={size} style={VALUE_STYLE} className={classes.fieldValue}>
        {field.render}
      </BaseBox>
    );
  return (
    <BaseText
      size={size}
      fw={500}
      style={VALUE_STYLE}
      className={classes.fieldValue}
    >
      {formatTexoValue(field.value, field.format, field.formatOptions)}
    </BaseText>
  );
}

function FieldGrid({
  fields,
  columns,
}: {
  fields: readonly TexoRecordField[];
  columns: 1 | 2 | 3;
}) {
  return (
    <BaseSimpleGrid
      cols={{ base: 1, xs: Math.min(2, columns), md: columns }}
      spacing="lg"
      verticalSpacing="lg"
    >
      {fields.map((field, j) => (
        <BaseStack
          key={j}
          gap={2}
          miw={0}
          style={field.wide ? { gridColumn: '1 / -1' } : undefined}
        >
          <BaseText size="xs" c="dimmed">
            {field.label}
          </BaseText>
          <FieldValue field={field} />
        </BaseStack>
      ))}
    </BaseSimpleGrid>
  );
}

/**
 * One record's details: header, labeled values in sections, then anything extra. `panel` for
 * drawers and side panels; `page` for a full record page with a key-facts strip.
 */
export function TexoRecordDetail({
  title,
  subtitle,
  status,
  actions,
  sections,
  children,
  columns = 2,
  variant = 'panel',
  facts,
}: TexoRecordDetailProps) {
  const page = variant === 'page';
  const header = (
    <BaseGroup
      justify="space-between"
      align="flex-start"
      wrap={page ? 'wrap' : 'nowrap'}
      gap="md"
    >
      <BaseStack gap="2xs" miw={0}>
        <BaseGroup gap="xs" wrap="nowrap" miw={0}>
          <BaseTitle
            order={page ? 2 : 3}
            lineClamp={2}
            style={page ? { letterSpacing: '-0.01em' } : undefined}
          >
            {title}
          </BaseTitle>
          {status && (
            <BaseBadge variant="light" color={status.color} radius="sm">
              {status.label}
            </BaseBadge>
          )}
        </BaseGroup>
        {subtitle && (
          <BaseText size="sm" c="dimmed">
            {subtitle}
          </BaseText>
        )}
      </BaseStack>
      {actions && (
        <BaseGroup gap="xs" wrap="nowrap">
          {actions}
        </BaseGroup>
      )}
    </BaseGroup>
  );

  // The page variant spaces like TexoPageShell: a bigger gap after the header than between the blocks under it.
  if (page)
    return (
      <BaseStack gap="xl" data-texo="record-detail" data-variant="page">
        {header}
        <BaseStack gap="lg">
          {facts && facts.length > 0 && (
            <BaseBox className={classes.facts}>
              <BaseBox className={classes.factsGrid}>
                {facts.map((fact, i) => (
                  <BaseStack key={i} gap={2} className={classes.fact}>
                    <BaseText size="xs" c="dimmed" truncate>
                      {fact.label}
                    </BaseText>
                    <FieldValue field={fact} size="md" />
                  </BaseStack>
                ))}
              </BaseBox>
            </BaseBox>
          )}
          {sections.map((section, i) => (
            <TexoSection key={i} title={section.title}>
              <FieldGrid fields={section.fields} columns={columns} />
            </TexoSection>
          ))}
          {children}
        </BaseStack>
      </BaseStack>
    );

  return (
    <BaseStack gap="lg" data-texo="record-detail">
      {header}
      {sections.map((section, i) => (
        <BaseStack key={i} gap="sm">
          {i > 0 && <BaseDivider />}
          {section.title && (
            <BaseText fw={600} size="sm">
              {section.title}
            </BaseText>
          )}
          <FieldGrid fields={section.fields} columns={columns} />
        </BaseStack>
      ))}
      {children}
    </BaseStack>
  );
}
