import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FilePlus2, ShieldCheck, Clock, ShieldAlert, FileWarning, BadgeCheck, FileSearch } from 'lucide-react'
import { PageHeader, Card, Button, Badge, Tabs, DataTable, FormModal, StatCard } from '../components/ui/index.js'
import DonutChart from '../components/charts/DonutChart.jsx'
import BarChart from '../components/charts/BarChart.jsx'
import { useData } from '../context/DataContext.jsx'
import { daysUntil, INSURERS, iso } from '../services/sampleData.js'
import { PALETTE, count } from '../utils/forms.js'
import { formatINR } from '../utils/format.js'

const CHIPS = [{ id: '30', label: '30 days' }, { id: '15', label: '15 days' }, { id: '7', label: '7 days' }, { id: '1', label: '1 day' }, { id: 'exp', label: 'Expired' }]

export default function Insurance() {
  const { db, add, newId } = useData(), nav = useNavigate(), [tab, setTab] = useState('dash'), [chip, setChip] = useState('30'), [open, setOpen] = useState(false)
  const rows = db.policies.map((p) => { const v = db.vehicles.find((x) => x.id === p.vehicleId); return { ...p, reg: v?.reg, customer: db.customers.find((c) => c.id === p.customerId)?.name, days: daysUntil(p.expiry),
    missing: [!p.policyNo && 'Policy no.', !p.premium && 'Premium', !p.documents.length && 'Document'].filter(Boolean) } })
  const sets = {
    all: rows, expired: rows.filter((r) => r.days < 0), pending: rows.filter((r) => r.status === 'Pending verification'), missing: rows.filter((r) => r.missing.length),
    renew: rows.filter((r) => (chip === 'exp' ? r.days < 0 : r.days >= 0 && r.days <= Number(chip))),
  }
  const columns = [
    { key: 'policyNo', header: 'Policy no.', render: (r) => r.policyNo || <span className="italic text-amber-400">Missing</span> }, { key: 'reg', header: 'Vehicle' }, { key: 'customer', header: 'Customer' }, { key: 'insurer', header: 'Insurer' },
    { key: 'expiry', header: 'Expiry' }, { key: 'days', header: 'Days left', align: 'right', render: (r) => <span className={r.days < 0 ? 'text-red-400' : r.days <= 7 ? 'text-amber-400' : ''}>{r.days < 0 ? `${-r.days}d ago` : `${r.days}d`}</span> },
    { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> },
    ...(tab === 'missing' ? [{ key: 'm', header: 'Missing', sortable: false, render: (r) => r.missing.join(', ') }] : []),
  ]
  const table = (data, extra) => <Card bodyClass="p-0"><DataTable columns={columns} rows={data} searchKeys={['policyNo', 'reg', 'customer', 'insurer']} searchPlaceholder="Search policy, vehicle, customer…" onRowClick={(r) => nav(`/insurance/${r.id}`)} {...extra} /></Card>
  const buckets = [['≤1 day', 1], ['≤7 days', 7], ['≤15 days', 15], ['≤30 days', 30]].map(([label, n]) => ({ label, value: rows.filter((r) => r.days >= 0 && r.days <= n).length }))
  const fields = [
    { name: 'vehicleId', label: 'Vehicle', type: 'select', required: true, full: true, options: db.vehicles.map((v) => ({ value: v.id, label: `${v.reg} · ${db.customers.find((c) => c.id === v.customerId)?.name}` })) },
    { name: 'insurer', label: 'Insurer', type: 'select', options: INSURERS, required: true }, { name: 'policyNo', label: 'Policy number' }, { name: 'type', label: 'Policy type', type: 'select', options: ['Comprehensive', 'Third-party'] },
    { name: 'premium', label: 'Premium (₹)', type: 'number' }, { name: 'start', label: 'Start date', type: 'date' }, { name: 'expiry', label: 'Expiry date', type: 'date', required: true }, { name: 'doc', label: 'Policy document', type: 'file' },
  ]
  const save = (v) => { const veh = db.vehicles.find((x) => x.id === v.vehicleId); add('policies', { id: newId('P'), vehicleId: v.vehicleId, customerId: veh.customerId, insurer: v.insurer, policyNo: v.policyNo || '', type: v.type || 'Comprehensive', premium: Number(v.premium) || null, start: v.start || iso(new Date()), expiry: v.expiry, status: 'Pending verification', documents: v.doc ? [{ name: v.doc, size: '—', date: iso(new Date()) }] : [] }) }
  return (
    <>
      <PageHeader title="Insurance" description="Policies, renewals and verification." actions={<Button icon={FilePlus2} onClick={() => setOpen(true)}>Register policy</Button>} />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'dash', label: 'Dashboard' }, { id: 'all', label: 'All policies', count: rows.length }, { id: 'renew', label: 'Upcoming renewals' }, { id: 'expired', label: 'Expired', count: sets.expired.length }, { id: 'pending', label: 'Pending verification', count: sets.pending.length }, { id: 'missing', label: 'Missing info', count: sets.missing.length }]} />
      <div className="mt-5 space-y-4">
        {tab === 'dash' && <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"><StatCard label="Total policies" value={rows.length} icon={ShieldCheck} /><StatCard label="Due in 30 days" value={buckets[3].value} icon={Clock} /><StatCard label="Expired" value={sets.expired.length} icon={ShieldAlert} />
            <StatCard label="Pending verification" value={sets.pending.length} icon={BadgeCheck} /><StatCard label="Missing info" value={sets.missing.length} icon={FileWarning} /></div>
          <div className="grid gap-4 lg:grid-cols-2"><Card title="Policies by status"><DonutChart segments={count(rows, (r) => r.status).map((s, i) => ({ ...s, color: PALETTE[i] }))} centerValue={rows.length} centerLabel="POLICIES" /></Card>
            <Card title="Renewals due (cumulative)"><BarChart data={buckets} /></Card></div>
          <Card title="Premium on active policies"><div className="text-2xl font-semibold text-white">{formatINR(rows.filter((r) => r.status === 'Active').reduce((a, r) => a + (r.premium || 0), 0))}</div><p className="text-xs text-slate-500">Illustrative sample total</p></Card></>}
        {tab === 'all' && table(sets.all, { filters: [{ key: 'insurer', label: 'insurers', options: INSURERS }, { key: 'status', label: 'statuses', options: ['Active', 'Expired', 'Pending verification'] }] })}
        {tab === 'renew' && <><Tabs pill value={chip} onChange={setChip} tabs={CHIPS} />{table(sets.renew, { emptyTitle: 'No policies in this window' })}</>}
        {tab === 'expired' && table(sets.expired)}{tab === 'pending' && table(sets.pending)}{tab === 'missing' && table(sets.missing)}
      </div>
      <FormModal open={open} onClose={() => setOpen(false)} wide title="Register insurance policy" fields={fields} submitLabel="Register" onSubmit={save} />
    </>
  )
}
