import { TrendingUp, TrendingDown } from 'lucide-react'
import useCountUp from '../../hooks/useCountUp.js'
import { cn } from '../../utils/cn.js'

export function Card({ title, subtitle, action, children, className, bodyClass }) {
  return (
    <section className={cn('rounded-xl border border-navy-600/70 bg-navy-800 shadow-card', className)}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 px-5 pt-4">
          <div><h3 className="text-sm font-semibold text-white">{title}</h3>{subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}</div>
          {action}
        </header>
      )}
      <div className={cn('p-5', bodyClass)}>{children}</div>
    </section>
  )
}
export function StatCard({ label, value, trend, hint, icon: Icon, loading }) {
  const shown = useCountUp(value)
  const up = trend >= 0, Tr = up ? TrendingUp : TrendingDown
  return (
    <div className="rounded-xl border border-navy-600/70 bg-navy-800 p-4 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-accent/40">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent"><Icon size={16} /></span>
      </div>
      {loading ? <div className="mt-3 h-7 w-24 animate-pulse rounded bg-navy-700" /> : <div className="mt-2 text-2xl font-semibold tracking-tight text-white">{shown}</div>}
      {trend !== undefined && <div className={cn('mt-1 flex items-center gap-1 text-xs', up ? 'text-emerald-400' : 'text-red-400')}>
        <Tr size={12} />{Math.abs(trend)}% <span className="text-slate-500">vs previous period</span>
      </div>}
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </div>
  )
}
