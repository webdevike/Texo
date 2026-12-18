import { BaseBadge, BaseCard, BaseGroup, BaseStack, BaseText, BaseTitle, TexoDataTable } from '@texo/ui'
import { useRows } from '@fuel/api'

const columns = [
  {key:'date',label:'Date',width:110},{key:'truck',label:'Truck',width:80},{key:'supplier',label:'Supplier'},
  {key:'gallons',label:'Gallons',align:'right' as const,width:90},{key:'price_paid',label:'Paid/gal',align:'right' as const,width:90},
  {key:'wholesale',label:'Wholesale',align:'right' as const,width:100},{key:'savings',label:'Overpaid',align:'right' as const,width:100}
]

export default function Invoices(){
  const {data:trucks=[]} = useRows('trucks')
  const {data:invoices=[], loading} = useRows('invoices')
  const rows = invoices.map(i=>({...i, id:String(i.id), truck:trucks.find(t=>t.id===i.truck_id)?.name ?? i.truck_id}))
  const total = invoices.reduce((s,i)=>s+i.savings,0)
  return <BaseStack gap="md">
    <BaseGroup justify="space-between">
      <BaseTitle order={2}>Invoices</BaseTitle>
      <BaseGroup gap="xs"><BaseBadge variant="light">{invoices.length} invoices</BaseBadge><BaseBadge color="red" variant="light">${Math.round(total).toLocaleString()} overpaid</BaseBadge></BaseGroup>
    </BaseGroup>
    <BaseCard withBorder p={0} h={560}>
      <TexoDataTable columns={columns} rows={rows} loading={loading}
        renderCell={(c,v)=> typeof v==='number' ? <BaseText size="sm" ta="right" c={c.key==='savings'&&v>0?'red':undefined}>{['price_paid','wholesale'].includes(c.key)?'$'+v.toFixed(3):c.key==='savings'?'$'+v.toFixed(2):v.toLocaleString()}</BaseText> : <BaseText size="sm">{String(v)}</BaseText>}/>
    </BaseCard>
  </BaseStack>
}
