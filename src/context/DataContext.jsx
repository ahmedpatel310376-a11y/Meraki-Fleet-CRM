// In-memory data layer fed by sampleData.js. Changes live only in this browser session.
// Replace add/update with Supabase calls in Part 3 — page code will not need to change.
import { createContext, useContext, useState, useCallback, useMemo } from 'react'
import { SAMPLE, employeeActivity } from '../services/sampleData.js'

const Ctx = createContext(null)
export const useData = () => useContext(Ctx)

export function DataProvider({ children }) {
  const [db, setDb] = useState({ ...SAMPLE, activity: employeeActivity })
  const [toast, setToast] = useState(null)
  const notify = useCallback((m) => { setToast(m); setTimeout(() => setToast(null), 3200) }, [])
  const add = useCallback((k, item, msg) => { setDb((d) => ({ ...d, [k]: [item, ...d[k]] })); notify(msg || 'Added for this session only — not saved to a database') }, [notify])
  const addMany = useCallback((k, items, msg) => { if (items.length) setDb((d) => ({ ...d, [k]: [...items, ...d[k]] })); if (msg) notify(msg) }, [notify])
  const update = useCallback((k, id, patch, msg) => { setDb((d) => ({ ...d, [k]: d[k].map((x) => (x.id === id ? { ...x, ...(typeof patch === 'function' ? patch(x) : patch) } : x)) })); if (msg) notify(msg) }, [notify])
  const newId = useCallback((p) => `${p}-${Date.now().toString().slice(-6)}`, [])
  const value = useMemo(() => ({ db, add, addMany, update, newId, notify }), [db, add, addMany, update, newId, notify])
  return (
    <Ctx.Provider value={value}>
      {children}
      {toast && <div role="status" className="fixed bottom-5 right-5 z-[60] animate-slide-in max-w-sm rounded-lg border border-navy-600 bg-navy-800 px-4 py-3 text-sm text-slate-100 shadow-2xl">{toast}</div>}
    </Ctx.Provider>
  )
}
