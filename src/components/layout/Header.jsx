import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Menu, Bell, ChevronDown, User, Settings, LogOut } from 'lucide-react'
import GlobalSearch from './GlobalSearch.jsx'
import { Dropdown, ConfirmDialog } from '../ui/index.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { useData } from '../../context/DataContext.jsx'
import { toUserMessage } from '../../lib/errors.js'
import { useApp } from '../../context/AppContext.jsx'
import { cn } from '../../utils/cn.js'

export default function Header() {
  const { setSidebarOpen, notifications, markRead, markAllRead } = useApp()
  const navigate = useNavigate()
  const { user, signOut } = useAuth(), { notify } = useData(), [confirmOut, setConfirmOut] = useState(false)
  const doSignOut = async () => { const { error } = await signOut(); if (error) notify(toUserMessage(error)); else navigate('/login', { replace: true }) }
  const unread = notifications.filter((n) => !n.read).length
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-navy-600/60 bg-navy-950/90 px-4 backdrop-blur sm:px-6">
      <button type="button" aria-label="Open menu" onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-slate-300 hover:bg-navy-700 lg:hidden"><Menu size={20} /></button>
      <GlobalSearch />
      <div className="ml-auto flex items-center gap-2">
        <Dropdown label="Notifications" panelClass="w-80"
          trigger={<span className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-navy-700"><Bell size={18} />{unread > 0 && <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">{unread}</span>}</span>}>
          <div className="flex items-center justify-between border-b border-navy-600/70 px-4 py-3"><span className="text-sm font-semibold text-white">Notifications</span>
            <button type="button" onClick={markAllRead} disabled={!unread} className="text-xs text-accent hover:underline disabled:text-slate-500 disabled:no-underline">Mark all read</button></div>
          <ul className="max-h-80 overflow-y-auto">
            {notifications.map((n) => (
              <li key={n.id}><button type="button" onClick={() => markRead(n.id)} className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-navy-700/60">
                <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-accent')} />
                <span><span className={cn('block text-sm', n.read ? 'text-slate-400' : 'text-slate-100')}>{n.title}</span><span className="text-xs text-slate-500">{n.time}</span></span></button></li>
            ))}
          </ul>
        </Dropdown>
        <Dropdown label="Account menu" panelClass="w-56"
          trigger={<span className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 hover:bg-navy-700">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-xs font-semibold text-white">AD</span>
            <span className="hidden text-left leading-tight sm:block"><span className="block text-sm font-medium text-white">Admin User</span><span className="block text-[11px] text-slate-500">Administrator</span></span>
            <ChevronDown size={14} className="text-slate-500" /></span>}>
          {(close) => (
            <div className="py-1">
              <div className="border-b border-navy-600/70 px-4 py-2.5"><div className="text-sm font-medium text-white">Admin User</div><div className="text-xs text-slate-500">{user?.email}</div></div>
              {[['My profile', User], ['Account settings', Settings]].map(([l, I]) => (
                <button key={l} type="button" onClick={() => { navigate('/settings'); close() }} className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-slate-200 hover:bg-navy-700"><I size={15} />{l}</button>))}
              <button type="button" onClick={() => { setConfirmOut(true); close() }} className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-slate-200 hover:bg-navy-700"><LogOut size={15} />Sign out</button>
            </div>
          )}
        </Dropdown>
      </div>
      <ConfirmDialog open={confirmOut} onClose={() => setConfirmOut(false)} onConfirm={doSignOut} title="Sign out" message="You will need to sign in again to continue." confirmLabel="Sign out" />
    </header>
  )
}
