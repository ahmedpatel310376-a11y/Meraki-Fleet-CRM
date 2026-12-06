import { useMemo, useRef, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { SearchBar } from '../ui/index.js'
import useClickOutside from '../../hooks/useClickOutside.js'
import { NAV_ITEMS } from '../../utils/navigation.js'
import { SEARCH_RECORDS } from '../../services/mockData.js'

export default function GlobalSearch() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  const close = useCallback(() => setOpen(false), [])
  useClickOutside(ref, close)
  const results = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return []
    return [
      ...NAV_ITEMS.filter((n) => n.label.toLowerCase().includes(t)).map((n) => ({ type: 'Page', label: n.label, to: n.path })),
      ...SEARCH_RECORDS.filter((r) => r.label.toLowerCase().includes(t)),
    ].slice(0, 8)
  }, [q])
  const go = (to) => { navigate(to); setQ(''); setOpen(false) }
  return (
    <div ref={ref} className="relative w-full max-w-md">
      <SearchBar value={q} onChange={(v) => { setQ(v); setOpen(true) }} onClear={() => setQ('')} onFocus={() => setOpen(true)}
        onKeyDown={(e) => e.key === 'Enter' && results[0] && go(results[0].to)} placeholder="Search customers, vehicles, pages…" />
      {open && q.trim() && (
        <ul className="absolute z-40 mt-2 w-full animate-scale-in overflow-hidden rounded-xl border border-navy-600 bg-navy-800 py-1 shadow-2xl">
          {results.length ? results.map((r, i) => (
            <li key={i}><button type="button" onClick={() => go(r.to)} className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm text-slate-200 hover:bg-navy-700">
              <span className="truncate">{r.label}</span><span className="shrink-0 text-[10px] uppercase tracking-wide text-slate-500">{r.type}</span></button></li>
          )) : <li className="px-3 py-3 text-sm text-slate-500">No matches for “{q}”</li>}
        </ul>
      )}
    </div>
  )
}
