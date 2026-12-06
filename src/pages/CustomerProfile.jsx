import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Phone, Mail, MapPin, Plus } from 'lucide-react'
import { PageHeader, Card, Button, Badge, Tabs, EmptyState, FormModal, KV, BackLink, Avatar, Select } from '../components/ui/index.js'
import { useData } from '../context/DataContext.jsx'
import { vehicleFields, buildVehicle } from '../utils/forms.js'
import { TAGS, iso } from '../services/sampleData.js'

export default function CustomerProfile() {
  const { id } = useParams(), nav = useNavigate(), { db, add, update, newId, notify } = useData()
  const [tab, setTab] = useState('overview'), [note, setNote] = useState(''), [vOpen, setVOpen] = useState(false)
  const c = db.customers.find((x) => x.id === id)
  if (!c) return <EmptyState title="Customer not found" action={<Button onClick={() => nav('/customers')}>Back to customers</Button>} />
  const vehicles = db.vehicles.filter((v) => v.customerId === id)
  const events = [...c.timeline, ...c.notes.map((n) => ({ id: n.id, text: `Note: ${n.text}`, date: n.date })),
    ...db.services.filter((s) => s.customerId === id).map((s) => ({ id: s.id, text: `${s.type} · ${s.status}`, date: s.date })),
    ...db.policies.filter((p) => p.customerId === id).map((p) => ({ id: p.id, text: `${p.insurer} policy expiry`, date: p.expiry }))].sort((a, b) => b.date.localeCompare(a.date))
  const addNote = () => { if (!note.trim()) return; update('customers', id, (x) => ({ notes: [{ id: newId('N'), text: note.trim(), by: 'Admin User', date: iso(new Date()) }, ...x.notes] }), 'Note added for this session only'); setNote('') }
  const addTag = (t) => t && update('customers', id, (x) => ({ tags: [...x.tags, t] }), 'Tag added')
  return (
    <>
      <BackLink to="/customers">All customers</BackLink>
      <PageHeader title={c.name} description={`${c.id} · Customer since ${c.joined}`} badge={<><Badge tone="neutral">{c.category}</Badge>{c.tags.map((t) => <Badge key={t} tone="info">{t}</Badge>)}</>}
        actions={<Button icon={Plus} onClick={() => setVOpen(true)}>Add vehicle</Button>} />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'overview', label: 'Overview' }, { id: 'vehicles', label: 'Vehicles', count: vehicles.length }, { id: 'timeline', label: 'Activity timeline' }, { id: 'notes', label: 'Notes', count: c.notes.length }]} />
      <div className="mt-5">
        {tab === 'overview' && (
          <div className="grid gap-4 lg:grid-cols-3">
            <Card title="Contact details" className="lg:col-span-2"><dl className="grid gap-4 sm:grid-cols-2">
              <KV k="Mobile" v={<span className="inline-flex items-center gap-1.5"><Phone size={13} />{c.phone}</span>} /><KV k="Email" v={<span className="inline-flex items-center gap-1.5"><Mail size={13} />{c.email}</span>} />
              <KV k="City" v={<span className="inline-flex items-center gap-1.5"><MapPin size={13} />{c.city}</span>} /><KV k="Category" v={c.category} /></dl></Card>
            <Card title="Tags"><div className="mb-3 flex flex-wrap gap-1.5">{c.tags.length ? c.tags.map((t) => <Badge key={t} tone="info">{t}</Badge>) : <span className="text-xs text-slate-500">No tags</span>}</div>
              <Select value="" onChange={(e) => addTag(e.target.value)} options={[{ value: '', label: 'Add a tag…' }, ...TAGS.filter((t) => !c.tags.includes(t)).map((t) => ({ value: t, label: t }))]} /></Card>
          </div>)}
        {tab === 'vehicles' && <Card bodyClass="p-0">{vehicles.length ? <ul className="divide-y divide-navy-600/40">{vehicles.map((v) => (
          <li key={v.id}><Link to={`/vehicles/${v.id}`} className="flex items-center justify-between px-5 py-3 hover:bg-navy-700/40"><span><span className="block text-sm font-medium text-white">{v.reg}</span><span className="text-xs text-slate-500">{v.make} {v.model} · {v.fuel} · {v.year}</span></span><Badge tone="neutral">{v.city}</Badge></Link></li>))}</ul>
          : <EmptyState title="No vehicles linked" description="Add the first vehicle for this customer." />}</Card>}
        {tab === 'timeline' && <Card><ol className="space-y-4 border-l border-navy-600 pl-5">{events.map((e) => <li key={e.id} className="relative"><span className="absolute -left-[26px] top-1.5 h-2 w-2 rounded-full bg-accent" /><div className="text-sm text-slate-200">{e.text}</div><div className="text-xs text-slate-500">{e.date}</div></li>)}</ol></Card>}
        {tab === 'notes' && <Card><textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Write a note…" className="w-full rounded-lg border border-navy-600 bg-navy-900 px-3 py-2 text-sm focus:border-accent focus:outline-none" />
          <div className="mt-2 flex justify-end"><Button size="sm" onClick={addNote} disabled={!note.trim()}>Add note</Button></div>
          <ul className="mt-4 divide-y divide-navy-600/40">{c.notes.length ? c.notes.map((n) => <li key={n.id} className="py-3"><p className="text-sm text-slate-200">{n.text}</p><p className="text-xs text-slate-500">{n.by} · {n.date}</p></li>) : <li className="py-3 text-xs text-slate-500">No notes yet.</li>}</ul></Card>}
      </div>
      <FormModal open={vOpen} onClose={() => setVOpen(false)} title={`Add vehicle for ${c.name}`} fields={vehicleFields()} initial={{ city: c.city }} submitLabel="Add vehicle" onSubmit={(v) => add('vehicles', buildVehicle(v, id, newId))} />
    </>
  )
}
