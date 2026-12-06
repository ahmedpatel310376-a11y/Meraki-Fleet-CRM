import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { PageHeader, Card, Badge, Tabs, EmptyState, Button, KV, BackLink, StatCard, DataTable } from '../components/ui/index.js'
import { useData } from '../context/DataContext.jsx'
import { formatINR } from '../utils/format.js'
import { Wrench, IndianRupee, CalendarClock, Gauge } from 'lucide-react'

export default function VehicleDetail() {
  const { id } = useParams(), nav = useNavigate(), { db } = useData(), [tab, setTab] = useState('overview')
  const v = db.vehicles.find((x) => x.id === id)
  if (!v) return <EmptyState title="Vehicle not found" action={<Button onClick={() => nav('/vehicles')}>Back to vehicles</Button>} />
  const c = db.customers.find((x) => x.id === v.customerId), others = db.vehicles.filter((x) => x.customerId === v.customerId && x.id !== id)
  const pols = db.policies.filter((p) => p.vehicleId === id), svcs = db.services.filter((s) => s.vehicleId === id).sort((a, b) => b.date.localeCompare(a.date))
  const done = svcs.filter((s) => s.status === 'Completed'), next = svcs.filter((s) => s.status !== 'Completed').sort((a, b) => a.date.localeCompare(b.date))[0]
  return (
    <>
      <BackLink to="/vehicles">All vehicles</BackLink>
      <PageHeader title={v.reg} description={`${v.make} ${v.model} · ${v.fuel} · ${v.year || '—'}`} badge={<Badge tone="neutral">{v.rto}</Badge>} />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'overview', label: 'Overview' }, { id: 'insurance', label: 'Insurance', count: pols.length }, { id: 'service', label: 'Servicing & profile', count: svcs.length }]} />
      <div className="mt-5">
        {tab === 'overview' && <div className="grid gap-4 lg:grid-cols-3">
          <Card title="Vehicle details" className="lg:col-span-2"><dl className="grid gap-4 sm:grid-cols-3"><KV k="Manufacturer" v={v.make} /><KV k="Model" v={v.model} /><KV k="Fuel" v={v.fuel} /><KV k="Year" v={v.year} /><KV k="Location" v={v.city} /><KV k="Odometer" v={v.odometer ? `${v.odometer.toLocaleString('en-IN')} km` : null} /></dl></Card>
          <Card title="Owner" action={<Link className="text-xs text-accent hover:underline" to={`/customers/${c?.id}`}>Profile</Link>}>{c ? <><div className="text-sm font-medium text-white">{c.name}</div><div className="text-xs text-slate-500">{c.phone} · {c.city}</div>
            <div className="mt-4 text-xs text-slate-500">Other vehicles ({others.length})</div><ul className="mt-1 space-y-1">{others.map((o) => <li key={o.id}><Link to={`/vehicles/${o.id}`} className="text-sm text-accent hover:underline">{o.reg}</Link> <span className="text-xs text-slate-500">{o.model}</span></li>)}{!others.length && <li className="text-xs text-slate-500">None</li>}</ul></> : '—'}</Card></div>}
        {tab === 'insurance' && <Card bodyClass="p-0">{pols.length ? <ul className="divide-y divide-navy-600/40">{pols.map((p) => <li key={p.id}><Link to={`/insurance/${p.id}`} className="flex items-center justify-between px-5 py-3 hover:bg-navy-700/40"><span><span className="block text-sm text-white">{p.insurer} · {p.type}</span><span className="text-xs text-slate-500">Expires {p.expiry}</span></span><Badge>{p.status}</Badge></Link></li>)}</ul> : <EmptyState title="No insurance on record" />}</Card>}
        {tab === 'service' && <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Services completed" value={done.length} icon={Wrench} /><StatCard label="Total spend" value={formatINR(done.reduce((a, s) => a + (s.cost || 0), 0))} icon={IndianRupee} />
            <StatCard label="Last service" value={done[0]?.date || '—'} icon={CalendarClock} /><StatCard label="Next due" value={next?.date || 'None booked'} hint={next?.type} icon={Gauge} /></div>
          <Card title="Service history" bodyClass="p-0"><DataTable rows={svcs} columns={[{ key: 'date', header: 'Date' }, { key: 'type', header: 'Service' }, { key: 'cost', header: 'Cost', align: 'right', render: (s) => s.cost ? formatINR(s.cost) : '—' }, { key: 'status', header: 'Status', render: (s) => <Badge>{s.status}</Badge> }]} pageSize={5} /></Card></div>}
      </div>
    </>
  )
}
