import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import { PageHeader, Card, Button, Badge, DataTable, FormModal, Avatar } from '../components/ui/index.js'
import { useData } from '../context/DataContext.jsx'
import { CUSTOMER_FIELDS, buildCustomer } from '../utils/forms.js'
import { CITIES, CATEGORIES, TAGS } from '../services/sampleData.js'

export default function Customers() {
  const { db, add, newId } = useData(), nav = useNavigate(), [open, setOpen] = useState(false)
  const rows = db.customers.map((c) => ({ ...c, vehicles: db.vehicles.filter((v) => v.customerId === c.id).length, tag: c.tags[0] || '' }))
  const columns = [
    { key: 'name', header: 'Customer', render: (r) => <span className="flex items-center gap-2.5"><Avatar name={r.name} size="h-8 w-8" /><span><span className="block font-medium text-white">{r.name}</span><span className="text-xs text-slate-500">{r.id}</span></span></span> },
    { key: 'phone', header: 'Phone' }, { key: 'city', header: 'City' }, { key: 'category', header: 'Category' },
    { key: 'tag', header: 'Tags', render: (r) => <span className="flex gap-1">{r.tags.map((t) => <Badge key={t} tone="info">{t}</Badge>)}</span> },
    { key: 'vehicles', header: 'Vehicles', align: 'right' }, { key: 'joined', header: 'Joined' },
  ]
  return (
    <>
      <PageHeader title="Customers" description="Search, filter and manage customer records." actions={<Button icon={UserPlus} onClick={() => setOpen(true)}>Add customer</Button>} />
      <Card bodyClass="p-0"><DataTable columns={columns} rows={rows} searchKeys={['name', 'phone', 'email', 'id']} searchPlaceholder="Search name, phone, email…" onRowClick={(r) => nav(`/customers/${r.id}`)}
        filters={[{ key: 'city', label: 'cities', options: Object.keys(CITIES) }, { key: 'category', label: 'categories', options: CATEGORIES }, { key: 'tag', label: 'tags', options: TAGS }]} /></Card>
      <FormModal open={open} onClose={() => setOpen(false)} title="Register customer" fields={CUSTOMER_FIELDS} submitLabel="Register" onSubmit={(v) => add('customers', buildCustomer(v, newId))} />
    </>
  )
}
