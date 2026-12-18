import { BaseAlert, BaseCard, BaseGroup, BaseSimpleGrid, BaseStack, BaseTable, BaseText, BaseTitle, BaseBadge } from '@texo/ui'
import { BarChart } from '@mantine/charts'
import { IconAlertTriangle, IconGasStation, IconTruck } from '@tabler/icons-react'
import { useRows, useSum } from '@fuel/api'

const usd = (n:number) => n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
const perGal = (savings:number, gallons:number) => gallons > 0 ? savings/gallons : 0

export default function Overview(){
  const {data:trucks=[], error:trucksError} = useRows('trucks')
  const {data:byTruck=[], loading, error:truckSumError} = useSum('invoices','truck_id')
  const {data:bySupplier=[], loading:suppliersLoading, error:supplierError} = useSum('invoices','supplier')
  const error = trucksError || truckSumError || supplierError
  const overpaid = byTruck.reduce((s,r)=>s+r.savings,0)
  const gallons = byTruck.reduce((s,r)=>s+r.gallons,0)
  const invoiceCount = byTruck.reduce((s,r)=>s+r.count,0)
  const chart = byTruck.map(r=>({truck:trucks.find(t=>t.id===r.key)?.name ?? String(r.key), savings:Math.round(r.savings)}))
  const supplierChart = [...bySupplier].sort((a,b)=>b.savings-a.savings).map(s=>({supplier:String(s.key), savings:Math.round(s.savings)}))
  const worst = [...bySupplier].sort((a,b)=>perGal(b.savings,b.gallons)-perGal(a.savings,a.gallons))
  return <BaseStack gap="lg">
    <BaseTitle order={2}>Fuel audit</BaseTitle>
    {error && <BaseAlert color="red" title="Could not load fuel data">Some figures below may be missing or incomplete.</BaseAlert>}
    <BaseCard withBorder p="xl">
      <BaseGroup gap="xs"><IconAlertTriangle size={20}/><BaseText c="dimmed" size="sm">Total overpaid vs fair price, 90 days</BaseText></BaseGroup>
      <BaseText fw={800} c="red" fz={48} lh={1.2}>{loading ? '…' : usd(overpaid)}</BaseText>
      <BaseText c="dimmed" size="sm">{loading ? 'Loading…' : `Across ${invoiceCount.toLocaleString()} invoices · ${usd(perGal(overpaid,gallons)*100)}¢ → $${perGal(overpaid,gallons).toFixed(2)} per gallon`.replace(/^(Across [\d,]+ invoices · ).*→ /,'$1')}</BaseText>
    </BaseCard>
    <BaseSimpleGrid cols={{base:1,sm:2}}>
      <BaseCard withBorder><BaseGroup gap="xs"><IconTruck size={18}/><BaseText c="dimmed" size="sm">Trucks</BaseText></BaseGroup><BaseText fw={700} size="xl">{trucks.length}</BaseText></BaseCard>
      <BaseCard withBorder><BaseGroup gap="xs"><IconGasStation size={18}/><BaseText c="dimmed" size="sm">Gallons, 90 days</BaseText></BaseGroup><BaseText fw={700} size="xl">{Math.round(gallons).toLocaleString()}</BaseText></BaseCard>
    </BaseSimpleGrid>
    <BaseCard withBorder>
      <BaseText fw={600} mb="sm">Savings by supplier (what a fair price would have saved)</BaseText>
      {suppliersLoading ? <BaseText c="dimmed">Loading…</BaseText> :
        supplierChart.length === 0 ? <BaseText c="dimmed">No invoices yet.</BaseText> :
        <BarChart h={280} data={supplierChart} dataKey="supplier" series={[{name:'savings',label:'Savings',color:'red.6'}]} valueFormatter={usd}/>}
    </BaseCard>
    <BaseCard withBorder>
      <BaseText fw={600} mb="sm">Savings by truck (what a fair price would have saved)</BaseText>
      {loading ? <BaseText c="dimmed">Loading…</BaseText> :
        <BarChart h={260} data={chart} dataKey="truck" series={[{name:'savings',label:'Savings',color:'teal.6'}]} valueFormatter={usd}/>}
    </BaseCard>
    <BaseCard withBorder>
      <BaseText fw={600} mb="sm">Worst suppliers (overpaid per gallon)</BaseText>
      <BaseTable striped>
        <BaseTable.Thead><BaseTable.Tr><BaseTable.Th>Supplier</BaseTable.Th><BaseTable.Th ta="right">Invoices</BaseTable.Th><BaseTable.Th ta="right">Per gallon</BaseTable.Th><BaseTable.Th ta="right">Overpaid</BaseTable.Th></BaseTable.Tr></BaseTable.Thead>
        <BaseTable.Tbody>{worst.map((s,i)=><BaseTable.Tr key={s.key}>
          <BaseTable.Td>{s.key} {i===0 && <BaseBadge color="red" size="sm" ml={4}>worst</BaseBadge>}</BaseTable.Td>
          <BaseTable.Td ta="right">{s.count}</BaseTable.Td>
          <BaseTable.Td ta="right">${perGal(s.savings,s.gallons).toFixed(2)}</BaseTable.Td>
          <BaseTable.Td ta="right">{usd(s.savings)}</BaseTable.Td>
        </BaseTable.Tr>)}</BaseTable.Tbody>
      </BaseTable>
    </BaseCard>
  </BaseStack>
}
