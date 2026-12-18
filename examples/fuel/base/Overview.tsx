import {
  BaseCard,
  BaseGroup,
  BaseSimpleGrid,
  BaseStack,
  BaseTable,
  BaseText,
  BaseTitle,
  BaseBadge,
} from '@texo/ui';
import { BarChart } from '@mantine/charts';
import {
  IconAlertTriangle,
  IconGasStation,
  IconTruck,
} from '@tabler/icons-react';
import { useRows, useSum } from '@fuel/api';

const usd = (n: number) =>
  n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });

export default function Overview() {
  const { data: trucks = [] } = useRows('trucks');
  const { data: byTruck = [], loading } = useSum('invoices', 'truck_id');
  const { data: bySupplier = [] } = useSum('invoices', 'supplier');
  const overpaid = byTruck.reduce((s, r) => s + r.savings, 0);
  const gallons = byTruck.reduce((s, r) => s + r.gallons, 0);
  const chart = byTruck.map((r) => ({
    truck: trucks.find((t) => t.id === r.key)?.name ?? String(r.key),
    savings: Math.round(r.savings),
  }));
  const worst = [...bySupplier].sort(
    (a, b) => b.savings / b.gallons - a.savings / a.gallons,
  );
  return (
    <BaseStack gap="lg">
      <BaseTitle order={2}>Fuel audit</BaseTitle>
      <BaseSimpleGrid cols={{ base: 1, sm: 3 }}>
        <BaseCard withBorder>
          <BaseGroup gap="xs">
            <IconTruck size={18} />
            <BaseText c="dimmed" size="sm">
              Trucks
            </BaseText>
          </BaseGroup>
          <BaseText fw={700} size="xl">
            {trucks.length}
          </BaseText>
        </BaseCard>
        <BaseCard withBorder>
          <BaseGroup gap="xs">
            <IconGasStation size={18} />
            <BaseText c="dimmed" size="sm">
              Gallons, 90 days
            </BaseText>
          </BaseGroup>
          <BaseText fw={700} size="xl">
            {Math.round(gallons).toLocaleString()}
          </BaseText>
        </BaseCard>
        <BaseCard withBorder>
          <BaseGroup gap="xs">
            <IconAlertTriangle size={18} />
            <BaseText c="dimmed" size="sm">
              Overpaid vs fair price
            </BaseText>
          </BaseGroup>
          <BaseText fw={700} size="xl" c="red">
            {usd(overpaid)}
          </BaseText>
        </BaseCard>
      </BaseSimpleGrid>
      <BaseCard withBorder>
        <BaseText fw={600} mb="sm">
          Savings by truck (what a fair price would have saved)
        </BaseText>
        {loading ? (
          <BaseText c="dimmed">Loading…</BaseText>
        ) : (
          <BarChart
            h={260}
            data={chart}
            dataKey="truck"
            series={[{ name: 'savings', label: 'Savings', color: 'teal.6' }]}
            valueFormatter={usd}
          />
        )}
      </BaseCard>
      <BaseCard withBorder>
        <BaseText fw={600} mb="sm">
          Worst suppliers (overpaid per gallon)
        </BaseText>
        <BaseTable striped>
          <BaseTable.Thead>
            <BaseTable.Tr>
              <BaseTable.Th>Supplier</BaseTable.Th>
              <BaseTable.Th ta="right">Invoices</BaseTable.Th>
              <BaseTable.Th ta="right">Per gallon</BaseTable.Th>
              <BaseTable.Th ta="right">Overpaid</BaseTable.Th>
            </BaseTable.Tr>
          </BaseTable.Thead>
          <BaseTable.Tbody>
            {worst.map((s, i) => (
              <BaseTable.Tr key={s.key}>
                <BaseTable.Td>
                  {s.key}{' '}
                  {i === 0 && (
                    <BaseBadge color="red" size="sm" ml="2xs">
                      worst
                    </BaseBadge>
                  )}
                </BaseTable.Td>
                <BaseTable.Td ta="right">{s.count}</BaseTable.Td>
                <BaseTable.Td ta="right">
                  ${(s.savings / s.gallons).toFixed(2)}
                </BaseTable.Td>
                <BaseTable.Td ta="right">{usd(s.savings)}</BaseTable.Td>
              </BaseTable.Tr>
            ))}
          </BaseTable.Tbody>
        </BaseTable>
      </BaseCard>
    </BaseStack>
  );
}
