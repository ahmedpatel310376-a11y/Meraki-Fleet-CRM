import { NavLink } from 'react-router-dom'
import { X } from 'lucide-react'
import { NAV_ITEMS } from '../../utils/navigation.js'
import { useApp } from '../../context/AppContext.jsx'
import { cn } from '../../utils/cn.js'
import logo from '../../assets/logo.svg'

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useApp()
  const close = () => setSidebarOpen(false)
  return (
    <>
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={close} />}
      <aside className={cn('fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-navy-600/60 bg-navy-900 transition-transform duration-200 lg:translate-x-0', sidebarOpen ? 'translate-x-0' : '-translate-x-full')}>
        <div className="flex h-16 items-center justify-between px-5">
          <div className="flex items-center gap-2.5">
            <img src={logo} alt="" className="h-8 w-8" />
            <div className="leading-tight"><div className="text-sm font-bold tracking-wide text-white">MERAKI FLEET</div><div className="text-[10px] font-medium tracking-[0.2em] text-accent">360 CRM</div></div>
          </div>
          <button type="button" aria-label="Close menu" onClick={close} className="text-slate-400 hover:text-white lg:hidden"><X size={18} /></button>
        </div>
        <nav className="stagger flex-1 space-y-0.5 overflow-y-auto px-3 py-3" aria-label="Main navigation">
          {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
            <NavLink key={path} to={path} end={path === '/'} onClick={close}
              className={({ isActive }) => cn('flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors', isActive ? 'bg-accent-soft text-white ring-1 ring-inset ring-accent/30' : 'text-slate-400 hover:bg-navy-700/60 hover:text-white')}>
              {({ isActive }) => (<><Icon size={18} className={isActive ? 'text-accent' : ''} />{label}</>)}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-navy-600/60 px-5 py-3 text-[11px] text-slate-500">Meraki Fleet · Maharashtra, India</div>
      </aside>
    </>
  )
}
