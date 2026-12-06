import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import { PageHeader, Card, Button, Badge, DataTable, FormModal, Avatar } from '../components/ui/index.js'
import { useData } from '../context/DataContext.jsx'
import { ROLES, CITIES, iso } from '../services/sampleData.js'

export default function Employees() {
  const { db, add, newId } = useData(), nav = useNavigate(), [open, setOpen] = useState(false)
  const rows = db.employees.map((e) => ({ ...e, leads: db.leads.filter((l) => l.assignee === e.id).length, state: e.active ? 'Active' : 'Inactive' }))
  const fields = [{ name: 'name', label: 'Full name', required: true }, { name: 'email', label: 'Email', type: 'email', required: true, pattern: /^\S+@\S+\.\S+$/, patternMsg: 'Invalid email' }, { name: 'phone', label: 'Mobile', pattern: /^\d{10}$/, patternMsg: '10 digits' }, { name: 'role', label: 'Role', type: 'select', options: ROLES, required: true }, { name: 'city', label: 'Location', type: 'select', options: Object.keys(CITIES) }]
  return (
    <>
      <PageHeader title="Employees" description="Team members, roles and lead workload." actions={<Button icon={UserPlus} onClick={() => setOpen(true)}>Add employee</Button>} />
      <Card bodyClass="p-0"><DataTable rows={rows} searchKeys={['name', 'email', 'id']} onRowClick={(r) => nav(`/employees/${r.id}`)} filters={[{ key: 'role', label: 'roles', options: ROLES }, { key: 'state', label: 'statuses', options: ['Active', 'Inactive'] }]}
        columns={[{ key: 'name', header: 'Employee', render: (r) => <span className="flex items-center gap-2.5"><Avatar name={r.name} size="h-8 w-8" /><span><span className="block font-medium text-white">{r.name}</span><span className="text-xs text-slate-500">{r.email}</span></span></span> }, { key: 'role', header: 'Role', render: (r) => <Badge tone="info">{r.role}</Badge> }, { key: 'city', header: 'Location' }, { key: 'leads', header: 'Leads assigned', align: 'right' }, { key: 'state', header: 'Status', render: (r) => <Badge tone={r.active ? 'success' : 'neutral'}>{r.state}</Badge> }]} /></Card>
      <FormModal open={open} onClose={() => setOpen(false)} title="Register employee" fields={fields} submitLabel="Register" onSubmit={(v) => add('employees', { id: newId('E'), name: v.name, role: v.role, email: v.email, phone: v.phone || '', city: v.city || '', active: true, joined: iso(new Date()) })} />
    </>
  )
}
