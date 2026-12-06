import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import ConfigMissing from '../components/auth/ConfigMissing.jsx'
import { Input, Button, Loader } from '../components/ui/index.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { isSupabaseConfigured } from '../lib/supabase.js'
import { toUserMessage } from '../lib/errors.js'

export default function ResetPassword() {
  const { session, loading, updatePassword } = useAuth(), { notify } = useData(), nav = useNavigate()
  const [pw, setPw] = useState(''), [pw2, setPw2] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  if (!isSupabaseConfigured) return <ConfigMissing />
  if (loading) return <AuthLayout title="Reset password"><Loader /></AuthLayout>
  if (!session) return <AuthLayout title="Link invalid or expired" subtitle="Request a new reset link to continue."><Link to="/forgot-password" className="text-sm text-accent hover:underline">Request new link</Link></AuthLayout>
  const submit = async (e) => {
    e.preventDefault()
    if (pw.length < 8) return setErr('Password must be at least 8 characters.')
    if (pw !== pw2) return setErr('Passwords do not match.')
    setErr(''); setBusy(true)
    const { error } = await updatePassword(pw)
    setBusy(false)
    if (error) return setErr(toUserMessage(error))
    notify('Password updated'); nav('/', { replace: true })
  }
  return (
    <AuthLayout title="Set a new password">
      <form onSubmit={submit} noValidate className="space-y-4">
        <Input label="New password" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
        <Input label="Confirm password" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
        {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? 'Saving…' : 'Update password'}</Button>
      </form>
    </AuthLayout>
  )
}
