import { useState } from 'react'
import { Plus, Megaphone, Send, MousePointerClick, CalendarClock } from 'lucide-react'
import { PageHeader, Card, Button, Badge, Tabs, DataTable, Modal, StatCard, Select, Input } from '../components/ui/index.js'
import BarChart from '../components/charts/BarChart.jsx'
import { useData } from '../context/DataContext.jsx'
import { TEMPLATES, CITIES, CATEGORIES, TAGS } from '../services/sampleData.js'
import { formatNumber } from '../utils/format.js'

const TYPES = Object.keys(TEMPLATES), STEPS = ['Basics', 'Audience', 'Message', 'Schedule & preview']
const blank = { name: '', type: TYPES[0], channel: 'WhatsApp', city: '', category: '', tag: '', message: TEMPLATES[TYPES[0]], schedule: '' }
const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : '—')

export default function Campaigns() {
  const { db, add, update, newId } = useData(), [tab, setTab] = useState('list'), [open, setOpen] = useState(false), [step, setStep] = useState(0), [f, setF] = useState(blank), [err, setErr] = useState('')
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }))
  const aud = db.customers.filter((c) => (!f.city || c.city === f.city) && (!f.category || c.category === f.category) && (!f.tag || c.tags.includes(f.tag)))
  const next = () => { if (step === 0 && !f.name.trim()) return setErr('Campaign name is required'); setErr(''); setStep(step + 1) }
  const create = () => { add('campaigns', { id: newId('CM'), name: f.name, type: f.type, channel: f.channel, status: f.schedule ? 'Scheduled' : 'Draft', audience: aud.length, delivered: 0, conversions: 0, schedule: f.schedule || '—' }, 'Campaign saved for this session only — nothing was sent'); setOpen(false) }
  const launch = () => { setF(blank); setStep(0); setErr(''); setOpen(true) }
  const rows = db.campaigns.map((c) => ({ ...c, rate: c.delivered ? c.conversions / c.delivered : 0 }))
  const sum = (k) => db.campaigns.reduce((a, c) => a + c[k], 0)
  const opt = (a) => a.map((x) => ({ value: x, label: x }))
  return (
    <>
      <PageHeader title="Campaigns" description="Plan, schedule and track marketing campaigns. Sending is not connected yet." actions={<Button icon={Plus} onClick={launch}>Create campaign</Button>} />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'list', label: 'Dashboard & campaigns' }, { id: 'analytics', label: 'Analytics' }]} />
      <div className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Campaigns" value={rows.length} icon={Megaphone} /><StatCard label="Audience reached" value={formatNumber(sum('delivered'))} icon={Send} /><StatCard label="Conversions" value={formatNumber(sum('conversions'))} icon={MousePointerClick} /><StatCard label="Scheduled" value={rows.filter((r) => r.status === 'Scheduled').length} icon={CalendarClock} /></div>
        {tab === 'list' && <Card bodyClass="p-0"><DataTable rows={rows} searchKeys={['name', 'type']} filters={[{ key: 'type', label: 'types', options: TYPES }, { key: 'status', label: 'statuses', options: ['Draft', 'Scheduled', 'Running', 'Paused', 'Completed'] }, { key: 'channel', label: 'channels', options: ['WhatsApp', 'SMS', 'Email'] }]}
          columns={[{ key: 'name', header: 'Campaign', render: (r) => <span className="font-medium text-white">{r.name}</span> }, { key: 'type', header: 'Type' }, { key: 'channel', header: 'Channel' }, { key: 'audience', header: 'Audience', align: 'right', render: (r) => formatNumber(r.audience) }, { key: 'schedule', header: 'Date' },
            { key: 'status', header: 'Status', sortable: false, render: (r) => <select aria-label="Campaign status" value={r.status} onChange={(e) => update('campaigns', r.id, { status: e.target.value }, 'Campaign status updated (session only)')} className="rounded border border-navy-600 bg-navy-900 px-1.5 py-1 text-xs">{['Draft', 'Scheduled', 'Running', 'Paused', 'Completed'].map((s) => <option key={s}>{s}</option>)}</select> }]} /></Card>}
        {tab === 'analytics' && <><Card title="Conversions by campaign"><BarChart data={rows.map((r) => ({ label: r.name.split(' ')[0], value: r.conversions }))} /></Card>
          <Card title="Performance" bodyClass="p-0"><DataTable rows={rows} columns={[{ key: 'name', header: 'Campaign' }, { key: 'delivered', header: 'Delivered', align: 'right', render: (r) => formatNumber(r.delivered) }, { key: 'conversions', header: 'Conversions', align: 'right' }, { key: 'rate', header: 'Conv. rate', align: 'right', render: (r) => pct(r.conversions, r.delivered) }, { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> }]} /></Card></>}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} wide title={`Create campaign · Step ${step + 1} of 4: ${STEPS[step]}`} footer={<>{step > 0 && <Button variant="ghost" onClick={() => setStep(step - 1)}>Back</Button>}{step < 3 ? <Button onClick={next}>Next</Button> : <Button onClick={create} disabled={!aud.length}>{f.schedule ? 'Schedule campaign' : 'Save as draft'}</Button>}</>}>
        {step === 0 && <div className="grid gap-3 sm:grid-cols-2"><div className="sm:col-span-2"><Input label="Campaign name *" value={f.name} onChange={(e) => set('name', e.target.value)} />{err && <p className="mt-1 text-xs text-red-400">{err}</p>}</div>
          <Select label="Campaign type" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value, message: TEMPLATES[e.target.value] })} options={opt(TYPES)} /><Select label="Channel" value={f.channel} onChange={(e) => set('channel', e.target.value)} options={opt(['WhatsApp', 'SMS', 'Email'])} /></div>}
        {step === 1 && <div className="grid gap-3 sm:grid-cols-3"><Select label="City" value={f.city} onChange={(e) => set('city', e.target.value)} options={[{ value: '', label: 'All cities' }, ...opt(Object.keys(CITIES))]} /><Select label="Category" value={f.category} onChange={(e) => set('category', e.target.value)} options={[{ value: '', label: 'All categories' }, ...opt(CATEGORIES)]} /><Select label="Tag" value={f.tag} onChange={(e) => set('tag', e.target.value)} options={[{ value: '', label: 'All tags' }, ...opt(TAGS)]} />
          <div className="rounded-lg bg-accent-soft p-3 text-sm text-blue-200 sm:col-span-3">{aud.length} matching customers in the sample data {!aud.length && '— widen your filters.'}</div></div>}
        {step === 2 && <div className="space-y-3"><Select label="Load template" value="" onChange={(e) => e.target.value && set('message', TEMPLATES[e.target.value])} options={[{ value: '', label: 'Choose a template…' }, ...opt(TYPES)]} />
          <label className="block text-xs font-medium text-slate-400"><span className="mb-1 block">Message ({'{name}'} personalises)</span><textarea rows={4} value={f.message} onChange={(e) => set('message', e.target.value)} className="w-full rounded-lg border border-navy-600 bg-navy-900 px-3 py-2 text-sm text-slate-100 focus:border-accent focus:outline-none" /></label></div>}
        {step === 3 && <div className="space-y-4"><Input label="Schedule date (optional)" type="date" value={f.schedule} onChange={(e) => set('schedule', e.target.value)} />
          <div><div className="mb-1 text-xs text-slate-500">Preview · {f.channel}</div><div className="max-w-sm rounded-xl rounded-tl-none bg-navy-700 px-4 py-3 text-sm text-slate-100">{f.message.replace('{name}', aud[0]?.name.split(' ')[0] || 'Customer')}</div></div>
          <p className="text-xs text-slate-500">{f.name} · {f.type} · {aud.length} recipients · {f.schedule ? `Scheduled ${f.schedule}` : 'No date: saved as draft'}</p></div>}
      </Modal>
    </>
  )
}
