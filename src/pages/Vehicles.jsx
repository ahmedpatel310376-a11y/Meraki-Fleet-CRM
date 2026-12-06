import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { PageHeader, Card, Button, Badge, DataTable, FormModal } from '../components/ui/index.js'
import { useData } from '../context/DataContext.jsx'
import { vehicleFields, buildVehicle } from '../utils/forms.js'
import { MAKES, FUELS, CITIES } from '../services/sampleData.js'

export default function Vehicles() {
  const { db, add, newId } = useData(), nav = useNavigate(), [open, setOpen] = useState(false)
  const rows = db.vehicles.map((v) => { const p = db.policies.filter((x) => x.vehicleId === v.id).sort((a, b) => b.expiry.localeCompare(a.expiry))[0]; return { ...v, owner: db.customers.find((c) => c.id === v.customerId)?.name, insurance: p ? p.status : 'No policy' } })
  const columns = [
    { key: 'reg', header: 'Registration', render: (r) => <span className="font-medium text-white">{r.reg}</span> },
    { key: 'make', header: 'Vehicle', render: (r) => `${r.make} ${r.model}` }, { key: 'fuel', header: 'Fuel' }, { key: 'city', header: 'Location' }, { key: 'rto', header: 'RTO' },
    { key: 'owner', header: 'Owner' }, { key: 'insurance', header: 'Insurance', render: (r) => <Badge tone={r.insurance === 'No policy' ? 'neutral' : undefined}>{r.insurance}</Badge> },
  ]
  return (
    <>
      <PageHeader title="Vehicles" description="Vehicle database with owner and policy status. Showing sample records." actions={<Button icon={Plus} onClick={() => setOpen(true)}>Register vehicle</Button>} />
      <Card bodyClass="p-0"><DataTable columns={columns} rows={rows} searchKeys={['reg', 'owner']} searchPlaceholder="Search registration number…" onRowClick={(r) => nav(`/vehicles/${r.id}`)}
        filters={[{ key: 'make', label: 'makes', options: Object.keys(MAKES) }, { key: 'model', label: 'models', options: Object.values(MAKES).flat() }, { key: 'fuel', label: 'fuels', options: FUELS }, { key: 'city', label: 'locations', options: Object.keys(CITIES) }, { key: 'rto', label: 'RTOs', options: Object.values(CITIES).flat() }]} /></Card>
      <FormModal open={open} onClose={() => setOpen(false)} title="Register vehicle" fields={vehicleFields(db.customers)} submitLabel="Register" onSubmit={(v) => add('vehicles', buildVehicle(v, v.customerId, newId))} />
    </>
  )
}
