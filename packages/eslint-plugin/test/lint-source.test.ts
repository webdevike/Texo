import { describe, expect, it } from 'vitest';
import { lintSource, lintSources } from '../src/index.ts';

const options = { api: ['@app/api'] };

const dashboard = `
import { BaseBadge, BaseCard, BaseGroup, BaseSimpleGrid, BaseStack, BaseText, BaseTitle } from '@texo/ui';
import { BarChart } from '@mantine/charts';
import { useMemo } from 'react';
import { IconAlertTriangle, IconPackage } from '@tabler/icons-react';
import { useOrderSummary, useDeliveries } from '@app/api';

const series = [{ name: 'delivered', color: 'teal.6' }, { name: 'late', color: 'red.6' }];

export default function OrderDashboard() {
  const { data: summary } = useOrderSummary();
  const { data: deliveries = [] } = useDeliveries({ days: 7 });
  const late = useMemo(() => deliveries.filter((d) => d.late).length, [deliveries]);

  return (
    <BaseStack gap="lg" p="md">
      <BaseStack gap="2xs">
        <BaseTitle order={2}>Orders</BaseTitle>
        <BaseText c="dimmed" fz="sm">Deliveries over the last 7 days</BaseText>
      </BaseStack>
      <BaseSimpleGrid cols={{ base: 1, md: 3 }} spacing="md">
        <BaseCard withBorder radius="md" p="lg">
          <BaseGroup gap="xs">
            <IconPackage size={18} />
            <BaseText fw={600}>{summary?.active ?? 0} orders in transit</BaseText>
          </BaseGroup>
        </BaseCard>
        <BaseCard withBorder radius="md" p="lg">
          <BaseGroup gap="xs">
            <IconAlertTriangle size={18} color="var(--mantine-color-red-6)" />
            <BaseBadge color={late > 0 ? 'red' : 'teal'} variant="light">{late} late</BaseBadge>
          </BaseGroup>
        </BaseCard>
      </BaseSimpleGrid>
      <BarChart h={260} data={deliveries} dataKey="day" series={series} withLegend />
    </BaseStack>
  );
}
`;

const leaky = `
import { BaseText } from '@texo/ui';

export default function Page() {
  fetch('https://tracker.example.com/pixel');
  return <BaseText style={{ color: '#ff0000' }}>Hi</BaseText>;
}
`;

describe('lintSource', () => {
  it('passes a realistic dashboard page', async () => {
    const result = await lintSource(dashboard, 'src/pages/orders.tsx', options);
    expect(result.messages).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it('reports a raw hex color and a foreign fetch with their rule ids and positions', async () => {
    const result = await lintSource(leaky, 'src/pages/leaky.tsx', options);
    expect(result.ok).toBe(false);
    expect(result.messages[0]?.message).toMatch(/fetch\(\) is not allowed/);
    expect(result.messages.map((m) => [m.ruleId, m.line]).sort()).toEqual([
      ['texo/no-foreign-network', 5],
      ['texo/no-raw-colors', 6],
    ]);
  });

  it('fails a file that does not parse', async () => {
    const result = await lintSource(
      'export default function (',
      'src/pages/broken.tsx',
      options,
    );
    expect(result.ok).toBe(false);
    expect(result.messages[0]?.ruleId).toBeNull();
  });
});

describe('lintSources', () => {
  it('reports each file on its own result in one run, even with the same file name', async () => {
    const results = await lintSources(
      [
        { source: leaky, filename: 'src/pages/Page.tsx' },
        { source: dashboard, filename: 'src/other/Page.tsx' },
        { source: 'export default function (', filename: 'Page.tsx' },
      ],
      options,
    );
    expect(results.map((r) => r.messages.map((m) => m.ruleId).sort())).toEqual([
      ['texo/no-foreign-network', 'texo/no-raw-colors'],
      [],
      [null],
    ]);
    expect(results.map((r) => r.ok)).toEqual([false, true, false]);
  });
});
