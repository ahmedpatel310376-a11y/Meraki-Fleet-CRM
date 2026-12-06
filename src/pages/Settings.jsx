import { useState } from 'react'
import { PageHeader, Card, Tabs, Button, Input, Select, Badge, Modal, KV } from '../components/ui/index.js'
import PermissionMatrix from '../components/common/PermissionMatrix.jsx'
import { useData } from '../context/DataContext.jsx'
import { ROLES, PERMISSIONS } from '../services/sampleData.js'
import { cn } from '../utils/cn.js'

const Toggle = ({ on, onChange, label }) => <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cn('relative h-5 w-9 rounded-full transition-colors', on ? 'bg-accent' : 'bg-navy-600')}><span className={cn('absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all', on ? 'left-[18px]' : 'left-0.5')} /></button>
const NOTIFS = ['Insurance renewals due', 'Service reminders', 'New lead assigned', 'Campaign completed', 'Customer messages']
const INTEG = [['WhatsApp Business API', 'Conversations and campaigns'], ['SMS gateway', 'Reminders and alerts'], ['Telephony / call logs', 'Call history sync'], ['Email provider', 'Email campaigns']]
const DB = [['Database (Supabase)', 'Not connected'], ['Authentication', 'Not configured'], ['File storage', 'Not configured'], ['Data source', 'Sample data in browser memory']]

export default function Settings() {
  const { notify } = useData(), [tab, setTab] = useState('business'), [n, setN] = useState(Object.fromEntries(NOTIFS.map((x) => [x, true]))), [integ, setInteg] = useState(null)
  const [biz, setBiz] = useState({ name: 'Meraki Fleet', gst: '', phone: '', city: 'Mumbai', state: 'Maharashtra' }), [me, setMe] = useState({ name: 'Admin User', email: 'admin@merakifleet.in', role: 'Super Admin' })
  const save = (e) => { e.preventDefault(); notify('Saved for this session only — not stored in a database') }
  return (
    <>
      <PageHeader title="Settings" description="Workspace, account and integration preferences." />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'business', label: 'Business profile' }, { id: 'user', label: 'User profile' }, { id: 'roles', label: 'Roles & permissions' }, { id: 'notif', label: 'Notifications' }, { id: 'integ', label: 'Communication integrations' }, { id: 'db', label: 'Database status' }]} />
      <div className="mt-5">
        {tab === 'business' && <Card title="Business profile"><form onSubmit={save} className="grid max-w-2xl gap-3 sm:grid-cols-2"><Input label="Business name" value={biz.name} onChange={(e) => setBiz({ ...biz, name: e.target.value })} /><Input label="GSTIN" value={biz.gst} onChange={(e) => setBiz({ ...biz, gst: e.target.value })} /><Input label="Phone" value={biz.phone} onChange={(e) => setBiz({ ...biz, phone: e.target.value })} /><Input label="City" value={biz.city} onChange={(e) => setBiz({ ...biz, city: e.target.value })} /><div className="sm:col-span-2"><Button type="submit">Save changes</Button></div></form></Card>}
        {tab === 'user' && <Card title="User profile"><form onSubmit={save} className="grid max-w-2xl gap-3 sm:grid-cols-2"><Input label="Name" value={me.name} onChange={(e) => setMe({ ...me, name: e.target.value })} /><Input label="Email" type="email" value={me.email} onChange={(e) => setMe({ ...me, email: e.target.value })} /><Select label="Role" value={me.role} onChange={(e) => setMe({ ...me, role: e.target.value })} options={ROLES.map((r) => ({ value: r, label: r }))} /><div className="flex items-end"><Button type="submit">Save changes</Button></div></form></Card>}
        {tab === 'roles' && <Card title="Role permissions" subtitle="Display only — enforcement arrives with authentication"><PermissionMatrix roles={ROLES} perms={PERMISSIONS} /></Card>}
        {tab === 'notif' && <Card title="Notification preferences"><ul className="max-w-lg divide-y divide-navy-600/40">{NOTIFS.map((x) => <li key={x} className="flex items-center justify-between py-3 text-sm text-slate-200">{x}<Toggle label={x} on={n[x]} onChange={(v) => setN({ ...n, [x]: v })} /></li>)}</ul></Card>}
        {tab === 'integ' && <div className="grid gap-4 md:grid-cols-2">{INTEG.map(([t, d]) => <Card key={t} title={t} subtitle={d} action={<Badge tone="neutral">Not connected</Badge>}><Button variant="secondary" size="sm" onClick={() => setInteg(t)}>Configure</Button></Card>)}</div>}
        {tab === 'db' && <Card title="Database & integration status"><dl className="grid gap-4 sm:grid-cols-2">{DB.map(([k, v]) => <div key={k} className="flex items-center justify-between rounded-lg bg-navy-900 px-4 py-3"><span className="text-sm text-slate-300">{k}</span><Badge tone={v.startsWith('Sample') ? 'warning' : 'neutral'}>{v}</Badge></div>)}</dl></Card>}
      </div>
      <Modal open={!!integ} onClose={() => setInteg(null)} title={integ || ''} footer={<Button onClick={() => setInteg(null)}>Close</Button>}><p className="text-sm text-slate-300">Connecting {integ} requires backend credentials and is planned for a later stage. Nothing is configured or sent from this interface.</p></Modal>
    </>
  )
}
