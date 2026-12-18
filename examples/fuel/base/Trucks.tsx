import {
  BaseBadge,
  BaseCard,
  BaseGroup,
  BaseSimpleGrid,
  BaseStack,
  BaseText,
  BaseTitle,
} from '@texo/ui';
import { IconTruck } from '@tabler/icons-react';
import { useRows, useSum } from '@fuel/api';

export default function Trucks() {
  const { data: trucks = [] } = useRows('trucks');
  const { data: byTruck = [] } = useSum('invoices', 'truck_id');
  return (
    <BaseStack gap="md">
      <BaseTitle order={2}>Trucks</BaseTitle>
      <BaseSimpleGrid cols={{ base: 1, sm: 2, md: 3 }}>
        {trucks.map((t) => {
          const s = byTruck.find((r) => r.key === t.id);
          return (
            <BaseCard key={t.id} withBorder>
              <BaseGroup justify="space-between">
                <BaseGroup gap="xs">
                  <IconTruck size={18} />
                  <BaseText fw={700}>{t.name}</BaseText>
                </BaseGroup>
                <BaseBadge variant="light">{t.fuel_type}</BaseBadge>
              </BaseGroup>
              <BaseText size="sm" c="dimmed">
                {t.fleet} · {t.tank_gal} gal tank · dispatcher {t.dispatcher}
              </BaseText>
              <BaseText size="sm" mt="xs">
                {s?.count ?? 0} fills ·{' '}
                {Math.round(s?.gallons ?? 0).toLocaleString()} gal ·{' '}
                <BaseText span c="red" fw={600}>
                  ${Math.round(s?.savings ?? 0).toLocaleString()} overpaid
                </BaseText>
              </BaseText>
            </BaseCard>
          );
        })}
      </BaseSimpleGrid>
    </BaseStack>
  );
}
