import { useState } from 'react'
import { Send, ArrowLeft, UserPlus, Search } from 'lucide-react'
import { PageHeader, Card, Button, Badge, Tabs, DataTable, Avatar, KV, Select } from '../components/ui/index.js'
import { useData } from '../context/DataContext.jsx'
import { LEAD_CATEGORIES, iso } from '../services/sampleData.js'
import { cn } from '../utils/cn.js'

export default function Communications() {
  const { db, update, add, newId, notify } = useData(), [tab, setTab] = useState('WhatsApp'), [sel, setSel] = useState(null), [msg, setMsg] = useState(''), [q, setQ] = useState(''), [cat, setCat] = useState('Servicing')
  const cust = (id) => db.customers.find((c) => c.id === id)
  const list = db.conversations.filter((c) => c.channel === tab && cust(c.customerId)?.name.toLowerCase().includes(q.toLowerCase()))
  const cur = db.conversations.find((c) => c.id === sel), cc = cur && cust(cur.customerId)
  const send = () => { if (!msg.trim()) return; update('conversations', cur.id, (x) => ({ messages: [...x.messages, { id: Date.now(), from: 'agent', text: msg.trim(), time: 'now', local: true }] })); setMsg('') }
  const makeLead = () => { const last = [...cur.messages].reverse().find((m) => m.from === 'customer'); add('leads', { id: newId('L'), name: cc.name, phone: cc.phone, category: cat, source: cur.channel, status: 'New', priority: 'Medium', assignee: 'E-03', followUp: iso(new Date()), enquiry: last?.text || '', value: 0, created: iso(new Date()) }, `Lead created from ${cc.name}'s enquiry (session only)`) }
  const calls = db.calls.map((c) => ({ ...c, customer: cust(c.customerId)?.name }))
  return (
    <>
      <PageHeader title="Communications" description="Central inbox interface. Message sending and calling are not connected to any provider yet." />
      <Tabs value={tab} onChange={(t) => { setTab(t); setSel(null) }} tabs={[{ id: 'WhatsApp', label: 'WhatsApp' }, { id: 'SMS', label: 'SMS history' }, { id: 'Calls', label: 'Call history' }]} />
      <div className="mt-5">
        {tab === 'Calls' ? <Card bodyClass="p-0"><DataTable rows={calls} searchKeys={['customer']} filters={[{ key: 'direction', label: 'directions', options: ['Incoming', 'Outgoing'] }, { key: 'outcome', label: 'outcomes', options: ['Connected', 'No answer', 'Callback requested'] }]}
          columns={[{ key: 'customer', header: 'Customer' }, { key: 'direction', header: 'Direction' }, { key: 'duration', header: 'Duration' }, { key: 'date', header: 'Date' }, { key: 'outcome', header: 'Outcome', render: (r) => <Badge tone={r.outcome === 'Callback requested' ? 'warning' : undefined}>{r.outcome}</Badge> }]} /></Card> : (
          <div className="grid gap-4 lg:grid-cols-[300px_1fr_280px]">
            <Card className={cn(sel && 'hidden lg:block')} bodyClass="p-0"><div className="relative border-b border-navy-600/60 p-3"><Search size={14} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" /><input aria-label="Search conversations" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search conversations" className="h-9 w-full rounded-lg border border-navy-600 bg-navy-900 pl-8 text-sm focus:border-accent focus:outline-none" /></div>
              <ul className="max-h-[60vh] overflow-y-auto">{list.map((c) => <li key={c.id}><button type="button" onClick={() => setSel(c.id)} className={cn('flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-navy-700/50', sel === c.id && 'bg-navy-700/60')}><Avatar name={cust(c.customerId).name} size="h-9 w-9" /><span className="min-w-0 flex-1"><span className="flex justify-between text-sm font-medium text-white">{cust(c.customerId).name}<span className="text-xs font-normal text-slate-500">{c.last}</span></span><span className="block truncate text-xs text-slate-500">{c.messages.at(-1).text}</span></span><Badge>{c.status}</Badge></button></li>)}
                {!list.length && <li className="p-6 text-center text-xs text-slate-500">No {tab} conversations</li>}</ul></Card>
            {cur ? <>
              <Card className="flex min-h-[420px] flex-col" bodyClass="flex flex-1 flex-col p-0">
                <div className="flex items-center gap-3 border-b border-navy-600/60 px-4 py-3"><button type="button" aria-label="Back to list" className="lg:hidden" onClick={() => setSel(null)}><ArrowLeft size={18} /></button><span className="text-sm font-semibold text-white">{cc.name}</span>
                  <Select aria-label="Conversation status" className="ml-auto w-32" value={cur.status} onChange={(e) => update('conversations', cur.id, { status: e.target.value }, 'Status updated (session only)')} options={['Open', 'Pending', 'Resolved'].map((s) => ({ value: s, label: s }))} /></div>
                <div className="flex-1 space-y-3 overflow-y-auto p-4">{cur.messages.map((m) => <div key={m.id} className={cn('max-w-[75%] rounded-xl px-3 py-2 text-sm', m.from === 'agent' ? 'ml-auto bg-accent text-white' : 'bg-navy-700 text-slate-100')}>{m.text}<div className="mt-1 text-[10px] opacity-70">{m.time}{m.local && ' · logged locally, not sent'}</div></div>)}</div>
                <div className="border-t border-navy-600/60 p-3"><div className="flex gap-2"><input aria-label="Message" value={msg} onChange={(e) => setMsg(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Type a message…" className="h-9 flex-1 rounded-lg border border-navy-600 bg-navy-900 px-3 text-sm focus:border-accent focus:outline-none" /><Button icon={Send} onClick={send} disabled={!msg.trim()}>Add</Button></div><p className="mt-1.5 text-[11px] text-slate-500">Interface only — messages are not transmitted.</p></div>
              </Card>
              <Card title="Customer" className={cn(!sel && 'hidden lg:block')}><dl className="space-y-3"><KV k="Name" v={cc.name} /><KV k="Phone" v={cc.phone} /><KV k="City" v={cc.city} /><KV k="Vehicles" v={db.vehicles.filter((v) => v.customerId === cc.id).map((v) => v.reg).join(', ')} /></dl>
                <div className="mt-4 space-y-2 border-t border-navy-600/60 pt-4"><Select label="Lead category" value={cat} onChange={(e) => setCat(e.target.value)} options={LEAD_CATEGORIES.map((c) => ({ value: c, label: c }))} /><Button className="w-full" variant="secondary" icon={UserPlus} onClick={makeLead}>Create lead from enquiry</Button></div></Card></>
              : <Card className="hidden lg:col-span-2 lg:block"><div className="py-16 text-center text-sm text-slate-500">Select a conversation to view messages</div></Card>}
          </div>)}
      </div>
    </>
  )
}
