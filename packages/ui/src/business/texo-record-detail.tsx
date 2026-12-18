import type { ReactNode } from 'react';

import {
  BaseBadge,
  BaseDivider,
  BaseGroup,
  BaseSimpleGrid,
  BaseStack,
  BaseText,
  BaseTitle,
} from '../components';
import {
  formatTexoValue,
  type TexoFormat,
  type TexoFormatOptions,
} from './format';

export interface TexoRecordField {
  label: ReactNode;
  value: unknown;
  format?: TexoFormat;
  formatOptions?: TexoFormatOptions;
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
  /** A quiet status pill ({ label: 'Overpaid', color: 'red' }). */
  status?: { label: ReactNode; color?: string };
  /** Buttons for what the user does with this record. */
  actions?: ReactNode;
  sections: readonly TexoRecordSection[];
  /** Extra content after the fields (a chart, a history list). */
  children?: ReactNode;
  /** Field columns on wide screens (default 2). */
  columns?: 1 | 2 | 3;
}

/** One record's details: header, labeled values in sections, then anything extra. For panels, drawers and modals. */
export function TexoRecordDetail({
  title,
  subtitle,
  status,
  actions,
  sections,
  children,
  columns = 2,
}: TexoRecordDetailProps) {
  return (
    <BaseStack gap="lg" data-texo="record-detail">
      <BaseGroup
        justify="space-between"
        align="flex-start"
        wrap="nowrap"
        gap="md"
      >
        <BaseStack gap="2xs" miw={0}>
          <BaseGroup gap="xs" wrap="nowrap">
            <BaseTitle order={3} lineClamp={2}>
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
      {sections.map((section, i) => (
        <BaseStack key={i} gap="sm">
          {i > 0 && <BaseDivider />}
          {section.title && (
            <BaseText fw={600} size="sm">
              {section.title}
            </BaseText>
          )}
          <BaseSimpleGrid
            cols={{ base: 1, xs: Math.min(2, columns), md: columns }}
            spacing="lg"
            verticalSpacing="md"
          >
            {section.fields.map((field, j) => (
              <BaseStack
                key={j}
                gap={2}
                style={field.wide ? { gridColumn: '1 / -1' } : undefined}
              >
                <BaseText size="xs" c="dimmed">
                  {field.label}
                </BaseText>
                <BaseText
                  size="sm"
                  fw={500}
                  style={{
                    fontVariantNumeric: 'tabular-nums',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {formatTexoValue(
                    field.value,
                    field.format,
                    field.formatOptions,
                  )}
                </BaseText>
              </BaseStack>
            ))}
          </BaseSimpleGrid>
        </BaseStack>
      ))}
      {children}
    </BaseStack>
  );
}
