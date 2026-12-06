import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, AlertTriangle } from 'lucide-react'
import { PageHeader, Card, Button, Badge, Tabs, DataTable, FormModal, Modal, ConfirmDialog, Input, Select } from '../components/ui/index.js'
import { useData } from '../context/DataContext.jsx'
import * as svc from '../services/communicationService.js'
import { toUserMessage } from '../lib/errors.js'

const CHANNELS = ['whatsapp', 'sms', 'call']
const TRIGGERS = [{ value: 'insurance_renewal', label: 'Insurance renewal' }, { value: 'service_due', label: 'Service due' }, { value: 'lead_followup', label: 'Lead follow-up' }, { value: 'custom', label: 'Custom' }]
const TONE = { queued: 'info', dry_run: 'warning', sent: 'info', delivered: 'success', read: 'success', failed: 'danger', received: 'neutral' }
const EMPTY = { name: '', channel: 'whatsapp', language: 'en', body: '', provider_template_name: '', dlt_template_id: '', is_active: true }
const fmt = (d) => (d ? new Date(d).toLocaleString('en-IN') : '—')

function useResource(fn) {
  const [s, setS] = useState({ rows: [], loading: true, error: null })
  const load = useCallback(() => { setS((p) => ({ ...p, loading: true, error: null })); fn().then((rows) => setS({ rows, loading: false, error: null })).catch((e) => setS({ rows: [], loading: false, error: toUserMessage(e) })) }, [fn])
  useEffect(() => { load() }, [load])
  return { ...s, reload: load }
}
const Switch = ({ on, onChange, label }) => <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onChange} className={`relative h-5 w-9 rounded-full transition-colors ${on ? 'bg-accent' : 'bg-navy-600'}`}><span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${on ? 'left-[18px]' : 'left-0.5'}`} /></button>

function TemplateEditor({ open, tpl, onClose, onSave }) {
  const [f, setF] = useState(EMPTY), [err, setErr] = useState('')
  useEffect(() => { if (open) { setF(tpl ? { ...EMPTY, ...tpl } : EMPTY); setErr('') } }, [open, tpl])
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }))
  const vars = svc.extractVariables(f.body)
  const submit = (e) => {
    e.preventDefault()
    if (!f.name.trim()) return setErr('Name is required.')
    if (!f.body.trim()) return setErr('Message text is required.')
    onSave({ id: tpl?.id, name: f.name.trim(), channel: f.channel, language: f.language || 'en', body: f.body, variables: vars, is_active: f.is_active,
      provider_template_name: f.channel === 'whatsapp' ? f.provider_template_name.trim() || null : null, dlt_template_id: f.channel === 'sms' ? f.dlt_template_id.trim() || null : null })
  }
  return (
    <Modal open={open} onClose={onClose} wide title={tpl ? 'Edit template' : 'New template'} footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" form="tpl-form">Save template</Button></>}>
      <form id="tpl-form" onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-2">
        <Input label="Template name *" value={f.name} onChange={(e) => set('name', e.target.value)} />
        <Select label="Channel" value={f.channel} onChange={(e) => set('channel', e.target.value)} options={CHANNELS.map((c) => ({ value: c, label: c }))} />
        <label className="block text-xs font-medium text-slate-400 sm:col-span-2"><span className="mb-1 block">Message text * — use {'{{name}}'}, {'{{vehicle_reg}}'}, {'{{expiry_date}}'} …</span>
          <textarea rows={4} value={f.body} onChange={(e) => set('body', e.target.value)} className="w-full rounded-lg border border-navy-600 bg-navy-900 px-3 py-2 text-sm text-slate-100 focus:border-accent focus:outline-none" /></label>
        {f.channel === 'whatsapp' && <><Input label="Meta-approved template name" value={f.provider_template_name} onChange={(e) => set('provider_template_name', e.target.value)} /><Input label="Language code" value={f.language} onChange={(e) => set('language', e.target.value)} />
          <p className="flex gap-2 rounded-lg bg-amber-500/10 p-3 text-xs text-amber-300 sm:col-span-2"><AlertTriangle size={14} className="mt-0.5 shrink-0" />WhatsApp only delivers business-initiated messages through templates approved by Meta. Editing the text here does not change an approved template; the text is sent as-is only for replies inside the 24-hour window.</p></>}
        {f.channel === 'sms' && <Input label="DLT template ID (if your provider needs it)" value={f.dlt_template_id} onChange={(e) => set('dlt_template_id', e.target.value)} />}
        <div className="sm:col-span-2"><div className="mb-1 text-xs text-slate-500">Variables detected: {vars.length ? vars.join(', ') : 'none'}</div><div className="rounded-xl rounded-tl-none bg-navy-700 px-4 py-3 text-sm text-slate-100">{svc.renderPreview(f.body) || <span className="text-slate-500">Preview appears here</span>}</div></div>
        <label className="flex items-center gap-2 text-sm text-slate-300"><input type="checkbox" checked={f.is_active} onChange={(e) => set('is_active', e.target.checked)} />Active</label>
        {err && <p role="alert" className="text-sm text-red-400 sm:col-span-2">{err}</p>}
      </form>
    </Modal>
  )
}

export default function Automation() {
  const { notify } = useData()
  const [tab, setTab] = useState('templates'), [tplEdit, setTplEdit] = useState(null), [ruleEdit, setRuleEdit] = useState(null), [del, setDel] = useState(null), [enable, setEnable] = useState(null), [globalAsk, setGlobalAsk] = useState(false)
  const T = useResource(svc.listTemplates), R = useResource(svc.listRules), M = useResource(svc.listMessages), C = useResource(svc.listCalls), S = useResource(svc.getSettings)
  const tplName = (id) => T.rows.find((t) => t.id === id)?.name || '—'
  const attempt = async (fn, ok, after) => { try { await fn(); notify(ok); after?.() } catch (e) { notify(e.code === '23503' ? 'This template is used by a rule. Remove the rule first.' : toUserMessage(e)) } }
  const actions = (onEdit, onDelete) => ({ key: 'a', header: '', sortable: false, render: (r) => <span className="flex gap-1"><Button size="sm" variant="ghost" aria-label="Edit" icon={Pencil} onClick={() => onEdit(r)} /><Button size="sm" variant="ghost" aria-label="Delete" icon={Trash2} onClick={() => onDelete(r)} /></span> })
  const globalOn = S.rows.global_enabled === true

  const tplCols = [{ key: 'name', header: 'Template', render: (r) => <span className="font-medium text-white">{r.name}</span> }, { key: 'channel', header: 'Channel', render: (r) => <Badge tone="info">{r.channel}</Badge> },
    { key: 'body', header: 'Message', render: (r) => <span className="block max-w-xs truncate">{r.body}</span> }, { key: 'is_active', header: 'Status', render: (r) => <Badge tone={r.is_active ? 'success' : 'neutral'}>{r.is_active ? 'Active' : 'Inactive'}</Badge> }, actions(setTplEdit, (r) => setDel({ kind: 'template', row: r }))]
  const ruleCols = [{ key: 'name', header: 'Rule', render: (r) => <span className="font-medium text-white">{r.name}</span> }, { key: 'trigger_type', header: 'Trigger' }, { key: 'days_offset', header: 'Days before', align: 'right' },
    { key: 'tpl', header: 'Template', render: (r) => `${tplName(r.template_id)} · ${r.channel}` }, { key: 'send_hour', header: 'Hour (IST)', align: 'right' }, { key: 'last_run_at', header: 'Last run', render: (r) => fmt(r.last_run_at) },
    { key: 'enabled', header: 'Enabled', sortable: false, render: (r) => <Switch on={r.enabled} label={`Toggle ${r.name}`} onChange={() => (r.enabled ? attempt(() => svc.setRuleEnabled(r.id, false), 'Rule disabled', R.reload) : setEnable(r))} /> }, actions(setRuleEdit, (r) => setDel({ kind: 'rule', row: r }))]
  const ruleFields = [{ name: 'name', label: 'Rule name', required: true, full: true }, { name: 'trigger_type', label: 'Trigger', type: 'select', options: TRIGGERS, required: true },
    { name: 'days_offset', label: 'Days before due date', type: 'number', required: true, pattern: /^-?\d{1,3}$/, patternMsg: 'Whole number' }, { name: 'template_id', label: 'Template', type: 'select', required: true, full: true, options: T.rows.filter((t) => t.is_active).map((t) => ({ value: t.id, label: `${t.name} · ${t.channel}` })) },
    { name: 'send_hour', label: 'Send hour (0–23, IST)', type: 'number', required: true, pattern: /^([0-9]|1[0-9]|2[0-3])$/, patternMsg: '0 to 23' }]

  return (
    <>
      <PageHeader title="Communication Automation" description="Edit message templates and automation rules here — no code changes needed. Sending runs on the server." badge={<Badge tone={globalOn ? 'success' : 'warning'}>{globalOn ? 'Automation ON' : 'Automation OFF'}</Badge>}
        actions={tab === 'templates' ? <Button icon={Plus} onClick={() => setTplEdit({})}>New template</Button> : tab === 'rules' ? <Button icon={Plus} disabled={!T.rows.length} onClick={() => setRuleEdit({})}>New rule</Button> : null} />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'templates', label: 'Templates', count: T.rows.length }, { id: 'rules', label: 'Automation rules', count: R.rows.length }, { id: 'messages', label: 'Message log' }, { id: 'calls', label: 'Call log' }, { id: 'settings', label: 'Settings' }]} />
      <div className="mt-5">
        {tab === 'templates' && <Card bodyClass="p-0"><DataTable rows={T.rows} columns={tplCols} loading={T.loading} error={T.error} onRetry={T.reload} searchKeys={['name', 'body']} filters={[{ key: 'channel', label: 'channels', options: CHANNELS }]} emptyTitle="No templates yet" /></Card>}
        {tab === 'rules' && <Card bodyClass="p-0"><DataTable rows={R.rows} columns={ruleCols} loading={R.loading || T.loading} error={R.error} onRetry={R.reload} searchKeys={['name']} filters={[{ key: 'channel', label: 'channels', options: CHANNELS }]} emptyTitle="No automation rules yet" /></Card>}
        {tab === 'messages' && <Card bodyClass="p-0"><DataTable rows={M.rows} loading={M.loading} error={M.error} onRetry={M.reload} searchKeys={['recipient_phone', 'body']} filters={[{ key: 'channel', label: 'channels', options: CHANNELS }, { key: 'status', label: 'statuses', options: Object.keys(TONE) }, { key: 'direction', label: 'directions', options: ['outbound', 'inbound'] }]} emptyTitle="No messages logged yet"
          columns={[{ key: 'created_at', header: 'Time', render: (r) => fmt(r.created_at) }, { key: 'direction', header: 'Dir' }, { key: 'channel', header: 'Channel' }, { key: 'recipient_phone', header: 'Phone' }, { key: 'body', header: 'Message', render: (r) => <span className="block max-w-xs truncate">{r.body}</span> }, { key: 'status', header: 'Status', render: (r) => <span title={r.error || ''}><Badge tone={TONE[r.status]}>{r.status}</Badge></span> }]} /></Card>}
        {tab === 'calls' && <Card bodyClass="p-0"><DataTable rows={C.rows} loading={C.loading} error={C.error} onRetry={C.reload} searchKeys={['phone']} emptyTitle="No calls logged yet"
          columns={[{ key: 'created_at', header: 'Time', render: (r) => fmt(r.created_at) }, { key: 'direction', header: 'Dir' }, { key: 'phone', header: 'Phone' }, { key: 'status', header: 'Status', render: (r) => <Badge tone={r.status === 'completed' ? 'success' : r.status === 'dry_run' ? 'warning' : 'neutral'}>{r.status}</Badge> }, { key: 'duration_seconds', header: 'Duration (s)', align: 'right' }]} /></Card>}
        {tab === 'settings' && <Card title="Global automation switch" subtitle="Master switch. When off, no rule runs, whatever each rule's own toggle says.">
          {S.error ? <p className="text-sm text-red-400">{S.error}</p> : <div className="flex items-center gap-3"><Switch on={globalOn} label="Global automation" onChange={() => (globalOn ? attempt(() => svc.setSetting('global_enabled', false), 'Automation turned off', S.reload) : setGlobalAsk(true))} /><span className="text-sm text-slate-300">{globalOn ? 'On' : 'Off'}</span></div>}
          <p className="mt-4 text-xs text-slate-500">Provider keys and the dry-run setting are server secrets and cannot be viewed or changed from this page. While the server is in dry-run mode, rules log messages as “dry_run” and nothing is sent.</p></Card>}
      </div>

      <TemplateEditor open={!!tplEdit} tpl={tplEdit?.id ? tplEdit : null} onClose={() => setTplEdit(null)} onSave={(t) => { setTplEdit(null); attempt(() => svc.saveTemplate(t), 'Template saved', T.reload) }} />
      <FormModal open={!!ruleEdit} onClose={() => setRuleEdit(null)} title={ruleEdit?.id ? 'Edit rule' : 'New rule'} fields={ruleFields} initial={ruleEdit?.id ? ruleEdit : { trigger_type: 'insurance_renewal', days_offset: 7, send_hour: 10 }}
        onSubmit={(v) => attempt(() => svc.saveRule({ id: ruleEdit?.id, name: v.name, trigger_type: v.trigger_type, days_offset: Number(v.days_offset), template_id: v.template_id, channel: T.rows.find((t) => t.id === v.template_id)?.channel, send_hour: Number(v.send_hour) }), 'Rule saved', R.reload)} />
      <ConfirmDialog open={!!del} danger onClose={() => setDel(null)} title={`Delete ${del?.kind}`} message={`Delete “${del?.row.name}”? This cannot be undone.`} confirmLabel="Delete"
        onConfirm={() => attempt(() => (del.kind === 'template' ? svc.deleteTemplate(del.row.id) : svc.deleteRule(del.row.id)), `${del.kind === 'template' ? 'Template' : 'Rule'} deleted`, del.kind === 'template' ? T.reload : R.reload)} />
      <ConfirmDialog open={!!enable} onClose={() => setEnable(null)} title="Enable rule" message={`“${enable?.name}” will send to real customers at its next scheduled run, if the global switch is on and the server is not in dry-run mode.`} confirmLabel="Enable" onConfirm={() => attempt(() => svc.setRuleEnabled(enable.id, true), 'Rule enabled', R.reload)} />
      <ConfirmDialog open={globalAsk} onClose={() => setGlobalAsk(false)} title="Turn automation on" message="Enabled rules will start running on schedule. Messages only go out if the server has dry-run switched off." confirmLabel="Turn on" onConfirm={() => attempt(() => svc.setSetting('global_enabled', true), 'Automation turned on', S.reload)} />
    </>
  )
}
