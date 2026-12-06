import { useParams, useNavigate } from 'react-router-dom'
import { PageHeader, Card, Badge, EmptyState, Button, KV, BackLink, Select } from '../components/ui/index.js'
import PermissionMatrix from '../components/common/PermissionMatrix.jsx'
import { useData } from '../context/DataContext.jsx'
import { ROLES, STAGES, PERMISSIONS } from '../services/sampleData.js'

export default function EmployeeProfile() {
  const { id } = useParams(), nav = useNavigate(), { db, update } = useData()
  const e = db.employees.find((x) => x.id === id)
  if (!e) return <EmptyState title="Employee not found" action={<Button onClick={() => nav('/employees')}>Back to employees</Button>} />
  const leads = db.leads.filter((l) => l.assignee === id), acts = (db.activity || []).filter((a) => a.employeeId === id)
  return (
    <>
      <BackLink to="/employees">All employees</BackLink>
      <PageHeader title={e.name} description={`${e.id} · Joined ${e.joined}`} badge={<Badge tone={e.active ? 'success' : 'neutral'}>{e.active ? 'Active' : 'Inactive'}</Badge>} actions={<Button variant="secondary" onClick={() => update('employees', id, { active: !e.active }, 'Status changed (session only)')}>{e.active ? 'Deactivate' : 'Activate'}</Button>} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Profile"><dl className="grid grid-cols-2 gap-4"><KV k="Email" v={e.email} /><KV k="Mobile" v={e.phone} /><KV k="Location" v={e.city} /><KV k="Leads" v={leads.length} /></dl>
          <div className="mt-4"><Select label="Role assignment" value={e.role} onChange={(ev) => update('employees', id, { role: ev.target.value }, `Role changed to ${ev.target.value} (session only)`)} options={ROLES.map((r) => ({ value: r, label: r }))} /></div></Card>
        <Card title="Lead assignment overview" className="lg:col-span-2"><div className="grid grid-cols-3 gap-3 sm:grid-cols-6">{STAGES.map((s) => <div key={s} className="rounded-lg bg-navy-900 p-3 text-center"><div className="text-lg font-semibold text-white">{leads.filter((l) => l.status === s).length}</div><div className="text-[11px] text-slate-500">{s}</div></div>)}</div></Card>
        <Card title={`Permissions · ${e.role}`} className="lg:col-span-2"><PermissionMatrix roles={[e.role]} perms={PERMISSIONS} /></Card>
        <Card title="Recent activity"><ul className="space-y-3">{acts.length ? acts.map((a) => <li key={a.id} className="text-sm text-slate-200">{a.text}<div className="text-xs text-slate-500">{a.date}</div></li>) : <li className="text-xs text-slate-500">No recent activity</li>}</ul></Card>
      </div>
    </>
  )
}
