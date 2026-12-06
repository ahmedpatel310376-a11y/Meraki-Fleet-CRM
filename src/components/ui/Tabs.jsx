import { cn } from '../../utils/cn.js'
export default function Tabs({ tabs, value, onChange, pill, className }) {
  return (
    <div role="tablist" className={cn('flex gap-1 overflow-x-auto', !pill && 'border-b border-navy-600/70', className)}>
      {tabs.map((t) => (
        <button key={t.id} type="button" role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={cn('whitespace-nowrap text-sm font-medium transition-colors', pill ? cn('rounded-full border px-3 py-1 text-xs', value === t.id ? 'border-accent bg-accent text-white' : 'border-navy-600 text-slate-400 hover:text-white') : cn('-mb-px border-b-2 px-4 py-2.5', value === t.id ? 'border-accent text-white' : 'border-transparent text-slate-400 hover:text-white'))}>
          {t.label}{t.count !== undefined && <span className="ml-1.5 rounded bg-navy-700 px-1.5 text-[10px] text-slate-300">{t.count}</span>}
        </button>))}
    </div>
  )
}
