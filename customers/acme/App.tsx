import { Badge, Card, Container, Divider, Group, NumberFormatter, Paper, SimpleGrid, Stack, Text, ThemeIcon, Title } from '@mantine/core'
import { BarChart } from '@mantine/charts'
import { IconGasStation, IconTrendingUp, IconTruck } from '@tabler/icons-react'
import { fills, trucks, weeks } from './data'

const latest = weeks.at(-1)
const rows = trucks.map((truck) => {
  const fill = fills.find((f) => f.week === latest && f.truck === truck)!
  return {
    ...fill,
    savings: fill.gallons * (fill.wholesale - fill.paid),
    rate: ((fill.wholesale - fill.paid) / fill.wholesale) * 100,
  }
})

const weeklySavings = weeks.map((week) => ({
  week,
  savings: fills
    .filter((f) => f.week === week)
    .reduce((sum, f) => sum + f.gallons * (f.wholesale - f.paid), 0),
}))

const total = rows.reduce((sum, r) => sum + r.savings, 0)
const wholesaleSpend = rows.reduce((sum, r) => sum + r.gallons * r.wholesale, 0)
const fleetRate = (total / wholesaleSpend) * 100

export default function App() {
  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <Group justify="space-between" align="center">
          <Stack gap={4}>
            <Title order={1}>Fuel savings</Title>
            <Text c="dimmed" size="sm">Acme fleet · {latest} · Sample data</Text>
          </Stack>
          <Group gap="sm">
            <ThemeIcon size={48} radius="md" variant="light" color="teal">
              <IconGasStation size={26} />
            </ThemeIcon>
            <Stack gap={0}>
              <Text size="xs" c="dimmed" fw={600}>FLEET SAVINGS</Text>
              <Group gap="xs" align="center">
                <Title order={2} c="teal">
                  <NumberFormatter prefix="$" value={total} decimalScale={2} fixedDecimalScale thousandSeparator />
                </Title>
                <Badge color="teal" variant="light">
                  <NumberFormatter value={fleetRate} suffix="%" decimalScale={1} fixedDecimalScale />
                </Badge>
              </Group>
            </Stack>
          </Group>
        </Group>

        <Paper withBorder radius="lg" p="lg">
          <Stack gap="lg">
            <Group justify="space-between" align="center">
              <Group gap="sm">
                <ThemeIcon color="teal" variant="light" radius="md" size="lg">
                  <IconTrendingUp size={20} />
                </ThemeIcon>
                <Stack gap={2}>
                  <Title order={3}>Savings over time</Title>
                  <Text size="sm" c="dimmed">Weekly fleet savings against wholesale prices</Text>
                </Stack>
              </Group>
              <Badge variant="light" color="gray">USD</Badge>
            </Group>
            <BarChart
              h={240}
              data={weeklySavings}
              dataKey="week"
              series={[{ name: 'savings', color: 'teal.6', label: 'Fleet savings' }]}
              valueFormatter={(value) => `$${value.toFixed(2)}`}
            />
          </Stack>
        </Paper>

        <Stack gap="md">
          <Group justify="space-between" align="center">
            <Title order={3}>Savings by truck</Title>
            <Text size="sm" c="dimmed">{latest} · USD per US gallon</Text>
          </Group>
          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
            {rows.map((r) => (
              <Card key={r.truck} withBorder radius="lg" p="lg">
                <Stack gap="md">
                  <Group justify="space-between" gap="xs">
                    <Group gap="xs">
                      <ThemeIcon variant="light" color="blue" radius="md" size="lg">
                        <IconTruck size={20} />
                      </ThemeIcon>
                      <Text fw={700} size="lg">{r.truck}</Text>
                    </Group>
                    <Badge color="teal" variant="light" size="lg">
                      <NumberFormatter value={r.rate} suffix="% saved" decimalScale={1} fixedDecimalScale />
                    </Badge>
                  </Group>
                  <Stack gap={2}>
                    <Text size="sm" c="dimmed">Weekly savings</Text>
                    <Title order={2} c="teal">
                      <NumberFormatter prefix="$" value={r.savings} decimalScale={2} fixedDecimalScale thousandSeparator />
                    </Title>
                  </Stack>
                  <Divider />
                  <Stack gap="xs">
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Gallons</Text>
                      <Text size="sm" fw={600}><NumberFormatter value={r.gallons} thousandSeparator /></Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Paid / gal</Text>
                      <Text size="sm" fw={600}><NumberFormatter prefix="$" value={r.paid} decimalScale={2} fixedDecimalScale /></Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Wholesale / gal</Text>
                      <Text size="sm" fw={600}><NumberFormatter prefix="$" value={r.wholesale} decimalScale={2} fixedDecimalScale /></Text>
                    </Group>
                  </Stack>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
          <Text size="xs" c="dimmed">Savings percentages are calculated against wholesale spend.</Text>
        </Stack>
      </Stack>
    </Container>
  )
}
