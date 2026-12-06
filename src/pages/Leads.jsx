import { useState } from 'react'
import { Plus, Target, Flame, CalendarClock, Trophy } from 'lucide-react'
import { PageHeader, Card, Button, Badge, Tabs, DataTable, FormModal, StatCard, Modal, KV, Select, Input } from '../components/ui/index.js'
import BarChart from '../components/charts/BarChart.jsx'
import { useData } from '../context/DataContext.jsx'
import { LEAD_CATEGORIES, STAGES, PRIORITIES, daysUntil, iso } from '../services/sampleData.js'
import { count } from '../utils/forms.js'
import { formatINR } from '../utils/format.js'

export default function Leads() {
  const { db, add, update, newId, notify } = useData(), [tab, setTab] = useState('list'), [addOpen, setAddOpen] = useState(false), [selId, setSelId] = useState(null), [qOpen, setQOpen] = useState(false), [fu, setFu] = useState('')
  const sales = db.employees.filter((e) => e.role === 'Sales Executive'), emp = (id) => db.employees.find((e) => e.id === id)?.name
  const rows = db.leads.map((l) => ({ ...l, owner: emp(l.assignee) })), sel = db.leads.find((l) => l.id === selId)
  const qRows = db.quotes.map((q) => ({ ...q, lead: db.leads.find((l) => l.id === q.leadId)?.name }))
  const open = (id) => { setSelId(id); setFu('') }
  const cols = [
    { key: 'name', header: 'Lead', render: (r) => <span><span className="block font-medium text-white">{r.name}</span><span className="text-xs text-slate-500">{r.id} · {r.source}</span></span> },
    { key: 'category', header: 'Category' }, { key: 'priority', header: 'Priority', render: (r) => <Badge>{r.priority}</Badge> }, { key: 'status', header: 'Status', render: (r) => <Badge>{r.status}</Badge> },
    { key: 'owner', header: 'Assigned to' }, { key: 'followUp', header: 'Follow-up', render: (r) => <span className={daysUntil(r.followUp) < 0 && !['Won', 'Lost'].includes(r.status) ? 'text-red-400' : ''}>{r.followUp}</span> }, { key: 'value', header: 'Value', align: 'right', render: (r) => formatINR(r.value) },
  ]
  const fields = [{ name: 'name', label: 'Name', required: true }, { name: 'phone', label: 'Mobile', required: true, pattern: /^\d{10}$/, patternMsg: '10 digits' }, { name: 'category', label: 'Category', type: 'select', options: LEAD_CATEGORIES, required: true },
    { name: 'source', label: 'Source', type: 'select', options: ['Website', 'WhatsApp', 'Call', 'Walk-in', 'Referral'] }, { name: 'priority', label: 'Priority', type: 'select', options: PRIORITIES }, { name: 'assignee', label: 'Assign to', type: 'select', options: sales.map((e) => ({ value: e.id, label: e.name })) },
    { name: 'followUp', label: 'Follow-up date', type: 'date' }, { name: 'value', label: 'Estimated value (₹)', type: 'number' }, { name: 'enquiry', label: 'Enquiry details', type: 'textarea' }]
  const sm = (k, v) => update('leads', selId, { [k]: v }, `Lead ${k} updated (session only)`)
  return (
    <>
      <PageHeader title="Leads" description="Pipeline, assignments, follow-ups and quotations." actions={<Button icon={Plus} onClick={() => setAddOpen(true)}>Add lead</Button>} />
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Total leads" value={rows.length} icon={Target} /><StatCard label="High priority open" value={rows.filter((r) => r.priority === 'High' && !['Won', 'Lost'].includes(r.status)).length} icon={Flame} />
        <StatCard label="Follow-ups due" value={rows.filter((r) => daysUntil(r.followUp) <= 0 && !['Won', 'Lost'].includes(r.status)).length} icon={CalendarClock} /><StatCard label="Won" value={rows.filter((r) => r.status === 'Won').length} icon={Trophy} /></div>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'list', label: 'Lead list' }, { id: 'board', label: 'Pipeline' }, { id: 'cat', label: 'Categories' }, { id: 'quotes', label: 'Quotations', count: qRows.length }]} />
      <div className="mt-5">
        {tab === 'list' && <Card bodyClass="p-0"><DataTable rows={rows} columns={cols} searchKeys={['name', 'phone', 'id']} onRowClick={(r) => open(r.id)} filters={[{ key: 'category', label: 'categories', options: LEAD_CATEGORIES }, { key: 'status', label: 'statuses', options: STAGES }, { key: 'priority', label: 'priorities', options: PRIORITIES }, { key: 'owner', label: 'assignees', options: sales.map((e) => e.name) }]} /></Card>}
        {tab === 'board' && <div className="flex gap-3 overflow-x-auto pb-2">{STAGES.map((st) => { const items = rows.filter((r) => r.status === st); return (
          <div key={st} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { const id = e.dataTransfer.getData('text/plain'); if (id) update('leads', id, { status: st }, `Moved to ${st} (session only)`) }} className="w-64 shrink-0 rounded-xl border border-navy-600/70 bg-navy-900/60 p-2">
            <div className="mb-2 flex items-center justify-between px-1.5 text-xs font-semibold text-slate-300">{st}<span className="rounded bg-navy-700 px-1.5 text-slate-400">{items.length}</span></div>
            <div className="max-h-[60vh] space-y-2 overflow-y-auto">{items.map((l) => <div key={l.id} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', l.id)} onClick={() => open(l.id)} className="cursor-grab rounded-lg border border-navy-600 bg-navy-800 p-3 hover:border-accent/60">
              <div className="flex items-center justify-between"><span className="text-sm font-medium text-white">{l.name}</span><Badge>{l.priority}</Badge></div><div className="mt-1 text-xs text-slate-500">{l.category} · {formatINR(l.value)}</div><div className="mt-1 text-[11px] text-slate-500">{l.owner}</div></div>)}{!items.length && <p className="px-2 py-4 text-center text-xs text-slate-600">Drop leads here</p>}</div></div>) })}</div>}
        {tab === 'cat' && <div className="grid gap-4 lg:grid-cols-2"><Card title="Leads by category"><BarChart data={LEAD_CATEGORIES.map((c) => ({ label: c.split(' ')[0], value: rows.filter((r) => r.category === c).length }))} /></Card><Card title="Leads by assignee"><BarChart data={count(rows, (r) => r.owner?.split(' ')[0])} /></Card></div>}
        {tab === 'quotes' && <Card bodyClass="p-0"><DataTable rows={qRows} searchKeys={['lead', 'id']} filters={[{ key: 'status', label: 'statuses', options: ['Draft', 'Sent', 'Accepted', 'Rejected'] }]} columns={[{ key: 'id', header: 'Quote' }, { key: 'lead', header: 'Lead' }, { key: 'amount', header: 'Amount', align: 'right', render: (r) => formatINR(r.amount) }, { key: 'validTill', header: 'Valid till' },
          { key: 'status', header: 'Status', sortable: false, render: (r) => <select aria-label="Quote status" value={r.status} onChange={(e) => update('quotes', r.id, { status: e.target.value }, 'Quotation status updated (session only)')} className="rounded border border-navy-600 bg-navy-900 px-1.5 py-1 text-xs">{['Draft', 'Sent', 'Accepted', 'Rejected'].map((s) => <option key={s}>{s}</option>)}</select> }]} /></Card>}
      </div>
      <FormModal open={addOpen} onClose={() => setAddOpen(false)} wide title="Add lead" fields={fields} submitLabel="Add lead" initial={{ priority: 'Medium', assignee: sales[0]?.id }}
        onSubmit={(v) => add('leads', { id: newId('L'), name: v.name, phone: v.phone, category: v.category, source: v.source || 'Walk-in', status: 'New', priority: v.priority || 'Medium', assignee: v.assignee || sales[0]?.id, followUp: v.followUp || iso(new Date()), enquiry: v.enquiry || '', value: Number(v.value) || 0, created: iso(new Date()) })} />
      <Modal open={!!sel} onClose={() => setSelId(null)} wide title={sel ? `${sel.name} · ${sel.id}` : ''} footer={<><Button variant="secondary" onClick={() => setQOpen(true)}>Create quotation</Button><Button variant="ghost" onClick={() => setSelId(null)}>Close</Button></>}>
        {sel && <div className="space-y-4"><dl className="grid gap-4 sm:grid-cols-3"><KV k="Mobile" v={sel.phone} /><KV k="Category" v={sel.category} /><KV k="Source" v={sel.source} /><KV k="Estimated value" v={formatINR(sel.value)} /><KV k="Created" v={sel.created} /><KV k="Next follow-up" v={sel.followUp} /></dl>
          <div><div className="text-xs text-slate-500">Enquiry</div><p className="mt-0.5 text-sm text-slate-200">{sel.enquiry || '—'}</p></div>
          <div className="grid gap-3 sm:grid-cols-3"><Select label="Status" value={sel.status} onChange={(e) => sm('status', e.target.value)} options={STAGES.map((s) => ({ value: s, label: s }))} /><Select label="Priority" value={sel.priority} onChange={(e) => sm('priority', e.target.value)} options={PRIORITIES.map((s) => ({ value: s, label: s }))} />
            <Select label="Assigned to" value={sel.assignee} onChange={(e) => sm('assignee', e.target.value)} options={db.employees.map((e) => ({ value: e.id, label: e.name }))} /></div>
          <div className="flex items-end gap-2"><Input label="Schedule follow-up" type="date" value={fu} onChange={(e) => setFu(e.target.value)} /><Button size="md" disabled={!fu} onClick={() => { sm('followUp', fu); setFu('') }}>Schedule</Button></div></div>}
      </Modal>
      <FormModal open={qOpen} onClose={() => setQOpen(false)} title="Create quotation" submitLabel="Create" initial={{ amount: sel?.value }} fields={[{ name: 'amount', label: 'Amount (₹)', type: 'number', required: true }, { name: 'validTill', label: 'Valid till', type: 'date', required: true }]}
        onSubmit={(v) => add('quotes', { id: newId('Q'), leadId: sel.id, amount: Number(v.amount), validTill: v.validTill, status: 'Draft', created: iso(new Date()) }, 'Quotation drafted (session only)')} />
    </>
  )
}
