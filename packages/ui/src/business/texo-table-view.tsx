import {
  IconArrowDown,
  IconArrowUp,
  IconSearch,
  IconSelector,
} from '@tabler/icons-react';
import { useMemo, useState, type ReactNode } from 'react';

import {
  BaseBox,
  BaseCloseButton,
  BaseGroup,
  BasePagination,
  BaseStack,
  BaseTable,
  BaseText,
  BaseTextInput,
  BaseUnstyledButton,
} from '../components';
import {
  TexoFilterBar,
  type TexoFilter,
  type TexoFilterField,
} from '../texo-filter-bar';
import {
  formatTexoValue,
  type TexoFormat,
  type TexoFormatOptions,
} from './format';
import {
  TexoDateRangePicker,
  inTexoDateRange,
  type TexoDateRange,
} from './texo-date-range';
import { TexoAsync } from './texo-states';

export type TexoTableRowId = string | number;

export interface TexoTableViewColumn<T> {
  /** Field of the row to show, sort and search on. */
  key: Extract<keyof T, string>;
  label: ReactNode;
  /** How to show the value (default `text`; numbers right-align). */
  format?: TexoFormat;
  formatOptions?: TexoFormatOptions;
  /** Custom cell content; sorting still uses the raw `key` value. */
  render?: (row: T) => ReactNode;
  /** Default: first column left, numeric formats right, others left. */
  align?: 'left' | 'center' | 'right';
  /** Default true. */
  sortable?: boolean;
  /** CSS width of the column (`'8rem'`, `'20%'`). */
  width?: string;
}

export interface TexoTableViewProps<T extends { id: TexoTableRowId }> {
  rows: readonly T[];
  columns: readonly TexoTableViewColumn<T>[];
  /** Search box over these keys (`true` = every column). */
  search?: boolean | readonly Extract<keyof T, string>[];
  /** Filter chips over these fields (see TexoFilterBar). */
  filters?: readonly TexoFilterField[];
  /** A `YYYY-MM-DD` field: adds a date range picker that filters on it. */
  dateKey?: Extract<keyof T, string>;
  /** Initial date range for `dateKey`. */
  defaultDateRange?: TexoDateRange;
  /** Date range presets count back from this day (use the latest date in the data). */
  today?: Date;
  /** Initial sort. */
  defaultSort?: { key: Extract<keyof T, string>; direction: 'asc' | 'desc' };
  /** Rows per page (default 10). */
  pageSize?: number;
  onRowClick?: (row: T) => void;
  /** Highlights the open row (e.g. the one shown in a detail panel). */
  activeId?: TexoTableRowId | null;
  /** Singular noun for the count ("invoice"). */
  noun?: string;
  /** Right side of the toolbar (an Export or New button). */
  actions?: ReactNode;
  loading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  /** Accessible table name. */
  caption?: string;
}

const NUMERIC: readonly TexoFormat[] = [
  'number',
  'integer',
  'currency',
  'percent',
];

function compare(a: unknown, b: unknown) {
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'en', {
    numeric: true,
    sensitivity: 'base',
  });
}

function matches(value: unknown, filter: TexoFilter): boolean {
  const { op, value: target } = filter;
  if (op === 'isNull')
    return value === null || value === undefined || value === '';
  if (op === 'in')
    return Array.isArray(target) && target.map(String).includes(String(value));
  if (op === 'nin')
    return Array.isArray(target) && !target.map(String).includes(String(value));
  if (op === 'contains')
    return String(value ?? '')
      .toLowerCase()
      .includes(String(target ?? '').toLowerCase());
  if (op === 'eq') return String(value) === String(target);
  if (op === 'ne') return String(value) !== String(target);
  const order = compare(
    value,
    typeof value === 'number' ? Number(target) : target,
  );
  return op === 'lt'
    ? order < 0
    : op === 'lte'
      ? order <= 0
      : op === 'gt'
        ? order > 0
        : order >= 0;
}

/** Rows that pass every filter chip (client-side version of TexoFilterBar's semantics). */
export function applyTexoFilters<T>(
  rows: readonly T[],
  filters: readonly TexoFilter[],
): T[] {
  return rows.filter((row) =>
    filters.every((f) => matches((row as Record<string, unknown>)[f.field], f)),
  );
}

/**
 * A complete table for a page: search, filter chips, a date range, sortable headers, formatted
 * cells, pagination, and loading, error and empty states. Sits on its own bordered surface.
 */
export function TexoTableView<T extends { id: TexoTableRowId }>({
  rows,
  columns,
  search = false,
  filters: filterFields,
  dateKey,
  defaultDateRange = [null, null],
  today,
  defaultSort,
  pageSize = 10,
  onRowClick,
  activeId,
  noun = 'row',
  actions,
  loading,
  error,
  onRetry,
  emptyTitle = 'No matching rows',
  emptyDescription,
  caption,
}: TexoTableViewProps<T>) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<TexoFilter[]>([]);
  const [range, setRange] = useState<TexoDateRange>(defaultDateRange);
  const [sort, setSort] = useState(defaultSort ?? null);
  const [page, setPage] = useState(1);

  const searchKeys = search === true ? columns.map((c) => c.key) : search || [];
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    let out = applyTexoFilters(rows, filters);
    if (dateKey)
      out = out.filter((row) =>
        inTexoDateRange(row[dateKey] as string | null, range),
      );
    if (needle)
      out = out.filter((row) =>
        searchKeys.some((key) =>
          String(row[key] ?? '')
            .toLowerCase()
            .includes(needle),
        ),
      );
    if (sort) {
      const sign = sort.direction === 'asc' ? 1 : -1;
      out = [...out].sort((a, b) => sign * compare(a[sort.key], b[sort.key]));
    }
    return out;
  }, [rows, filters, range, dateKey, query, sort, searchKeys.join()]);

  const pages = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(page, pages);
  const shown = visible.slice((current - 1) * pageSize, current * pageSize);
  const plural = visible.length === 1 ? noun : `${noun}s`;
  const reset = () => setPage(1);

  const alignOf = (column: TexoTableViewColumn<T>, index: number) =>
    column.align ??
    (index > 0 && column.format && NUMERIC.includes(column.format)
      ? 'right'
      : 'left');
  const toggleSort = (key: Extract<keyof T, string>) => {
    setSort((s) =>
      s?.key !== key
        ? { key, direction: 'asc' }
        : s.direction === 'asc'
          ? { key, direction: 'desc' }
          : null,
    );
    reset();
  };

  const toolbar = (filterFields?.length ||
    searchKeys.length ||
    dateKey ||
    actions) && (
    <BaseGroup gap="xs" align="flex-start" wrap="wrap">
      {filterFields?.length ? (
        <BaseBox style={{ flex: 1, minWidth: '18rem' }}>
          <TexoFilterBar
            fields={filterFields}
            filters={filters}
            onFiltersChange={(next) => {
              setFilters(next);
              reset();
            }}
            search={query}
            onSearchChange={(next) => {
              setQuery(next);
              reset();
            }}
            total={visible.length}
            noun={noun}
          />
        </BaseBox>
      ) : searchKeys.length ? (
        <BaseTextInput
          aria-label="Search"
          placeholder="Search"
          leftSection={<IconSearch size={14} />}
          rightSection={
            query ? (
              <BaseCloseButton
                aria-label="Clear search"
                size="xs"
                onClick={() => setQuery('')}
              />
            ) : undefined
          }
          value={query}
          onChange={(e) => {
            setQuery(e.currentTarget.value);
            reset();
          }}
          style={{ flex: 1, maxWidth: '22rem' }}
        />
      ) : null}
      {dateKey && (
        <TexoDateRangePicker
          value={range}
          onChange={(next) => {
            setRange(next);
            reset();
          }}
          today={today}
        />
      )}
      {actions && (
        <BaseGroup gap="xs" ml="auto">
          {actions}
        </BaseGroup>
      )}
    </BaseGroup>
  );

  return (
    <BaseStack gap="sm" data-texo="table-view">
      {toolbar}
      <BaseBox
        bg="var(--texo-color-card)"
        style={{
          border:
            'var(--texo-border-width) solid var(--mantine-color-default-border)',
          borderRadius: 'var(--mantine-radius-default)',
          overflow: 'hidden',
        }}
      >
        <TexoAsync
          loading={loading}
          error={error}
          onRetry={onRetry}
          empty={visible.length === 0}
          emptyTitle={emptyTitle}
          emptyDescription={
            emptyDescription ??
            (rows.length > 0
              ? 'Try a wider date range or fewer filters.'
              : undefined)
          }
        >
          <BaseTable.ScrollContainer minWidth="36rem" type="native">
            <BaseTable
              highlightOnHover={!!onRowClick}
              verticalSpacing="sm"
              horizontalSpacing="md"
              stickyHeader
            >
              {caption && <BaseTable.Caption>{caption}</BaseTable.Caption>}
              <BaseTable.Thead bg="var(--texo-table-header-background)">
                <BaseTable.Tr>
                  {columns.map((column, i) => {
                    const sortable = column.sortable !== false;
                    const direction =
                      sort?.key === column.key ? sort.direction : null;
                    const Icon =
                      direction === 'asc'
                        ? IconArrowUp
                        : direction === 'desc'
                          ? IconArrowDown
                          : IconSelector;
                    return (
                      <BaseTable.Th
                        key={column.key}
                        w={column.width}
                        ta={alignOf(column, i)}
                        aria-sort={
                          direction === 'asc'
                            ? 'ascending'
                            : direction === 'desc'
                              ? 'descending'
                              : undefined
                        }
                      >
                        {sortable ? (
                          <BaseUnstyledButton
                            onClick={() => toggleSort(column.key)}
                            fz="sm"
                            fw={600}
                            mih="1.5rem"
                          >
                            <BaseGroup
                              gap="2xs"
                              wrap="nowrap"
                              justify={
                                alignOf(column, i) === 'right'
                                  ? 'flex-end'
                                  : 'flex-start'
                              }
                            >
                              {column.label}
                              <Icon
                                size={14}
                                opacity={direction ? 1 : 0.4}
                                aria-hidden
                              />
                            </BaseGroup>
                          </BaseUnstyledButton>
                        ) : (
                          column.label
                        )}
                      </BaseTable.Th>
                    );
                  })}
                </BaseTable.Tr>
              </BaseTable.Thead>
              <BaseTable.Tbody>
                {shown.map((row) => (
                  <BaseTable.Tr
                    key={row.id}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    onKeyDown={
                      onRowClick
                        ? (e) => {
                            if (e.key === 'Enter') onRowClick(row);
                          }
                        : undefined
                    }
                    tabIndex={onRowClick ? 0 : undefined}
                    style={onRowClick ? { cursor: 'pointer' } : undefined}
                    bg={
                      activeId === row.id
                        ? 'var(--mantine-primary-color-light)'
                        : undefined
                    }
                  >
                    {columns.map((column, i) => (
                      <BaseTable.Td
                        key={column.key}
                        ta={alignOf(column, i)}
                        style={
                          column.format && NUMERIC.includes(column.format)
                            ? { fontVariantNumeric: 'tabular-nums' }
                            : undefined
                        }
                      >
                        {column.render
                          ? column.render(row)
                          : formatTexoValue(
                              row[column.key],
                              column.format,
                              column.formatOptions,
                            )}
                      </BaseTable.Td>
                    ))}
                  </BaseTable.Tr>
                ))}
              </BaseTable.Tbody>
            </BaseTable>
          </BaseTable.ScrollContainer>
          {(pages > 1 || !filterFields?.length) && (
            <BaseGroup
              justify="space-between"
              px="md"
              py="xs"
              style={{
                borderTop:
                  'var(--texo-border-width) solid var(--mantine-color-default-border)',
              }}
            >
              <BaseText size="sm" c="dimmed">
                {visible.length.toLocaleString()} {plural}
              </BaseText>
              {pages > 1 && (
                <BasePagination
                  size="sm"
                  total={pages}
                  value={current}
                  onChange={setPage}
                />
              )}
            </BaseGroup>
          )}
        </TexoAsync>
      </BaseBox>
    </BaseStack>
  );
}
