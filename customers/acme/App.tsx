import { Badge, Container, Group, NumberFormatter, Paper, Stack, Table, Text, Title } from '@mantine/core'
import { IconGasStation } from '@tabler/icons-react'
import { fills, weeks } from './data'

const latest = weeks.at(-1)
const rows = fills
  .filter((f) => f.week === latest)
  .map((f) => ({ ...f, savings: f.gallons * (f.wholesale - f.paid), rate: ((f.wholesale - f.paid) / f.wholesale) * 100 }))
const total = rows.reduce((sum, r) => sum + r.savings, 0)

export default function App() {
  return (
    <Container size="md" py="xl">
      <Group justify="space-between" align="end" mb="lg">
        <Stack gap={4}>
          <Title order={1}>Fuel savings</Title>
          <Text c="dimmed">{latest} · Sample data · Prices per gallon</Text>
        </Stack>
        <Badge size="lg" variant="light" leftSection={<IconGasStation size={16} />}>
          Saved <NumberFormatter prefix="$" value={total} decimalScale={2} fixedDecimalScale thousandSeparator />
        </Badge>
      </Group>
      <Paper withBorder radius="md">
        <Table striped highlightOnHover verticalSpacing="sm">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Truck</Table.Th>
              <Table.Th ta="right">Gallons</Table.Th>
              <Table.Th ta="right">Paid</Table.Th>
              <Table.Th ta="right">Wholesale</Table.Th>
              <Table.Th ta="right">Savings</Table.Th>
              <Table.Th ta="right">Savings %</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map((r) => (
              <Table.Tr key={r.truck}>
                <Table.Td fw={600}>{r.truck}</Table.Td>
                <Table.Td ta="right">{r.gallons}</Table.Td>
                <Table.Td ta="right"><NumberFormatter prefix="$" value={r.paid} decimalScale={2} fixedDecimalScale /></Table.Td>
                <Table.Td ta="right"><NumberFormatter prefix="$" value={r.wholesale} decimalScale={2} fixedDecimalScale /></Table.Td>
                <Table.Td ta="right" c="teal" fw={600}><NumberFormatter prefix="$" value={r.savings} decimalScale={2} fixedDecimalScale /></Table.Td>
                <Table.Td ta="right" c="teal" fw={600}><NumberFormatter suffix="%" value={r.rate} decimalScale={1} fixedDecimalScale /></Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Paper>
    </Container>
  )
}
