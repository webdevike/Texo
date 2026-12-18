import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { TexoThemeProvider } from '../texo-theme-provider';
import { formatTexoValue } from './format';
import { TexoKpiRow } from './texo-stat';
import { TexoAsync } from './texo-states';
import { TexoTableView, applyTexoFilters } from './texo-table-view';
import { inTexoDateRange } from './texo-date-range';

afterEach(cleanup);

type Invoice = { id: number; date: string; supplier: string; total: number };
const invoices: Invoice[] = Array.from({ length: 23 }, (_, i) => ({
  id: i + 1,
  date: `2026-12-${String(i + 1).padStart(2, '0')}`,
  supplier: i % 3 === 0 ? 'Acme Supply' : 'Northwind Traders',
  total: (i + 1) * 10,
}));

const ui = (node: React.ReactNode) =>
  render(<TexoThemeProvider>{node}</TexoThemeProvider>);
const bodyRows = () =>
  within(screen.getByRole('table')).getAllByRole('row').slice(1);

describe('formatTexoValue', () => {
  it('formats money, ratios, calendar dates and blanks', () => {
    expect(formatTexoValue(1234.5, 'currency')).toBe('$1,234.50');
    expect(formatTexoValue(0.125, 'percent')).toBe('12.5%');
    // A calendar date never shifts a day, whatever the machine's time zone.
    expect(formatTexoValue('2026-12-01', 'date')).toBe('Dec 1, 2026');
    expect(formatTexoValue(null, 'currency')).toBe('-');
  });
});

describe('TexoTableView', () => {
  const columns = [
    { key: 'date', label: 'Date', format: 'date' },
    { key: 'supplier', label: 'Supplier' },
    { key: 'total', label: 'Total', format: 'currency' },
  ] as const;

  it('paginates, sorts by a header, and searches', () => {
    ui(
      <TexoTableView
        rows={invoices}
        columns={columns}
        search={['supplier']}
        noun="invoice"
        pageSize={10}
      />,
    );
    expect(bodyRows()).toHaveLength(10);
    expect(screen.getByText('23 invoices')).toBeTruthy();

    act(() => screen.getByRole('button', { name: /Total/ }).click());
    act(() => screen.getByRole('button', { name: /Total/ }).click());
    expect(within(bodyRows()[0]).getByText('$230.00')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Search'), {
      target: { value: 'quick' },
    });
    expect(screen.getByText('8 invoices')).toBeTruthy();
    expect(
      bodyRows().every((row) => within(row).queryByText('Acme Supply')),
    ).toBe(true);
  });

  it('shows the empty state when filters leave nothing, and rows open on click', () => {
    const open = vi.fn();
    ui(
      <TexoTableView
        rows={invoices}
        columns={columns}
        search
        onRowClick={open}
      />,
    );
    act(() => bodyRows()[0].click());
    expect(open).toHaveBeenCalledWith(invoices[0]);
    fireEvent.change(screen.getByLabelText('Search'), {
      target: { value: 'nobody' },
    });
    expect(screen.getByText('No matching rows')).toBeTruthy();
    expect(
      screen.getByText('Try a wider date range or fewer filters.'),
    ).toBeTruthy();
  });

  it('applies filter chips and date ranges like the filter bar describes them', () => {
    expect(
      applyTexoFilters(invoices, [{ field: 'total', op: 'gte', value: 200 }]),
    ).toHaveLength(4);
    expect(
      applyTexoFilters(invoices, [
        { field: 'supplier', op: 'in', value: ['Acme Supply'] },
      ]),
    ).toHaveLength(8);
    expect(
      invoices.filter((i) =>
        inTexoDateRange(i.date, ['2026-12-05', '2026-12-07']),
      ),
    ).toHaveLength(3);
    expect(inTexoDateRange('2026-12-05', [null, null])).toBe(true);
  });
});

describe('TexoAsync and TexoKpiRow', () => {
  it('shows error with retry before loading before empty before content', () => {
    const retry = vi.fn();
    const { rerender } = ui(
      <TexoAsync error={new Error('API down')} loading onRetry={retry}>
        content
      </TexoAsync>,
    );
    expect(screen.getByRole('alert').textContent).toContain('API down');
    act(() => screen.getByRole('button', { name: 'Retry' }).click());
    expect(retry).toHaveBeenCalled();
    rerender(
      <TexoThemeProvider>
        <TexoAsync loading>content</TexoAsync>
      </TexoThemeProvider>,
    );
    expect(screen.getByRole('status')).toBeTruthy();
    rerender(
      <TexoThemeProvider>
        <TexoAsync empty emptyTitle="No accounts">
          content
        </TexoAsync>
      </TexoThemeProvider>,
    );
    expect(screen.getByText('No accounts')).toBeTruthy();
    rerender(
      <TexoThemeProvider>
        <TexoAsync>content</TexoAsync>
      </TexoThemeProvider>,
    );
    expect(screen.getByText('content')).toBeTruthy();
  });

  it('colors a delta by whether its direction is good news', () => {
    ui(
      <TexoKpiRow
        items={[
          {
            label: 'Outstanding',
            value: 12500,
            format: 'currency',
            delta: 0.08,
            goodDirection: 'down',
          },
          { label: 'Savings', value: 900, format: 'currency', delta: 0.08 },
        ]}
      />,
    );
    const [outstanding, savings] = screen.getAllByText('8%');
    expect(outstanding.style.color).toContain('red');
    expect(savings.style.color).toContain('teal');
  });
});
