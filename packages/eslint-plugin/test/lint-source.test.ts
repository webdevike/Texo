import { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';
import texo, { lintSource, recommended } from '../src/index.ts';

const options = { api: ['@fuel/api'] };

const dashboard = `
import { BaseBadge, BaseCard, BaseGroup, BaseSimpleGrid, BaseStack, BaseText, BaseTitle } from '@texo/ui';
import { BarChart } from '@mantine/charts';
import { useMemo } from 'react';
import { IconAlertTriangle, IconTruck } from '@tabler/icons-react';
import { useFleetSummary, useDeliveries } from '@fuel/api';

const series = [{ name: 'delivered', color: 'teal.6' }, { name: 'late', color: 'red.6' }];

export default function FleetDashboard() {
  const { data: summary } = useFleetSummary();
  const { data: deliveries = [] } = useDeliveries({ days: 7 });
  const late = useMemo(() => deliveries.filter((d) => d.late).length, [deliveries]);

  return (
    <BaseStack gap="lg" p="md">
      <BaseStack gap="2xs">
        <BaseTitle order={2}>Fleet</BaseTitle>
        <BaseText c="dimmed" fz="sm">Deliveries over the last 7 days</BaseText>
      </BaseStack>
      <BaseSimpleGrid cols={{ base: 1, md: 3 }} spacing="md">
        <BaseCard withBorder radius="md" p="lg">
          <BaseGroup gap="xs">
            <IconTruck size={18} />
            <BaseText fw={600}>{summary?.active ?? 0} trucks on the road</BaseText>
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
    const result = await lintSource(dashboard, 'src/pages/fleet.tsx', options);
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
    const result = await lintSource('export default function (', 'src/pages/broken.tsx', options);
    expect(result.ok).toBe(false);
    expect(result.messages[0]?.ruleId).toBeNull();
  });
});

describe('recommended config', () => {
  const linter = new Linter({ configType: 'flat' });

  it('enables every rule as an error with the API client', () => {
    const errors = linter.verify("import { x } from '@fuel/api';\nimport y from 'lodash';", recommended(options), 'app/page.tsx');
    expect(errors.map((e) => e.ruleId)).toEqual(['texo/allowed-imports']);
    expect(errors[0]?.severity).toBe(2);
    expect(Object.keys(texo.rules ?? {}).sort()).toEqual(
      ['allowed-imports', 'no-foreign-network', 'no-raw-colors', 'no-raw-html', 'no-raw-px'].sort(),
    );
  });

  it('leaves raw values alone in theme files', () => {
    const code = "export const brand = { style: { color: '#7c3aed', padding: '12px' } };";
    expect(linter.verify(code, texo.configs.recommended, 'app/theme.ts')).toEqual([]);
    expect(linter.verify(code, texo.configs.recommended, 'app/page.ts').map((e) => e.ruleId)).toEqual([
      'texo/no-raw-colors',
      'texo/no-raw-px',
    ]);
  });
});
