import { Search, X, ChevronDown } from 'lucide-react'
import { cn } from '../../utils/cn.js'
const field = 'w-full h-9 rounded-lg bg-navy-900 border border-navy-600 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent'

export function Input({ label, className, ...p }) {
  return (
    <label className="block text-xs font-medium text-slate-400">
      {label && <span className="mb-1 block">{label}</span>}
      <input {...p} className={cn(field, 'px-3', className)} />
    </label>
  )
}
export function Select({ label, options, className, ...p }) {
  return (
    <label className="block text-xs font-medium text-slate-400">
      {label && <span className="mb-1 block">{label}</span>}
      <span className="relative block">
        <select {...p} className={cn(field, 'appearance-none pl-3 pr-8 cursor-pointer', className)}>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
      </span>
    </label>
  )
}
export function SearchBar({ value, onChange, onClear, placeholder = 'Search…', className, ...p }) {
  return (
    <div className={cn('relative', className)}>
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
      <input {...p} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={cn(field, 'pl-9 pr-8')} />
      {value && <button type="button" aria-label="Clear search" onClick={onClear} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"><X size={14} /></button>}
    </div>
  )
}
