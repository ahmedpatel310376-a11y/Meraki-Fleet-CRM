import { useParams, Link, useNavigate } from 'react-router-dom'
import { Upload, FileText, BadgeCheck } from 'lucide-react'
import { PageHeader, Card, Badge, EmptyState, Button, KV, BackLink } from '../components/ui/index.js'
import { useData } from '../context/DataContext.jsx'
import { daysUntil, iso } from '../services/sampleData.js'
import { formatINR } from '../utils/format.js'

export default function PolicyDetail() {
  const { id } = useParams(), nav = useNavigate(), { db, update } = useData()
  const p = db.policies.find((x) => x.id === id)
  if (!p) return <EmptyState title="Policy not found" action={<Button onClick={() => nav('/insurance')}>Back to insurance</Button>} />
  const v = db.vehicles.find((x) => x.id === p.vehicleId), c = db.customers.find((x) => x.id === p.customerId), d = daysUntil(p.expiry)
  const missing = [!p.policyNo && 'Policy number', !p.premium && 'Premium', !p.documents.length && 'Policy document'].filter(Boolean)
  const upload = (e) => { const f = e.target.files[0]; if (f) update('policies', id, (x) => ({ documents: [...x.documents, { name: f.name, size: `${Math.max(1, Math.round(f.size / 1024))} KB`, date: iso(new Date()) }] }), 'Document attached for this session only (file not uploaded to storage)'); e.target.value = '' }
  return (
    <>
      <BackLink to="/insurance">All policies</BackLink>
      <PageHeader title={p.policyNo || 'Policy number missing'} description={`${p.insurer} · ${p.type}`} badge={<Badge>{p.status}</Badge>}
        actions={p.status === 'Pending verification' && <Button icon={BadgeCheck} onClick={() => update('policies', id, { status: d < 0 ? 'Expired' : 'Active' }, 'Marked verified (session only)')}>Mark verified</Button>} />
      {missing.length > 0 && <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-300">Missing information: {missing.join(', ')}</div>}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Policy details" className="lg:col-span-2"><dl className="grid gap-4 sm:grid-cols-3"><KV k="Insurer" v={p.insurer} /><KV k="Type" v={p.type} /><KV k="Premium" v={p.premium && formatINR(p.premium)} /><KV k="Start" v={p.start} /><KV k="Expiry" v={p.expiry} /><KV k="Days left" v={d < 0 ? `Expired ${-d} days ago` : `${d} days`} /></dl></Card>
        <Card title="Linked records"><div className="space-y-3 text-sm"><div><div className="text-xs text-slate-500">Vehicle</div><Link className="text-accent hover:underline" to={`/vehicles/${v?.id}`}>{v?.reg}</Link> <span className="text-xs text-slate-500">{v?.make} {v?.model}</span></div>
          <div><div className="text-xs text-slate-500">Customer</div><Link className="text-accent hover:underline" to={`/customers/${c?.id}`}>{c?.name}</Link></div></div></Card>
        <Card title="Documents" className="lg:col-span-3" action={<label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-navy-600 bg-navy-700 px-3 text-xs font-medium hover:bg-navy-600"><Upload size={14} />Upload<input type="file" className="sr-only" onChange={upload} /></label>}>
          {p.documents.length ? <ul className="divide-y divide-navy-600/40">{p.documents.map((f, i) => <li key={i} className="flex items-center gap-3 py-2.5 text-sm"><FileText size={16} className="text-accent" /><span className="text-slate-200">{f.name}</span><span className="ml-auto text-xs text-slate-500">{f.size} · {f.date}</span></li>)}</ul> : <EmptyState title="No documents" description="Upload the policy copy to complete this record." />}</Card>
      </div>
    </>
  )
}
