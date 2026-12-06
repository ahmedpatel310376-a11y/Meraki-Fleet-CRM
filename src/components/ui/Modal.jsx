import { useEffect } from 'react'
import { X } from 'lucide-react'
export default function Modal({ open, onClose, title, children, footer, wide }) {
  useEffect(() => {
    if (!open) return
    const esc = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 animate-fade-in bg-black/60" onClick={onClose} />
      <div className={`animate-scale-in relative max-h-[90vh] w-full overflow-y-auto rounded-xl ${wide ? 'max-w-2xl' : 'max-w-md'} border border-navy-600 bg-navy-800 shadow-2xl`}>
        <div className="flex items-center justify-between border-b border-navy-600/70 px-5 py-3">
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          <button type="button" aria-label="Close" onClick={onClose} className="text-slate-400 hover:text-white"><X size={16} /></button>
        </div>
        <div className="p-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-navy-600/70 px-5 py-3">{footer}</div>}
      </div>
    </div>
  )
}
