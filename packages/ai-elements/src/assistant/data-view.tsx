// A small view of real rows inside a chat reply: a compact table, one number, or a bar or line chart.
import {
  BaseBarChart,
  BaseBox,
  BaseLineChart,
  BaseTable,
  BaseText,
  TexoStat,
  formatTexoValue,
  useTexoChartColors,
} from '@texo/ui';

import classes from './assistant.module.css';

/** How a value reads: `currency` ($1,234.50), `number`, `percent` (0.25 -> 25%), `date` (Dec 14, 2026), `text`. */
export type TexoDataFormat =
  | 'number'
  | 'currency'
  | 'percent'
  | 'date'
  | 'text';
export interface TexoDataColumn {
  key: string;
  label: string;
  format?: TexoDataFormat;
}
type Value = string | number | null;

/** What a `TexoDataView` draws. */
export type TexoDataViewData =
  | {
      kind: 'table';
      columns: TexoDataColumn[];
      rows: Record<string, Value>[];
      /** How many rows matched when more than `rows` shows. */
      total?: number;
    }
  | { kind: 'stat'; label: string; value: Value; format?: TexoDataFormat }
  | {
      kind: 'chart';
      type: 'bar' | 'line';
      x: TexoDataColumn;
      series: TexoDataColumn[];
      rows: Record<string, Value>[];
    };

export interface TexoDataViewProps {
  data: TexoDataViewData;
}

const show = (
  value: Value,
  format: TexoDataFormat = typeof value === 'number' ? 'number' : 'text',
) => formatTexoValue(value, format);

/** Rows the assistant read, drawn compact enough for a chat column. */
export function TexoDataView({ data }: TexoDataViewProps) {
  const colors = useTexoChartColors();
  if (data.kind === 'stat')
    return (
      <BaseBox className={classes.data}>
        <TexoStat
          label={data.label}
          value={data.value}
          format={
            data.format ?? (typeof data.value === 'number' ? 'number' : 'text')
          }
        />
      </BaseBox>
    );
  if (data.kind === 'chart') {
    const Chart = data.type === 'line' ? BaseLineChart : BaseBarChart;
    const first = data.series[0]?.format;
    return (
      <BaseBox className={classes.data}>
        <Chart
          h={180}
          data={data.rows}
          dataKey={data.x.key}
          series={data.series.map((s, i) => ({
            name: s.key,
            label: s.label,
            color: colors[i % colors.length]!,
          }))}
          valueFormatter={(v: number) =>
            formatTexoValue(v, first ?? 'number', { compact: true })
          }
          tickLine="none"
          gridAxis="x"
          withLegend={data.series.length > 1}
        />
      </BaseBox>
    );
  }
  return (
    <BaseBox className={classes.data} data-kind="table">
      <BaseTable.ScrollContainer minWidth={0}>
        <BaseTable
          fz="xs"
          verticalSpacing="2xs"
          horizontalSpacing="xs"
          highlightOnHover
        >
          <BaseTable.Thead>
            <BaseTable.Tr>
              {data.columns.map((c) => (
                <BaseTable.Th
                  key={c.key}
                  ta={
                    c.format && c.format !== 'text' && c.format !== 'date'
                      ? 'right'
                      : undefined
                  }
                >
                  {c.label}
                </BaseTable.Th>
              ))}
            </BaseTable.Tr>
          </BaseTable.Thead>
          <BaseTable.Tbody>
            {data.rows.map((row, i) => (
              <BaseTable.Tr key={i}>
                {data.columns.map((c) => (
                  <BaseTable.Td
                    key={c.key}
                    ta={
                      typeof row[c.key] === 'number' && c.format !== 'date'
                        ? 'right'
                        : undefined
                    }
                    className={classes.cell}
                  >
                    {show(row[c.key] ?? null, c.format)}
                  </BaseTable.Td>
                ))}
              </BaseTable.Tr>
            ))}
          </BaseTable.Tbody>
        </BaseTable>
      </BaseTable.ScrollContainer>
      {data.total !== undefined && data.total > data.rows.length && (
        <BaseText size="xs" c="dimmed" className={classes.more}>
          {data.rows.length} of {data.total}
        </BaseText>
      )}
    </BaseBox>
  );
}
