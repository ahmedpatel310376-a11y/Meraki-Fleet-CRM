import { Loader2, Inbox } from 'lucide-react'
export function Loader({ label = 'Loading…' }) {
  return <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-400"><Loader2 size={16} className="animate-spin text-accent" />{label}</div>
}
export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-navy-700 text-slate-400"><Icon size={20} /></span>
      <h4 className="text-sm font-semibold text-white">{title}</h4>
      {description && <p className="mt-1 max-w-sm text-xs text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
