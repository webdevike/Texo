import { Badge, Card, Container, Divider, Group, NumberFormatter, Paper, SimpleGrid, Stack, Text, ThemeIcon, Title } from '@mantine/core'
import { AreaChart } from '@mantine/charts'
import { IconGasStation, IconTrendingUp, IconTruck } from '@tabler/icons-react'
import { fills, weeks } from './data'

const latest = weeks.at(-1)
const rows = fills
  .filter((f) => f.week === latest)
  .map((f) => ({
    ...f,
    savings: f.gallons * (f.wholesale - f.paid),
    rate: ((f.wholesale - f.paid) / f.wholesale) * 100,
  }))

const total = rows.reduce((sum, r) => sum + r.savings, 0)
const weeklySavings = weeks.map((week) => ({
  week,
  savings: fills
    .filter((f) => f.week === week)
    .reduce((sum, f) => sum + f.gallons * (f.wholesale - f.paid), 0),
}))

export default function App() {
  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <Group justify="space-between" align="center">
          <Stack gap={4}>
            <Title order={1}>Fuel savings</Title>
            <Text c="dimmed" size="sm">{latest} · Sample data · USD per US gallon</Text>
          </Stack>
          <Group gap="sm">
            <ThemeIcon size={48} radius="md" variant="light" color="teal">
              <IconGasStation size={26} />
            </ThemeIcon>
            <Stack gap={0}>
              <Text size="sm" c="dimmed">Fleet savings this week</Text>
              <Title order={2} c="teal">
                <NumberFormatter prefix="$" value={total} decimalScale={2} fixedDecimalScale thousandSeparator />
              </Title>
            </Stack>
          </Group>
        </Group>

        <Stack gap="sm">
          <Group justify="space-between">
            <Title order={3}>Savings by truck</Title>
            <Text size="sm" c="dimmed">{latest}</Text>
          </Group>
          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
            {rows.map((r) => (
              <Card key={r.truck} withBorder radius="md" p="lg">
                <Stack gap="md">
                  <Group justify="space-between" gap="xs">
                    <Group gap="xs">
                      <ThemeIcon color="blue" variant="light" radius="md" size="lg">
                        <IconTruck size={20} />
                      </ThemeIcon>
                      <Text fw={700} size="lg">{r.truck}</Text>
                    </Group>
                    <Badge color="teal" variant="light" size="lg" radius="sm">
                      <NumberFormatter value={r.rate} suffix="%" decimalScale={1} fixedDecimalScale /> saved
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
                      <Text size="sm" c="dimmed">Fuel volume</Text>
                      <Text size="sm" fw={600}>
                        <NumberFormatter value={r.gallons} suffix=" gal" thousandSeparator />
                      </Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Paid / gal</Text>
                      <Text size="sm" fw={600}>
                        <NumberFormatter prefix="$" value={r.paid} decimalScale={2} fixedDecimalScale />
                      </Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Wholesale / gal</Text>
                      <Text size="sm" fw={600}>
                        <NumberFormatter prefix="$" value={r.wholesale} decimalScale={2} fixedDecimalScale />
                      </Text>
                    </Group>
                  </Stack>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
        </Stack>

        <Paper withBorder radius="md" p="lg">
          <Stack gap="lg">
            <Group justify="space-between" align="center">
              <Stack gap={4}>
                <Title order={3}>Savings over time</Title>
                <Text size="sm" c="dimmed">Weekly fleet savings compared with wholesale spend</Text>
              </Stack>
              <Badge variant="light" color="teal" leftSection={<IconTrendingUp size={14} />}>
                {weeks.length} weeks
              </Badge>
            </Group>
            <AreaChart
              h={280}
              data={weeklySavings}
              dataKey="week"
              series={[{ name: 'savings', color: 'teal.6', label: 'Fleet savings' }]}
              curveType="linear"
              valueFormatter={(value) => `$${value.toFixed(2)}`}
            />
          </Stack>
        </Paper>
      </Stack>
    </Container>
  )
}
