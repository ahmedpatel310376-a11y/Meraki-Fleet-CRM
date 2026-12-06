import { useRef, useState, useCallback } from 'react'
import useClickOutside from '../../hooks/useClickOutside.js'
import { cn } from '../../utils/cn.js'
export default function Dropdown({ trigger, children, align = 'right', panelClass, label }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  useClickOutside(ref, close)
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">{trigger}</button>
      {open && <div className={cn('absolute z-40 mt-2 origin-top animate-scale-in rounded-xl border border-navy-600 bg-navy-800 shadow-2xl', align === 'right' ? 'right-0' : 'left-0', panelClass)}>{typeof children === 'function' ? children(close) : children}</div>}
    </div>
  )
}
