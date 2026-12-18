import { Badge, Card, Container, Divider, Group, NumberFormatter, Paper, SimpleGrid, Stack, Text, ThemeIcon, Title } from '@mantine/core'
import { AreaChart } from '@mantine/charts'
import { IconGasStation, IconTrendingUp, IconTruck } from '@tabler/icons-react'
import { fills, trucks, weeks } from './data'

const latest = weeks.at(-1)
const rows = trucks.map((truck) => {
  const fill = fills.find((f) => f.week === latest && f.truck === truck)!
  const savings = fill.gallons * (fill.wholesale - fill.paid)
  const rate = ((fill.wholesale - fill.paid) / fill.wholesale) * 100
  return { ...fill, savings, rate }
})

const trend = weeks.map((week) => ({
  week,
  savings: Number(fills
    .filter((f) => f.week === week)
    .reduce((sum, f) => sum + f.gallons * (f.wholesale - f.paid), 0)
    .toFixed(2)),
}))

const total = rows.reduce((sum, r) => sum + r.savings, 0)
const gallons = rows.reduce((sum, r) => sum + r.gallons, 0)
const wholesaleSpend = rows.reduce((sum, r) => sum + r.gallons * r.wholesale, 0)
const fleetRate = (total / wholesaleSpend) * 100

export default function App() {
  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <Group justify="space-between" align="center">
          <Stack gap={4}>
            <Title order={1}>Fuel savings</Title>
            <Text c="dimmed" size="sm">Acme fleet · Sample data · USD per US gallon</Text>
          </Stack>
          <Badge size="lg" variant="light" color="teal" leftSection={<IconGasStation size={16} />}>
            {latest}
          </Badge>
        </Group>

        <Paper withBorder radius="lg" p="lg">
          <Stack gap="lg">
            <Group justify="space-between" align="center">
              <Stack gap={4}>
                <Text size="sm" c="dimmed" fw={500}>Fleet savings this week</Text>
                <Group gap="sm" align="center">
                  <Title order={2} c="teal" fz={36}>
                    <NumberFormatter prefix="$" value={total} decimalScale={2} fixedDecimalScale thousandSeparator />
                  </Title>
                  <Badge color="teal" variant="light" size="lg">
                    <NumberFormatter value={fleetRate} suffix="%" decimalScale={1} fixedDecimalScale /> saved
                  </Badge>
                </Group>
                <Text size="sm" c="dimmed">
                  <NumberFormatter value={gallons} thousandSeparator /> US gallons across {trucks.length} trucks
                </Text>
              </Stack>
              <ThemeIcon size={52} radius="xl" variant="light" color="teal">
                <IconTrendingUp size={28} />
              </ThemeIcon>
            </Group>
            <Divider />
            <Stack gap={4}>
              <Title order={3}>Savings over time</Title>
              <Text size="sm" c="dimmed">Weekly fleet savings against wholesale prices</Text>
            </Stack>
            <AreaChart
              h={260}
              data={trend}
              dataKey="week"
              series={[{ name: 'savings', color: 'teal.6', label: 'Fleet savings' }]}
              curveType="monotone"
              valueFormatter={(value) => `$${value.toFixed(2)}`}
            />
          </Stack>
        </Paper>

        <Stack gap="md">
          <Group justify="space-between" align="center">
            <Title order={2}>Savings by truck</Title>
            <Text size="sm" c="dimmed">{latest}</Text>
          </Group>
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">
            {rows.map((r) => (
              <Card key={r.truck} withBorder radius="lg" p="lg">
                <Stack gap="md">
                  <Group justify="space-between" align="center">
                    <Group gap="xs">
                      <ThemeIcon variant="light" radius="md" color="blue" size="lg">
                        <IconTruck size={20} />
                      </ThemeIcon>
                      <Title order={3}>{r.truck}</Title>
                    </Group>
                    <Badge color="teal" variant="light" size="lg">
                      <NumberFormatter value={r.rate} suffix="%" decimalScale={1} fixedDecimalScale /> saved
                    </Badge>
                  </Group>
                  <Stack gap={2}>
                    <Text size="sm" c="dimmed">Weekly savings</Text>
                    <Text fz={30} fw={700} c="teal">
                      <NumberFormatter prefix="$" value={r.savings} decimalScale={2} fixedDecimalScale thousandSeparator />
                    </Text>
                  </Stack>
                  <Divider />
                  <Stack gap="xs">
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">US gallons</Text>
                      <Text size="sm" fw={600}><NumberFormatter value={r.gallons} thousandSeparator /></Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Paid per gallon</Text>
                      <Text size="sm" fw={600}><NumberFormatter prefix="$" value={r.paid} decimalScale={2} fixedDecimalScale /></Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Wholesale per gallon</Text>
                      <Text size="sm" fw={600}><NumberFormatter prefix="$" value={r.wholesale} decimalScale={2} fixedDecimalScale /></Text>
                    </Group>
                  </Stack>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
          <Text size="xs" c="dimmed">Savings are calculated from the difference between wholesale and paid prices, multiplied by gallons purchased. Percentages use wholesale spend as the baseline.</Text>
        </Stack>
      </Stack>
    </Container>
  )
}
