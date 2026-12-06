import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Users, Car, ShieldCheck, Target, Wrench, Megaphone, IndianRupee, UserPlus, FilePlus2, CalendarPlus, Send, FileText, Info, ShieldAlert, MessageSquare } from 'lucide-react'
import { PageHeader, Card, StatCard, Select, Button, Badge, Table, Loader, EmptyState } from '../components/ui/index.js'
import LineChart from '../components/charts/LineChart.jsx'
import BarChart from '../components/charts/BarChart.jsx'
import DonutChart from '../components/charts/DonutChart.jsx'
import useDashboard from '../hooks/useDashboard.js'
import { rangeOptions, regionOptions } from '../services/dashboardService.js'
import { formatNumber, formatINR } from '../utils/format.js'

const KIND_ICON = { insurance: ShieldAlert, service: Wrench, lead: Target, message: MessageSquare, customer: UserPlus }
const ACTIONS = [
  { label: 'Add Customer', icon: UserPlus, to: '/customers' }, { label: 'New Policy', icon: FilePlus2, to: '/insurance' },
  { label: 'Book Service', icon: CalendarPlus, to: '/servicing' }, { label: 'Add Lead', icon: Target, to: '/leads' },
  { label: 'Launch Campaign', icon: Send, to: '/campaigns' }, { label: 'View Reports', icon: FileText, to: '/analytics' },
]
const LinkBtn = ({ to, children }) => <Link to={to} className="text-xs font-medium text-accent hover:underline">{children}</Link>

export default function Dashboard() {
  const [range, setRange] = useState('30d')
  const [region, setRegion] = useState('all')
  const { data: d, loading } = useDashboard({ range, region })
  const navigate = useNavigate()
  const s = d?.stats
  const cards = s && [
    ['Total Customers', formatNumber(s.customers.value), s.customers.trend, Users], ['Total Vehicles', formatNumber(s.vehicles.value), s.vehicles.trend, Car],
    ['Insurance Renewals Due', formatNumber(s.renewals.value), s.renewals.trend, ShieldCheck], ['Active Leads', formatNumber(s.leads.value), s.leads.trend, Target],
    ['Service Bookings', formatNumber(s.bookings.value), s.bookings.trend, Wrench], ['Campaign Conversions', formatNumber(s.conversions.value), s.conversions.trend, Megaphone],
    ['Revenue Generated', formatINR(s.revenue.value), s.revenue.trend, IndianRupee],
  ]
  const renewalTotal = d?.renewals.reduce((a, r) => a + r.value, 0)
  const conv = d && ((d.funnel[3].value / d.funnel[0].value) * 100).toFixed(1)

  return (
    <>
      <PageHeader title="Dashboard" description="Business overview across Meraki Fleet operations."
        badge={<Badge tone="warning"><Info size={11} className="mr-1" />Sample data</Badge>}
        actions={<><Select label="Region" value={region} onChange={(e) => setRegion(e.target.value)} options={regionOptions} className="w-40" />
          <Select label="Date range" value={range} onChange={(e) => setRange(e.target.value)} options={rangeOptions} className="w-40" /></>} />
      <p className="-mt-3 mb-5 text-xs text-slate-500">All figures are illustrative sample values and will be replaced by live data once the backend is connected.</p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 stagger">
        {(cards || Array.from({ length: 7 }, (_, i) => [i, '', 0, Users])).map(([l, v, t, I], i) => <StatCard key={i} label={loading && !cards ? '…' : l} value={v} trend={t} icon={I} loading={loading} />)}
        <div className="flex flex-col justify-center rounded-xl border border-dashed border-navy-600 bg-navy-900/50 p-4">
          <div className="mb-2 text-xs font-medium text-slate-400">Quick actions</div>
          <div className="flex flex-wrap gap-1.5">{ACTIONS.slice(0, 3).map((a) => <Button key={a.label} size="sm" variant="secondary" icon={a.icon} onClick={() => navigate(a.to)}>{a.label}</Button>)}</div>
        </div>
      </div>

      {!d ? <Loader label="Loading dashboard…" /> : (
        <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
          <div className="mt-4 grid gap-4 xl:grid-cols-3 stagger">
            <Card title="Customer growth" subtitle="New customers added" className="xl:col-span-2"><LineChart data={d.growth} /></Card>
            <Card title="Insurance renewal overview" subtitle="By renewal due window" action={<LinkBtn to="/insurance">View all</LinkBtn>}>
              <DonutChart segments={d.renewals} centerValue={formatNumber(renewalTotal)} centerLabel="POLICIES" /></Card>
          </div>
          <div className="mt-4 grid gap-4 xl:grid-cols-3 stagger">
            <Card title="Lead conversion" subtitle={`${conv}% enquiry-to-won rate`}><BarChart data={d.funnel} /></Card>
            <Card title="Campaign performance" subtitle="Sent vs conversions" className="xl:col-span-2" bodyClass="pt-2" action={<LinkBtn to="/campaigns">View all</LinkBtn>}>
              <Table rows={d.campaigns} columns={[
                { key: 'name', header: 'Campaign', render: (r) => <span className="font-medium text-white">{r.name}</span> },
                { key: 'channel', header: 'Channel' },
                { key: 'sent', header: 'Sent', align: 'right', render: (r) => formatNumber(r.sent) },
                { key: 'conversions', header: 'Conv.', align: 'right', render: (r) => formatNumber(r.conversions) },
                { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> }]} />
            </Card>
          </div>
          <div className="mt-4 grid gap-4 xl:grid-cols-3 stagger">
            <Card title="Upcoming service reminders" action={<LinkBtn to="/servicing">View all</LinkBtn>} bodyClass="pt-2">
              {d.reminders.length ? <ul className="divide-y divide-navy-600/40">{d.reminders.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-2.5"><div className="min-w-0"><div className="truncate text-sm font-medium text-white">{r.vehicle}</div><div className="text-xs text-slate-500">{r.service} · {r.due}</div></div><Badge>{r.status}</Badge></li>))}</ul>
                : <EmptyState icon={Wrench} title="No reminders" description="Nothing due for this region." />}
            </Card>
            <Card title="Recent customer enquiries" action={<LinkBtn to="/leads">View all</LinkBtn>} bodyClass="pt-2">
              {d.enquiries.length ? <ul className="divide-y divide-navy-600/40">{d.enquiries.map((e) => (
                <li key={e.id} className="py-2.5"><div className="flex items-center justify-between gap-2"><span className="text-sm font-medium text-white">{e.name}</span><span className="text-xs text-slate-500">{e.time}</span></div><div className="text-xs text-slate-400">{e.topic} <Badge tone="neutral" className="ml-1">{e.source}</Badge></div></li>))}</ul>
                : <EmptyState title="No enquiries" description="No recent enquiries for this region." />}
            </Card>
            <Card title="Recent activities" bodyClass="pt-3">
              <ul className="space-y-4">{d.activities.map((a) => { const I = KIND_ICON[a.kind]; return (
                <li key={a.id} className="flex gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent"><I size={14} /></span>
                  <div><div className="text-sm text-slate-200">{a.text}</div><div className="text-xs text-slate-500">{a.by} · {a.time}</div></div></li>) })}</ul>
            </Card>
          </div>
          <Card title="Quick actions" className="mt-4"><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {ACTIONS.map((a) => <Button key={a.label} variant="secondary" icon={a.icon} onClick={() => navigate(a.to)} className="h-11">{a.label}</Button>)}</div></Card>
        </div>
      )}
    </>
  )
}
