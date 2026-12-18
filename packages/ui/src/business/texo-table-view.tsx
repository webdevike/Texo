import {
  IconArrowDown,
  IconArrowUp,
  IconColumns,
  IconSearch,
  IconSelector,
} from '@tabler/icons-react';
import { useMemo, useState, type ReactNode } from 'react';

import {
  BaseActionIcon,
  BaseBox,
  BaseCheckbox,
  BaseCloseButton,
  BaseGroup,
  BaseMenu,
  BasePagination,
  BaseSkeleton,
  BaseStack,
  BaseTable,
  BaseText,
  BaseTextInput,
  BaseTooltip,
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
import classes from './texo-business.module.css';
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
  /** Default: first column left, numeric formats right, others centered. */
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
  /** Rows per page (default 25). */
  pageSize?: number;
  onRowClick?: (row: T) => void;
  /** Highlights the open row (e.g. the one shown in a detail panel). */
  activeId?: TexoTableRowId | null;
  /** Singular noun for the count ("invoice"). */
  noun?: string;
  /** Right side of the toolbar (an Export or New button). */
  actions?: ReactNode;
  /** Start of the toolbar, before search (a segmented control for saved views). */
  toolbarStart?: ReactNode;
  /** A Columns menu to show and hide columns (default: on with 4 or more columns). The first column always shows. */
  hideableColumns?: boolean;
  /** Column keys hidden at first; the user can show them from the Columns menu. */
  defaultHiddenColumns?: readonly string[];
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
 * A complete table for a page: search, filter chips, a date range, a Columns menu, sortable
 * headers, formatted cells, pagination, and skeleton, error and empty states. Sits on its own
 * bordered surface; the header sticks to the top of the scrolling page.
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
  pageSize = 25,
  onRowClick,
  activeId,
  noun = 'row',
  actions,
  toolbarStart,
  hideableColumns = columns.length >= 4,
  defaultHiddenColumns,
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
  const [hidden, setHidden] = useState<ReadonlySet<string>>(
    () => new Set(defaultHiddenColumns),
  );
  const [columnsOpen, setColumnsOpen] = useState(false);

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

  // The first column names the row, so it always shows.
  const shownColumns = columns.filter(
    (column, i) => i === 0 || !hidden.has(column.key),
  );
  const isNumeric = (column: TexoTableViewColumn<T>) =>
    !!column.format && NUMERIC.includes(column.format);
  const alignOf = (column: TexoTableViewColumn<T>) =>
    column.align ??
    (column === columns[0] ? 'left' : isNumeric(column) ? 'right' : 'center');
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
  const toggleColumn = (key: string) =>
    setHidden((h) => {
      const next = new Set(h);
      if (!next.delete(key)) next.add(key);
      return next;
    });

  const columnsMenu = hideableColumns && (
    <BaseMenu
      position="bottom-end"
      closeOnItemClick={false}
      withinPortal
      opened={columnsOpen}
      onChange={setColumnsOpen}
    >
      <BaseTooltip label="Columns" openDelay={400} disabled={columnsOpen}>
        <BaseMenu.Target>
          <BaseActionIcon
            variant="default"
            size="input-xs"
            aria-label="Columns"
          >
            <IconColumns size={16} stroke={1.75} />
          </BaseActionIcon>
        </BaseMenu.Target>
      </BaseTooltip>
      <BaseMenu.Dropdown miw="12rem">
        <BaseMenu.Label>Columns</BaseMenu.Label>
        {columns.map((column, i) => (
          <BaseCheckbox
            key={column.key}
            size="xs"
            label={column.label}
            checked={i === 0 || !hidden.has(column.key)}
            disabled={i === 0}
            onChange={() => toggleColumn(column.key)}
            classNames={{
              root: classes.columnOption,
              body: classes.columnOptionBody,
              labelWrapper: classes.columnOptionLabelWrapper,
              label: classes.columnOptionLabel,
            }}
          />
        ))}
      </BaseMenu.Dropdown>
    </BaseMenu>
  );

  const toolbar = (toolbarStart ||
    filterFields?.length ||
    searchKeys.length ||
    dateKey ||
    columnsMenu ||
    actions) && (
    <BaseGroup gap="xs" align="flex-start" wrap="wrap">
      {toolbarStart}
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
          size="xs"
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
          size="xs"
        />
      )}
      {(columnsMenu || actions) && (
        <BaseGroup gap="xs" ml="auto" wrap="nowrap">
          {columnsMenu}
          {actions}
        </BaseGroup>
      )}
    </BaseGroup>
  );

  const skeletonRows = Math.min(pageSize, 8);
  const first = (current - 1) * pageSize + 1;
  const last = Math.min(current * pageSize, visible.length);

  return (
    <BaseStack gap="sm" data-texo="table-view">
      {toolbar}
      <BaseBox className={classes.tableSurface}>
        <TexoAsync
          error={error}
          onRetry={onRetry}
          empty={!loading && visible.length === 0}
          emptyTitle={emptyTitle}
          emptyDescription={
            emptyDescription ??
            (rows.length > 0
              ? 'Try a wider date range or fewer filters.'
              : undefined)
          }
        >
          <BaseBox className={classes.tableScroll}>
            <BaseTable
              highlightOnHover={!!onRowClick && !loading}
              verticalSpacing={0}
              horizontalSpacing="md"
              stickyHeader
              aria-label={caption}
              aria-busy={loading || undefined}
            >
              <BaseTable.Thead>
                <BaseTable.Tr>
                  {shownColumns.map((column) => {
                    const sortable = column.sortable !== false && !loading;
                    const align = alignOf(column);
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
                        ta={align}
                        className={classes.th}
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
                            fz="xs"
                            fw={500}
                            c="inherit"
                            mih="1.5rem"
                            className={classes.sortButton}
                            data-align={align}
                          >
                            <BaseGroup
                              gap="2xs"
                              wrap="nowrap"
                              justify={
                                align === 'right' ? 'flex-end' : 'flex-start'
                              }
                              className={classes.sortLabel}
                              data-align={align}
                            >
                              {column.label}
                              <Icon
                                size={12}
                                className={classes.sortIcon}
                                data-idle={direction ? undefined : true}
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
                {loading
                  ? Array.from({ length: skeletonRows }, (_, r) => (
                      <BaseTable.Tr key={r} data-texo="skeleton-row">
                        {shownColumns.map((column, i) => (
                          <BaseTable.Td key={column.key} className={classes.td}>
                            <BaseBox
                              className={classes.cellLine}
                              data-align={alignOf(column)}
                            >
                              <BaseSkeleton
                                h="0.625rem"
                                w={
                                  isNumeric(column)
                                    ? '3.5rem'
                                    : `${i === 0 ? 70 : 45 + ((r * 7 + i * 13) % 30)}%`
                                }
                              />
                            </BaseBox>
                          </BaseTable.Td>
                        ))}
                      </BaseTable.Tr>
                    ))
                  : shown.map((row) => (
                      <BaseTable.Tr
                        key={row.id}
                        className={classes.row}
                        data-clickable={onRowClick ? true : undefined}
                        onClick={onRowClick ? () => onRowClick(row) : undefined}
                        onKeyDown={
                          onRowClick
                            ? (e) => {
                                if (e.key === 'Enter') onRowClick(row);
                              }
                            : undefined
                        }
                        tabIndex={onRowClick ? 0 : undefined}
                        bg={
                          activeId === row.id
                            ? 'var(--mantine-primary-color-light)'
                            : undefined
                        }
                      >
                        {shownColumns.map((column) => (
                          <BaseTable.Td
                            key={column.key}
                            ta={alignOf(column)}
                            className={
                              isNumeric(column)
                                ? `${classes.td} ${classes.numeric}`
                                : classes.td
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
          </BaseBox>
          {(pages > 1 || !filterFields?.length) && (
            <BaseGroup
              justify="space-between"
              px="md"
              py="xs"
              mih="2.75rem"
              style={{
                borderTop:
                  'var(--texo-border-width) solid var(--mantine-color-default-border)',
              }}
            >
              {loading ? (
                <BaseSkeleton h="0.625rem" w="7rem" />
              ) : (
                <BaseText size="sm" c="dimmed" className={classes.numeric}>
                  {pages > 1
                    ? `${first.toLocaleString()}-${last.toLocaleString()} of ${visible.length.toLocaleString()} ${plural}`
                    : `${visible.length.toLocaleString()} ${plural}`}
                </BaseText>
              )}
              {pages > 1 && !loading && (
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
