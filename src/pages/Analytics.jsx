import { useState } from 'react'
import { PageHeader, Card, Tabs, DataTable, StatCard, Badge } from '../components/ui/index.js'
import LineChart from '../components/charts/LineChart.jsx'
import BarChart from '../components/charts/BarChart.jsx'
import DonutChart from '../components/charts/DonutChart.jsx'
import { useData } from '../context/DataContext.jsx'
import { count, PALETTE } from '../utils/forms.js'
import { STAGES, REVENUE, daysUntil } from '../services/sampleData.js'
import { formatINR, formatNumber } from '../utils/format.js'
import { Users, Car, ShieldCheck, Wrench, Target, IndianRupee } from 'lucide-react'

const donut = (d) => d.map((s, i) => ({ ...s, color: PALETTE[i % PALETTE.length] }))
const TABS = ['Customers', 'Vehicles', 'Insurance', 'Servicing', 'Lead conversion', 'Campaigns', 'Revenue', 'Employees'].map((l) => ({ id: l, label: l }))

export default function Analytics() {
  const { db } = useData(), [tab, setTab] = useState('Customers')
  const pol = db.policies.map((p) => ({ ...p, d: daysUntil(p.expiry) })), won = db.leads.filter((l) => l.status === 'Won').length
  const byMonth = db.customers.reduce((a, c) => { const k = c.joined.slice(0, 7); a[k] = (a[k] || 0) + 1; return a }, {})
  const growth = Object.keys(byMonth).sort().slice(-12).map((k) => ({ label: k.slice(2), value: byMonth[k] }))
  const emp = db.employees.filter((e) => e.role.includes('Sales') || e.role.includes('Service')).map((e) => { const l = db.leads.filter((x) => x.assignee === e.id); return { id: e.id, name: e.name, role: e.role, leads: l.length, won: l.filter((x) => x.status === 'Won').length, rate: l.length ? `${Math.round((l.filter((x) => x.status === 'Won').length / l.length) * 100)}%` : '—' } })
  const two = (a, b) => <div className="grid gap-4 lg:grid-cols-2">{a}{b}</div>
  const view = {
    Customers: two(<Card title="New customers by month"><LineChart data={growth.length > 1 ? growth : [{ label: 'n/a', value: 0 }, { label: 'n/a2', value: 0 }]} /></Card>, <Card title="By category"><DonutChart segments={donut(count(db.customers, (c) => c.category))} centerValue={db.customers.length} centerLabel="CUSTOMERS" /></Card>),
    Vehicles: two(<Card title="Vehicles by manufacturer"><BarChart data={count(db.vehicles, (v) => v.make.split(' ')[0])} /></Card>, <Card title="By fuel type"><DonutChart segments={donut(count(db.vehicles, (v) => v.fuel))} centerValue={db.vehicles.length} centerLabel="VEHICLES" /></Card>),
    Insurance: two(<Card title="Policy status"><DonutChart segments={donut(count(pol, (p) => p.status))} centerValue={pol.length} centerLabel="POLICIES" /></Card>, <Card title="Renewals due"><BarChart data={[1, 7, 15, 30].map((n) => ({ label: `≤${n}d`, value: pol.filter((p) => p.d >= 0 && p.d <= n).length }))} /></Card>),
    Servicing: two(<Card title="Services by type"><BarChart data={count(db.services, (s) => s.type.split(' ')[0])} /></Card>, <Card title="By status"><DonutChart segments={donut(count(db.services, (s) => s.status))} centerValue={db.services.length} centerLabel="SERVICES" /></Card>),
    'Lead conversion': two(<Card title="Funnel by stage" subtitle={`${db.leads.length ? ((won / db.leads.length) * 100).toFixed(1) : 0}% won`}><BarChart data={STAGES.map((s) => ({ label: s, value: db.leads.filter((l) => l.status === s).length }))} /></Card>, <Card title="Leads by category"><DonutChart segments={donut(count(db.leads, (l) => l.category))} centerValue={db.leads.length} centerLabel="LEADS" /></Card>),
    Campaigns: <Card title="Campaign performance" bodyClass="p-0"><DataTable rows={db.campaigns.map((c) => ({ ...c, rate: c.delivered ? `${((c.conversions / c.delivered) * 100).toFixed(1)}%` : '—' }))} columns={[{ key: 'name', header: 'Campaign' }, { key: 'type', header: 'Type' }, { key: 'delivered', header: 'Delivered', align: 'right', render: (c) => formatNumber(c.delivered) }, { key: 'conversions', header: 'Conversions', align: 'right' }, { key: 'rate', header: 'Rate', align: 'right' }, { key: 'status', header: 'Status', render: (c) => <Badge>{c.status}</Badge> }]} /></Card>,
    Revenue: <><div className="mb-4 grid gap-4 sm:grid-cols-3"><StatCard label="Year to date (illustrative)" value={formatINR(REVENUE.reduce((a, r) => a + r.value, 0))} icon={IndianRupee} /><StatCard label="Best month" value={REVENUE.reduce((a, b) => (b.value > a.value ? b : a)).label} icon={IndianRupee} /><StatCard label="Monthly average" value={formatINR(REVENUE.reduce((a, r) => a + r.value, 0) / 12)} icon={IndianRupee} /></div><Card title="Monthly revenue"><LineChart data={REVENUE} /></Card></>,
    Employees: <Card title="Employee performance" bodyClass="p-0"><DataTable rows={emp} columns={[{ key: 'name', header: 'Employee' }, { key: 'role', header: 'Role' }, { key: 'leads', header: 'Leads', align: 'right' }, { key: 'won', header: 'Won', align: 'right' }, { key: 'rate', header: 'Win rate', align: 'right' }]} /></Card>,
  }
  return (
    <>
      <PageHeader title="Analytics & Reports" description="Charts computed from the current sample data." badge={<Badge tone="warning">Sample data</Badge>} />
      <Tabs value={tab} onChange={setTab} tabs={TABS} /><div className="mt-5">{view[tab]}</div>
    </>
  )
}
