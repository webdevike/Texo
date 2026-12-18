import { BaseAlert, BaseBadge, BaseButton, BaseCard, BaseGroup, BaseModal, BaseSimpleGrid, BaseStack, BaseText, BaseTitle, TexoDataTable } from '@texo/ui'
import { Anchor } from '@mantine/core'
import { LineChart } from '@mantine/charts'
import { DatePickerInput } from '@mantine/dates'
import { useDisclosure, useSetState } from '@mantine/hooks'
import { IconCalendar } from '@tabler/icons-react'
import { fairMargin, useMe, useRows, useSum } from '@fuel/api'
import type { Invoice } from '@fuel/api'

const WINDOW_DAYS = 14
const DAY_MS = 24 * 60 * 60 * 1000

const columns = [
  {key:'date',label:'Date',width:110},{key:'truck',label:'Truck',width:80},{key:'supplier',label:'Supplier'},
  {key:'gallons',label:'Gallons',align:'right' as const,width:90},{key:'price_paid',label:'Paid/gal',align:'right' as const,width:90},
  {key:'wholesale',label:'Wholesale',align:'right' as const,width:100},{key:'savings',label:'Overpaid',align:'right' as const,width:100}
]

type Range = [string|null, string|null]
type State = { picker: Range; applied: [string,string]|null; invoice: Invoice|null }

const iso = (d:Date) => d.toISOString().slice(0,10)
const perGal = (n:number) => '$'+n.toFixed(3)
const money = (n:number) => n.toLocaleString('en-US',{style:'currency',currency:'USD'})

export default function Invoices(){
  const me = useMe()
  const dispatcher = me?.name ?? 'Sam'
  const [state, setState] = useSetState<State>({picker:[null,null], applied:null, invoice:null})
  const [opened, {open, close}] = useDisclosure(false)
  const {data:trucks=[], loading:trucksLoading, error:trucksError} = useRows('trucks', {dispatcher})
  // The default window ends on the most recent invoice date in the data, so it stays "the last 2 weeks" of what exists.
  const {data:byDate=[], loading:datesLoading} = useSum('invoices','date')
  const dates = byDate.map(r=>String(r.key)).sort()
  const earliest = dates[0]
  const latest = dates[dates.length-1]
  const defaultTo = latest ?? iso(new Date())
  const defaultFrom = iso(new Date(new Date(defaultTo+'T00:00:00Z').getTime() - (WINDOW_DAYS-1)*DAY_MS))
  const custom = state.applied !== null
  const from = state.applied ? state.applied[0] : defaultFrom
  const to = state.applied ? state.applied[1] : defaultTo
  const {data:invoices=[], loading:invoicesLoading, error:invoicesError} = useRows('invoices', {from, to})
  // Every fill of the clicked invoice's truck, for the price vs wholesale chart (-1 matches no truck until one is clicked).
  const selected = state.invoice
  const {data:truckFills=[], loading:fillsLoading, error:fillsError} = useRows('invoices', {truck_id: selected?.truck_id ?? -1})

  const loading = trucksLoading || datesLoading || invoicesLoading
  const error = trucksError || invoicesError
  const mine = invoices
    .filter(i=>trucks.some(t=>t.id===i.truck_id))
    .sort((a,b)=> a.date<b.date ? 1 : a.date>b.date ? -1 : 0)
  const rows = mine.map(i=>({...i, id:String(i.id), truck:trucks.find(t=>t.id===i.truck_id)?.name ?? i.truck_id}))
  const total = mine.reduce((s,i)=>s+i.savings,0)

  const pickerValue:Range = state.picker[0] || state.picker[1] ? state.picker : [from, to]
  const onRange = (v:Range) => setState({
    picker: v,
    applied: v[0] && v[1] ? [v[0], v[1]] : !v[0] && !v[1] ? null : state.applied
  })
  const reset = () => setState({picker:[null,null], applied:null})
  const show = (id:string) => {
    const invoice = mine.find(i=>String(i.id)===id)
    if(!invoice) return
    setState({invoice})
    open()
  }

  const selectedTruck = selected ? trucks.find(t=>t.id===selected.truck_id) : undefined
  const truckName = selectedTruck?.name ?? (selected ? 'Truck '+selected.truck_id : '')
  const chart = [...truckFills]
    .sort((a,b)=> a.date<b.date ? -1 : a.date>b.date ? 1 : 0)
    .map(i=>({date:i.date, price_paid:i.price_paid, wholesale:i.wholesale}))

  const fmt = (key:string, v:number) => ['price_paid','wholesale'].includes(key) ? perGal(v) : key==='savings' ? '$'+v.toFixed(2) : v.toLocaleString()

  return <BaseStack gap="md">
    <BaseGroup justify="space-between" align="flex-end">
      <BaseStack gap={2}>
        <BaseTitle order={2}>My trucks' invoices</BaseTitle>
        <BaseText size="sm" c="dimmed">{custom ? 'Custom range' : 'Last 2 weeks'} ({from} to {to}) · {trucks.length} trucks dispatched by {dispatcher}</BaseText>
      </BaseStack>
      <BaseGroup gap="xs" align="flex-end">
        <DatePickerInput type="range" label="Date range" placeholder="Pick dates" valueFormat="YYYY-MM-DD" w={260}
          leftSection={<IconCalendar size={16}/>} value={pickerValue} onChange={onRange}
          minDate={earliest} maxDate={latest} allowSingleDateInRange/>
        {custom && <BaseButton variant="light" onClick={reset}>Last 2 weeks</BaseButton>}
      </BaseGroup>
    </BaseGroup>
    <BaseGroup gap="xs">
      <BaseBadge variant="light">{mine.length} invoices</BaseBadge>
      <BaseBadge color="red" variant="light">${Math.round(total).toLocaleString()} overpaid</BaseBadge>
      <BaseText size="xs" c="dimmed">Click an invoice for details</BaseText>
    </BaseGroup>
    {error && <BaseAlert color="red" title="Could not load invoices">{String(error)}</BaseAlert>}
    {!loading && !error && rows.length===0
      ? <BaseCard withBorder><BaseText c="dimmed">No invoices for your trucks between {from} and {to}.</BaseText></BaseCard>
      : <BaseCard withBorder p={0} h={560}>
          <TexoDataTable columns={columns} rows={rows} loading={loading}
            renderCell={(c,v,row)=> c.key==='date'
              ? <Anchor component="button" type="button" size="sm" onClick={()=>show(String(row.id))} aria-label={'Open invoice details for '+String(v)}>{String(v)}</Anchor>
              : typeof v==='number'
                ? <BaseText size="sm" ta="right" style={{cursor:'pointer'}} onClick={()=>show(String(row.id))} c={c.key==='savings'&&v>0?'red':undefined}>{fmt(c.key,v)}</BaseText>
                : <BaseText size="sm" style={{cursor:'pointer'}} onClick={()=>show(String(row.id))}>{String(v)}</BaseText>}/>
        </BaseCard>}

    <BaseModal opened={opened} onClose={close} size="xl" title={selected ? 'Invoice #'+selected.id+' · '+truckName+' · '+selected.date : 'Invoice'}>
      {selected && <BaseStack gap="md">
        <BaseGroup gap="xs">
          <BaseBadge variant="light">{truckName}</BaseBadge>
          {selectedTruck && <BaseBadge variant="light" color="gray">{selectedTruck.fleet}</BaseBadge>}
          {selectedTruck && <BaseBadge variant="light" color="gray">{selectedTruck.fuel_type}</BaseBadge>}
          <BaseBadge variant="light" color={selected.savings>0?'red':'teal'}>{selected.savings>0 ? money(selected.savings)+' overpaid' : money(-selected.savings)+' under fair price'}</BaseBadge>
        </BaseGroup>
        <BaseSimpleGrid cols={{base:2,sm:4}}>
          <BaseStack gap={0}><BaseText size="xs" c="dimmed">Date</BaseText><BaseText fw={600}>{selected.date}</BaseText></BaseStack>
          <BaseStack gap={0}><BaseText size="xs" c="dimmed">Supplier</BaseText><BaseText fw={600}>{selected.supplier}</BaseText></BaseStack>
          <BaseStack gap={0}><BaseText size="xs" c="dimmed">Region</BaseText><BaseText fw={600}>{selected.region}</BaseText></BaseStack>
          <BaseStack gap={0}><BaseText size="xs" c="dimmed">Gallons</BaseText><BaseText fw={600}>{selected.gallons.toLocaleString()}</BaseText></BaseStack>
          <BaseStack gap={0}><BaseText size="xs" c="dimmed">Paid per gallon</BaseText><BaseText fw={600}>{perGal(selected.price_paid)}</BaseText></BaseStack>
          <BaseStack gap={0}><BaseText size="xs" c="dimmed">Wholesale that day</BaseText><BaseText fw={600}>{perGal(selected.wholesale)}</BaseText></BaseStack>
          <BaseStack gap={0}><BaseText size="xs" c="dimmed">Fair margin</BaseText><BaseText fw={600}>{perGal(fairMargin)}</BaseText></BaseStack>
          <BaseStack gap={0}><BaseText size="xs" c="dimmed">Invoice total</BaseText><BaseText fw={600}>{money(selected.gallons*selected.price_paid)}</BaseText></BaseStack>
        </BaseSimpleGrid>
        <BaseCard withBorder>
          <BaseText fw={600}>Price paid vs wholesale · {truckName}</BaseText>
          <BaseText size="xs" c="dimmed" mb="sm">All {chart.length} fills for this truck in the data (not limited to the date range); the marked date is this invoice.</BaseText>
          {fillsError ? <BaseAlert color="red" title="Could not load this truck's fills">{String(fillsError)}</BaseAlert>
            : fillsLoading ? <BaseText c="dimmed">Loading…</BaseText>
            : chart.length===0 ? <BaseText c="dimmed">No fills found for this truck.</BaseText>
            : <LineChart h={280} data={chart} dataKey="date" withLegend curveType="linear"
                series={[{name:'price_paid',label:'Paid per gallon',color:'red.6'},{name:'wholesale',label:'Wholesale',color:'teal.6'}]}
                yAxisProps={{domain:['auto','auto']}} valueFormatter={perGal}
                referenceLines={[{x:selected.date,label:'This invoice',color:'gray.5'}]}/>}
        </BaseCard>
      </BaseStack>}
    </BaseModal>
  </BaseStack>
}
