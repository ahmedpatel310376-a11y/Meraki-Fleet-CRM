import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import ConfigMissing from '../components/auth/ConfigMissing.jsx'
import { Input, Button } from '../components/ui/index.js'
import { useAuth } from '../context/AuthContext.jsx'
import { isSupabaseConfigured } from '../lib/supabase.js'
import { toUserMessage } from '../lib/errors.js'

export default function Login() {
  const { session, signIn } = useAuth(), nav = useNavigate(), loc = useLocation()
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  useEffect(() => { if (session) nav(loc.state?.from || '/', { replace: true }) }, [session]) // eslint-disable-line
  if (!isSupabaseConfigured) return <ConfigMissing />
  const submit = async (e) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Enter a valid email address.')
    if (!password) return setErr('Enter your password.')
    setErr(''); setBusy(true)
    const { error } = await signIn(email.trim(), password)
    setBusy(false)
    if (error) setErr(toUserMessage(error))
  }
  return (
    <AuthLayout title="Sign in" subtitle="Use your Meraki Fleet employee account.">
      <form onSubmit={submit} noValidate className="space-y-4">
        <Input label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
        <Link to="/forgot-password" className="block text-center text-xs text-accent hover:underline">Forgot password?</Link>
      </form>
    </AuthLayout>
  )
}
