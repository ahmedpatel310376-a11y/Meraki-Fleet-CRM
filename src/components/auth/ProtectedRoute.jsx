import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { isSupabaseConfigured } from '../../lib/supabase.js'
import { Loader } from '../ui/index.js'
import ConfigMissing from './ConfigMissing.jsx'

export default function ProtectedRoute() {
  const { session, loading, recovery } = useAuth(), loc = useLocation()
  if (!isSupabaseConfigured) return <ConfigMissing />
  if (loading) return <div className="flex min-h-full items-center justify-center bg-navy-950"><Loader label="Checking session…" /></div>
  if (recovery) return <Navigate to="/reset-password" replace />
  if (!session) return <Navigate to="/login" replace state={{ from: loc.pathname }} />
  return <Outlet />
}
