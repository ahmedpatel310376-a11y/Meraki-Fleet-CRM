import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar.jsx'
import Header from '../components/layout/Header.jsx'

export default function MainLayout() {
  const { pathname } = useLocation()
  return (
    <div className="min-h-full bg-navy-950">
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <main className="mx-auto max-w-[1600px] p-4 sm:p-6"><div key={pathname} className="animate-fade-up"><Outlet /></div></main>
      </div>
    </div>
  )
}
