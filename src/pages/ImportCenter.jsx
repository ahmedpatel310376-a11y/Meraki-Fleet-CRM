import { useMemo, useRef, useState } from 'react'
import { AlertCircle, ArrowDownToLine, Check, FileSpreadsheet, Upload, Users, Car, ShieldCheck, Wrench, Target } from 'lucide-react'
import { Badge, Button, Card, PageHeader, Select } from '../components/ui/index.js'
import { useData } from '../context/DataContext.jsx'

const ENTITIES = {
  customers: { label: 'Customers', icon: Users, fields: [['name', 'Name', true], ['phone', 'Phone', true], ['email', 'Email'], ['city', 'City'], ['category', 'Category'], ['tags', 'Tags'], ['joined', 'Joined date']], unique: 'phone' },
  vehicles: { label: 'Vehicles', icon: Car, fields: [['reg', 'Registration number', true], ['make', 'Make', true], ['model', 'Model', true], ['fuel', 'Fuel'], ['year', 'Year'], ['city', 'City'], ['customerId', 'Customer ID'], ['odometer', 'Odometer']], unique: 'reg' },
  policies: { label: 'Insurance policies', icon: ShieldCheck, fields: [['policyNo', 'Policy number'], ['vehicleId', 'Vehicle ID', true], ['customerId', 'Customer ID'], ['insurer', 'Insurer'], ['type', 'Policy type'], ['premium', 'Premium'], ['start', 'Start date'], ['expiry', 'Expiry date', true], ['status', 'Status']], unique: 'policyNo' },
  services: { label: 'Service records', icon: Wrench, fields: [['vehicleId', 'Vehicle ID', true], ['customerId', 'Customer ID'], ['type', 'Service type', true], ['date', 'Service date', true], ['cost', 'Cost'], ['status', 'Status']], unique: null },
  leads: { label: 'Leads', icon: Target, fields: [['name', 'Name', true], ['phone', 'Phone', true], ['category', 'Category', true], ['source', 'Source'], ['status', 'Status'], ['priority', 'Priority'], ['assignee', 'Assignee ID'], ['followUp', 'Follow-up date'], ['enquiry', 'Enquiry'], ['value', 'Estimated value']], unique: 'phone' },
}

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const aliases = { name: ['customername', 'fullname', 'leadname'], phone: ['mobile', 'mobilenumber', 'phonenumber'], reg: ['registration', 'registrationnumber', 'vehicle', 'vehiclereg', 'vehicleregistration'], policyNo: ['policynumber', 'policyno'], vehicleId: ['vehicleid'], customerId: ['customerid'], joined: ['joineddate', 'registrationdate'], expiry: ['expirydate', 'duedate'], start: ['startdate'], date: ['servicedate'], type: ['servicetype', 'policytype'], followUp: ['followupdate'], value: ['estimatedvalue'] }

function parseCsv(text) {
  const rows = []; let row = [], cell = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++ } else if (c === '"') quoted = false; else cell += c }
    else if (c === '"') quoted = true
    else if (c === ',') { row.push(cell.trim()); cell = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell.trim()); if (row.some(Boolean)) rows.push(row); row = []; cell = '' }
    else cell += c
  }
  row.push(cell.trim()); if (row.some(Boolean)) rows.push(row)
  if (!rows.length) return { headers: [], records: [] }
  const headers = rows[0].map((h, i) => (i === 0 ? h.replace(/^\uFEFF/, '') : h) || `Column ${i + 1}`)
  return { headers, records: rows.slice(1).map((cells) => Object.fromEntries(headers.map((h, i) => [h, cells[i] ?? '']))) }
}

function initialMapping(headers, fields) {
  return Object.fromEntries(fields.map(([key]) => {
    const candidates = [key, ...(aliases[key] || [])].map(norm)
    return [key, headers.find((h) => candidates.includes(norm(h))) || '']
  }))
}

export default function ImportCenter() {
  const { db, addMany, newId } = useData()
  const input = useRef(null)
  const [entity, setEntity] = useState('customers'), [fileName, setFileName] = useState(''), [headers, setHeaders] = useState([]), [records, setRecords] = useState([]), [mapping, setMapping] = useState({}), [error, setError] = useState(''), [result, setResult] = useState(null)
  const config = ENTITIES[entity]
  const Icon = config.icon

  const prepared = useMemo(() => records.map((row, i) => {
    const values = Object.fromEntries(config.fields.map(([key]) => [key, String(row[mapping[key]] ?? '').trim()]))
    const problems = config.fields.filter(([key, label, required]) => required && !values[key]).map(([, label]) => `${label} is required`)
    for (const key of ['year', 'odometer', 'premium', 'cost', 'value']) if (values[key] && !Number.isFinite(Number(values[key]))) problems.push(`${key} must be a number`)
    const uniqueValue = config.unique && values[config.unique]
    const duplicate = uniqueValue && db[entity].some((item) => String(item[config.unique] || '').toLowerCase() === uniqueValue.toLowerCase())
    if (duplicate) problems.push(`${config.fields.find(([key]) => key === config.unique)?.[1] || config.unique} already exists`)
    return { row, values, problems, index: i + 1 }
  }), [records, mapping, config, db, entity])

  const validCount = prepared.filter((r) => !r.problems.length).length
  const invalidCount = prepared.length - validCount

  const resetFile = () => { setFileName(''); setHeaders([]); setRecords([]); setMapping({}); setError(''); setResult(null); if (input.current) input.current.value = '' }
  const loadFile = async (file) => {
    setError(''); setResult(null)
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.csv')) { setError('Choose a CSV file to import.'); return }
    if (file.size > 10 * 1024 * 1024) { setError('This file is over 10 MB. Split it into smaller CSV files and try again.'); return }
    try {
      const { headers: nextHeaders, records: nextRecords } = parseCsv(await file.text())
      if (!nextHeaders.length) { setError('This CSV is empty. Add a header row and at least one record.'); return }
      if (!nextRecords.length) { setError('No records found. Add at least one row below the header.'); return }
      setFileName(file.name); setHeaders(nextHeaders); setRecords(nextRecords); setMapping(initialMapping(nextHeaders, ENTITIES[entity].fields))
    } catch { setError('Could not read this file. Please export it as UTF-8 CSV and try again.') }
  }
  const changeEntity = (next) => {
    setEntity(next); setResult(null)
    if (headers.length) setMapping(initialMapping(headers, ENTITIES[next].fields))
  }

  const importRows = () => {
    const rows = prepared.filter((r) => !r.problems.length).map(({ values }) => {
      const item = { id: newId(({ customers: 'C', vehicles: 'V', policies: 'P', services: 'S', leads: 'L' })[entity]) }
      for (const [key, value] of Object.entries(values)) {
        if (!value) continue
        if (['year', 'odometer', 'premium', 'cost', 'value'].includes(key)) item[key] = Number(value)
        else if (key === 'tags') item.tags = value.split(/[;,]/).map((tag) => tag.trim()).filter(Boolean)
        else item[key] = value
      }
      if (entity === 'customers') { item.category ||= 'Individual'; item.tags ||= []; item.notes = []; item.timeline = [{ id: newId('T'), text: 'Customer imported', date: new Date().toISOString().slice(0, 10) }] }
      if (entity === 'vehicles') item.year = item.year || new Date().getFullYear()
      if (entity === 'policies') { item.status ||= 'Active'; item.documents = [] }
      if (entity === 'services') item.status ||= 'Scheduled'
      if (entity === 'leads') { item.status ||= 'New'; item.priority ||= 'Medium'; item.source ||= 'Import'; item.created = new Date().toISOString().slice(0, 10) }
      return item
    })
    addMany(entity, rows, `Imported ${rows.length} ${config.label.toLowerCase()} for this session`)
    setResult({ imported: rows.length, skipped: invalidCount })
  }

  const downloadTemplate = () => {
    const csv = `${config.fields.map(([, label]) => label).join(',')}\n`
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = `${entity}-import-template.csv`; link.click(); URL.revokeObjectURL(url)
  }

  return <>
    <PageHeader title="Data Import Center" description="Bring your customer, vehicle, policy, service, and lead records into Meraki Fleet." badge={<Badge tone="info">CSV import</Badge>} />
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]">
      <div className="space-y-5">
        <Card title="1. Choose what to import" subtitle="CSV files up to 10 MB are supported.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Record type" value={entity} onChange={(e) => changeEntity(e.target.value)} options={Object.entries(ENTITIES).map(([value, e]) => ({ value, label: e.label }))} />
            <div className="flex items-end"><Button variant="secondary" icon={ArrowDownToLine} onClick={downloadTemplate}>Download CSV template</Button></div>
          </div>
          <button type="button" onClick={() => input.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); loadFile(e.dataTransfer.files?.[0]) }} className="mt-5 flex min-h-36 w-full flex-col items-center justify-center rounded-xl border border-dashed border-navy-500 bg-navy-900/60 px-5 text-center transition hover:border-accent/70 hover:bg-navy-900">
            {fileName ? <><FileSpreadsheet className="mb-2 text-emerald-400" size={26} /><span className="text-sm font-medium text-white">{fileName}</span><span className="mt-1 text-xs text-slate-500">{records.length.toLocaleString()} rows · Click to choose another file</span></> : <><Upload className="mb-2 text-accent" size={26} /><span className="text-sm font-medium text-white">Drop a CSV file here or browse</span><span className="mt-1 text-xs text-slate-500">CSV only · Maximum 10 MB</span></>}
          </button>
          <input ref={input} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => loadFile(e.target.files?.[0])} />
          {error && <p role="alert" className="mt-3 flex items-center gap-2 text-sm text-red-400"><AlertCircle size={15} />{error}</p>}
        </Card>

        {headers.length > 0 && <Card title="2. Match your columns" subtitle="Choose which CSV column contains each field. Required fields are marked with an asterisk.">
          <div className="grid gap-3 sm:grid-cols-2">
            {config.fields.map(([key, label, required]) => <Select key={key} label={`${label}${required ? ' *' : ''}`} value={mapping[key] || ''} onChange={(e) => setMapping((m) => ({ ...m, [key]: e.target.value }))} options={[{ value: '', label: 'Skip this field' }, ...headers.map((h) => ({ value: h, label: h }))]} />)}
          </div>
        </Card>}
      </div>

      <div className="space-y-5">
        <Card title="Import guide" subtitle="A quick check before bringing in your data.">
          <div className="space-y-3 text-sm text-slate-300">{[
            'Download the template for your record type.',
            'Add one record per row and keep the header row.',
            'Review column matches and row issues before importing.',
          ].map((text, i) => <div key={text} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">{i + 1}</span><span>{text}</span></div>)}</div>
          <div className="mt-5 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-relaxed text-amber-200/80">Imports are added to this browser session only. Records are not saved to a database yet. Existing records with the same phone, registration, or policy number are flagged as duplicates.</div>
        </Card>
        <Card title="Ready to import">
          <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent"><Icon size={20} /></span><div><div className="text-sm font-medium text-white">{db[entity].length.toLocaleString()} {config.label.toLowerCase()}</div><div className="text-xs text-slate-500">currently in this session</div></div></div>
          {records.length > 0 && <div className="mt-4 grid grid-cols-2 gap-2"><div className="rounded-lg bg-navy-900 p-3"><div className="text-lg font-semibold text-emerald-400">{validCount}</div><div className="text-xs text-slate-500">ready to import</div></div><div className="rounded-lg bg-navy-900 p-3"><div className="text-lg font-semibold text-amber-400">{invalidCount}</div><div className="text-xs text-slate-500">need attention</div></div></div>}
          {result && <div role="status" className="mt-4 flex items-center gap-2 text-sm text-emerald-300"><Check size={16} />Imported {result.imported} {config.label.toLowerCase()}{result.skipped ? ` · ${result.skipped} skipped` : ''}</div>}
          <Button className="mt-4 w-full" icon={Upload} disabled={!records.length || !validCount} onClick={importRows}>Import {validCount ? `${validCount} records` : 'records'}</Button>
        </Card>
      </div>
    </div>

    {prepared.length > 0 && <Card className="mt-5" title="3. Preview and validate" subtitle={`Showing ${Math.min(prepared.length, 8)} of ${prepared.length.toLocaleString()} rows. Rows with issues will be skipped.`}>
      <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead><tr className="border-b border-navy-600 text-xs uppercase text-slate-500"><th className="px-3 py-2">Row</th>{config.fields.slice(0, 5).map(([key, label]) => <th key={key} className="px-3 py-2">{label}</th>)}<th className="px-3 py-2">Validation</th></tr></thead><tbody>{prepared.slice(0, 8).map((r) => <tr key={r.index} className="border-b border-navy-700/70"><td className="px-3 py-2.5 text-slate-500">{r.index}</td>{config.fields.slice(0, 5).map(([key]) => <td key={key} className="max-w-48 truncate px-3 py-2.5 text-slate-300">{r.values[key] || '—'}</td>)}<td className="px-3 py-2.5">{r.problems.length ? <span className="text-xs text-amber-300">{r.problems.join(' · ')}</span> : <span className="inline-flex items-center gap-1 text-xs text-emerald-400"><Check size={13} />Ready</span>}</td></tr>)}</tbody></table></div>
    </Card>}
  </>
}
