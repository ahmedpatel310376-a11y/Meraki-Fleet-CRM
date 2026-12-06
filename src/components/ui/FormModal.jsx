import { useEffect, useState } from 'react'
import Modal from './Modal.jsx'
import Button from './Button.jsx'
import { Input, Select } from './Form.jsx'

// Config-driven form. fields: [{name,label,type,required,options,pattern,patternMsg,full}]
export default function FormModal({ open, onClose, title, fields, initial, onSubmit, submitLabel = 'Save', wide, children }) {
  const [v, setV] = useState({}), [err, setErr] = useState({})
  useEffect(() => { if (open) { setV(initial || {}); setErr({}) } }, [open]) // eslint-disable-line
  const set = (n, x) => setV((p) => ({ ...p, [n]: x }))
  const submit = (e) => {
    e.preventDefault()
    const E = {}
    fields.forEach((f) => { const x = v[f.name]; if (f.required && !String(x ?? '').trim()) E[f.name] = 'Required'; else if (x && f.pattern && !f.pattern.test(x)) E[f.name] = f.patternMsg || 'Invalid value' })
    setErr(E)
    if (!Object.keys(E).length) { onSubmit(v); onClose() }
  }
  const opt = (o) => (typeof o === 'string' ? { value: o, label: o } : o)
  return (
    <Modal open={open} onClose={onClose} title={title} wide={wide} footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" form="form-modal">{submitLabel}</Button></>}>
      <form id="form-modal" onSubmit={submit} noValidate className="grid gap-3 sm:grid-cols-2">
        {fields.map((f) => {
          const label = f.required ? `${f.label} *` : f.label
          return (
            <div key={f.name} className={f.full || f.type === 'textarea' ? 'sm:col-span-2' : ''}>
              {f.type === 'select' ? <Select label={label} value={v[f.name] || ''} onChange={(e) => set(f.name, e.target.value)} options={[{ value: '', label: 'Select…' }, ...f.options.map(opt)]} />
                : f.type === 'textarea' ? <label className="block text-xs font-medium text-slate-400"><span className="mb-1 block">{label}</span><textarea rows={3} value={v[f.name] || ''} onChange={(e) => set(f.name, e.target.value)} className="w-full rounded-lg border border-navy-600 bg-navy-900 px-3 py-2 text-sm text-slate-100 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent" /></label>
                : f.type === 'file' ? <Input label={label} type="file" className="pt-1.5 file:mr-3 file:rounded file:border-0 file:bg-navy-700 file:px-2 file:py-0.5 file:text-xs file:text-slate-200" onChange={(e) => { const file = e.target.files[0]; set(f.name, file ? file.name : '') }} />
                : <Input label={label} type={f.type || 'text'} value={v[f.name] ?? ''} onChange={(e) => set(f.name, e.target.value)} />}
              {err[f.name] && <p className="mt-1 text-xs text-red-400">{err[f.name]}</p>}
            </div>)
        })}
      </form>
      {children}
    </Modal>
  )
}
