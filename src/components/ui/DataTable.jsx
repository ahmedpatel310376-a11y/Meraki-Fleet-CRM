import { useMemo, useState } from 'react'
import { ArrowUpDown, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react'
import { SearchBar, Select } from './Form.jsx'
import { Loader, EmptyState } from './Feedback.jsx'
import Button from './Button.jsx'
import { cn } from '../../utils/cn.js'

// Searchable, sortable, filterable, paginated table.
// filters: [{key,label,options:[string|{value,label}]}] — matches row[key] exactly.
export default function DataTable({ columns, rows, searchKeys = [], searchPlaceholder = 'Search…', filters = [], pageSize = 10, onRowClick, loading, error, onRetry, toolbar, emptyTitle = 'No records found' }) {
  const [q, setQ] = useState(''), [fv, setFv] = useState({}), [sort, setSort] = useState(null), [page, setPage] = useState(1)
  const out = useMemo(() => {
    let x = rows.filter((row) => filters.every((f) => !fv[f.key] || String(row[f.key]) === fv[f.key]))
    const t = q.trim().toLowerCase()
    if (t) x = x.filter((row) => searchKeys.some((k) => String(row[k] ?? '').toLowerCase().includes(t)))
    if (sort) {
      const c = columns.find((c) => c.key === sort.key), g = (row) => (c?.sortValue ? c.sortValue(row) : row[sort.key])
      x = [...x].sort((a, b) => { const A = g(a), B = g(b), d = typeof A === 'number' && typeof B === 'number' ? A - B : String(A ?? '').localeCompare(String(B ?? '')); return sort.dir === 'asc' ? d : -d })
    }
    return x
  }, [rows, q, fv, sort]) // eslint-disable-line
  const pages = Math.max(1, Math.ceil(out.length / pageSize)), cur = Math.min(page, pages), slice = out.slice((cur - 1) * pageSize, cur * pageSize)
  const toggle = (k) => setSort((s) => (s?.key === k ? (s.dir === 'asc' ? { key: k, dir: 'desc' } : null) : { key: k, dir: 'asc' }))
  const opt = (o) => (typeof o === 'string' ? { value: o, label: o } : o)
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-navy-600/60 p-3">
        {searchKeys.length > 0 && <SearchBar className="w-full sm:w-64" value={q} onChange={(v) => { setQ(v); setPage(1) }} onClear={() => setQ('')} placeholder={searchPlaceholder} />}
        {filters.map((f) => <Select key={f.key} aria-label={f.label} className="w-36" value={fv[f.key] || ''} onChange={(e) => { setFv({ ...fv, [f.key]: e.target.value }); setPage(1) }} options={[{ value: '', label: `All ${f.label}` }, ...f.options.map(opt)]} />)}
        {(q || Object.values(fv).some(Boolean)) && <Button size="sm" variant="ghost" onClick={() => { setQ(''); setFv({}); setPage(1) }}>Clear</Button>}
        <div className="ml-auto flex gap-2">{toolbar}</div>
      </div>
      {loading ? <Loader /> : error ? <EmptyState icon={AlertTriangle} title="Couldn't load data" description={String(error)} action={onRetry && <Button variant="secondary" onClick={onRetry}>Retry</Button>} />
        : !out.length ? <EmptyState title={emptyTitle} description={q || Object.values(fv).some(Boolean) ? 'Try changing your search or filters.' : undefined} /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-navy-600/70 text-xs uppercase tracking-wide text-slate-500">
                {columns.map((c) => <th key={c.key} className={cn('whitespace-nowrap px-4 py-2.5 font-medium', c.align === 'right' && 'text-right')}>
                  {c.sortable === false ? c.header : <button type="button" onClick={() => toggle(c.key)} className="inline-flex items-center gap-1 uppercase hover:text-white">{c.header}<ArrowUpDown size={11} className={sort?.key === c.key ? 'text-accent' : 'opacity-40'} /></button>}</th>)}
              </tr></thead>
              <tbody>{slice.map((row, i) => (
                <tr key={row.id ?? i} onClick={onRowClick ? () => onRowClick(row) : undefined} className={cn('animate-fade-in border-b border-navy-600/40 last:border-0 hover:bg-navy-700/40', onRowClick && 'cursor-pointer')}>
                  {columns.map((c) => <td key={c.key} className={cn('whitespace-nowrap px-4 py-2.5 text-slate-300', c.align === 'right' && 'text-right')}>{c.render ? c.render(row) : row[c.key] ?? '—'}</td>)}
                </tr>))}</tbody>
            </table>
          </div>)}
      {!loading && !error && out.length > 0 && (
        <div className="flex items-center justify-between border-t border-navy-600/60 px-4 py-2.5 text-xs text-slate-500">
          <span>{(cur - 1) * pageSize + 1}–{Math.min(cur * pageSize, out.length)} of {out.length}</span>
          <div className="flex items-center gap-1"><Button size="sm" variant="ghost" aria-label="Previous page" disabled={cur === 1} onClick={() => setPage(cur - 1)} icon={ChevronLeft} /><span>Page {cur} / {pages}</span><Button size="sm" variant="ghost" aria-label="Next page" disabled={cur === pages} onClick={() => setPage(cur + 1)} icon={ChevronRight} /></div>
        </div>)}
    </div>
  )
}
