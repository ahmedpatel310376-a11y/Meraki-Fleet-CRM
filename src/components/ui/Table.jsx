import { Loader, EmptyState } from './Feedback.jsx'
import { cn } from '../../utils/cn.js'
export default function Table({ columns, rows, loading, emptyTitle = 'No records found' }) {
  if (loading) return <Loader />
  if (!rows?.length) return <EmptyState title={emptyTitle} />
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead><tr className="border-b border-navy-600/70 text-xs uppercase tracking-wide text-slate-500">
          {columns.map((c) => <th key={c.key} className={cn('px-3 py-2 font-medium', c.align === 'right' && 'text-right')}>{c.header}</th>)}
        </tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id ?? i} className="border-b border-navy-600/40 last:border-0 hover:bg-navy-700/40">
              {columns.map((c) => <td key={c.key} className={cn('px-3 py-2.5 text-slate-300', c.align === 'right' && 'text-right')}>{c.render ? c.render(r) : r[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
