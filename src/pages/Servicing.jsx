import { useState } from 'react'
import { UserPlus, CalendarPlus, ClipboardList, Wrench, CalendarClock, CheckCircle2, IndianRupee } from 'lucide-react'
import { PageHeader, Card, Button, Badge, Tabs, DataTable, FormModal, StatCard } from '../components/ui/index.js'
import BarChart from '../components/charts/BarChart.jsx'
import { useData } from '../context/DataContext.jsx'
import { CUSTOMER_FIELDS, buildCustomer, count } from '../utils/forms.js'
import { PLANS, SERVICE_TYPES, daysUntil, iso } from '../services/sampleData.js'
import { formatINR } from '../utils/format.js'

export default function Servicing() {
  const { db, add, update, newId } = useData(), [tab, setTab] = useState('dash'), [modal, setModal] = useState(null), [plan, setPlan] = useState('')
  const vOpts = db.vehicles.map((v) => ({ value: v.id, label: `${v.reg} · ${db.customers.find((c) => c.id === v.customerId)?.name}` }))
  const rows = db.services.map((s) => ({ ...s, reg: db.vehicles.find((v) => v.id === s.vehicleId)?.reg, customer: db.customers.find((c) => c.id === s.customerId)?.name, days: daysUntil(s.date) }))
  const open = rows.filter((r) => r.status === 'Scheduled' || r.status === 'Pending'), done = rows.filter((r) => r.status === 'Completed'), pend = rows.filter((r) => r.status === 'Pending'), rem = rows.filter((r) => r.status === 'Scheduled' && r.days >= 0 && r.days <= 30)
  const base = [{ key: 'date', header: 'Date' }, { key: 'reg', header: 'Vehicle' }, { key: 'customer', header: 'Customer' }, { key: 'type', header: 'Service' }]
  const stat = { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> }
  const cost = { key: 'cost', header: 'Cost', align: 'right', render: (r) => (r.cost ? formatINR(r.cost) : '—') }
  const tbl = (data, cols) => <Card bodyClass="p-0"><DataTable rows={data} columns={cols} searchKeys={['reg', 'customer', 'type']} searchPlaceholder="Search vehicle, customer, service…" filters={[{ key: 'type', label: 'services', options: SERVICE_TYPES }]} /></Card>
  const bookingCols = [...base, { key: 'status', header: 'Status', sortable: false, render: (r) => <select aria-label="Booking status" value={r.status} onChange={(e) => update('services', r.id, { status: e.target.value }, `Booking ${r.id} set to ${e.target.value} (session only)`)} className="rounded border border-navy-600 bg-navy-900 px-1.5 py-1 text-xs">{['Scheduled', 'Pending', 'Completed', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}</select> }]
  const enr = db.enrolments.map((e) => ({ ...e, reg: db.vehicles.find((v) => v.id === e.vehicleId)?.reg, customer: db.customers.find((c) => c.id === e.customerId)?.name }))
  return (
    <>
      <PageHeader title="Servicing" description="Bookings, plans, reminders and service history." actions={<><Button variant="secondary" icon={UserPlus} onClick={() => setModal('cust')}>Register service customer</Button><Button icon={CalendarPlus} onClick={() => setModal('book')}>New booking</Button></>} />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'dash', label: 'Dashboard' }, { id: 'book', label: 'Bookings', count: open.length }, { id: 'rem', label: 'Upcoming reminders', count: rem.length }, { id: 'pend', label: 'Pending', count: pend.length }, { id: 'done', label: 'Completed', count: done.length }, { id: 'hist', label: 'Service history' }, { id: 'plans', label: 'Plans & enrolment' }]} />
      <div className="mt-5 space-y-4">
        {tab === 'dash' && <><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Open bookings" value={open.length} icon={Wrench} /><StatCard label="Reminders (30 days)" value={rem.length} icon={CalendarClock} /><StatCard label="Completed" value={done.length} icon={CheckCircle2} /><StatCard label="Service revenue" value={formatINR(done.reduce((a, r) => a + r.cost, 0))} icon={IndianRupee} /></div>
          <Card title="Services by type"><BarChart data={count(rows, (r) => r.type)} /></Card></>}
        {tab === 'book' && tbl(open, bookingCols)}
        {tab === 'rem' && tbl(rem, [...base, { key: 'days', header: 'In', align: 'right', render: (r) => `${r.days}d` }, stat])}
        {tab === 'pend' && tbl(pend, bookingCols)}
        {tab === 'done' && tbl(done, [...base, cost])}
        {tab === 'hist' && tbl(rows, [...base, cost, stat])}
        {tab === 'plans' && <><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{PLANS.map((p) => <Card key={p.id} title={p.name} subtitle={`${p.visits} visits / year`}><div className="text-xl font-semibold text-white">{formatINR(p.price)}</div><p className="mt-2 min-h-10 text-xs text-slate-400">{p.includes}</p><Button className="mt-3 w-full" size="sm" variant="secondary" icon={ClipboardList} onClick={() => { setPlan(p.name); setModal('enrol') }}>Enrol vehicle</Button></Card>)}</div>
          <Card title="Enrolments" bodyClass="p-0"><DataTable rows={enr} searchKeys={['reg', 'customer', 'plan']} columns={[{ key: 'reg', header: 'Vehicle' }, { key: 'customer', header: 'Customer' }, { key: 'plan', header: 'Plan', render: (r) => <Badge tone="info">{r.plan}</Badge> }, { key: 'start', header: 'Start' }]} pageSize={5} /></Card></>}
      </div>
      <FormModal open={modal === 'cust'} onClose={() => setModal(null)} title="Register service customer" fields={CUSTOMER_FIELDS} onSubmit={(v) => add('customers', buildCustomer(v, newId))} submitLabel="Register" />
      <FormModal open={modal === 'book'} onClose={() => setModal(null)} title="New service booking" submitLabel="Create booking"
        fields={[{ name: 'vehicleId', label: 'Vehicle', type: 'select', options: vOpts, required: true, full: true }, { name: 'type', label: 'Service', type: 'select', options: SERVICE_TYPES, required: true }, { name: 'date', label: 'Date', type: 'date', required: true }]}
        onSubmit={(v) => add('services', { id: newId('S'), vehicleId: v.vehicleId, customerId: db.vehicles.find((x) => x.id === v.vehicleId).customerId, type: v.type, date: v.date, cost: null, status: 'Scheduled' })} />
      <FormModal open={modal === 'enrol'} onClose={() => setModal(null)} title="Service plan enrolment" initial={{ plan }} submitLabel="Enrol"
        fields={[{ name: 'vehicleId', label: 'Vehicle', type: 'select', options: vOpts, required: true, full: true }, { name: 'plan', label: 'Plan', type: 'select', options: PLANS.map((p) => p.name), required: true }, { name: 'start', label: 'Start date', type: 'date', required: true }]}
        onSubmit={(v) => add('enrolments', { id: newId('EN'), vehicleId: v.vehicleId, customerId: db.vehicles.find((x) => x.id === v.vehicleId).customerId, plan: v.plan, start: v.start || iso(new Date()) })} />
    </>
  )
}
