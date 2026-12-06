import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import ConfigMissing from '../components/auth/ConfigMissing.jsx'
import { Input, Button } from '../components/ui/index.js'
import { useAuth } from '../context/AuthContext.jsx'
import { isSupabaseConfigured } from '../lib/supabase.js'
import { toUserMessage } from '../lib/errors.js'

export default function ForgotPassword() {
  const { sendReset } = useAuth(), [email, setEmail] = useState(''), [err, setErr] = useState(''), [sent, setSent] = useState(false), [busy, setBusy] = useState(false)
  if (!isSupabaseConfigured) return <ConfigMissing />
  const submit = async (e) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Enter a valid email address.')
    setErr(''); setBusy(true)
    const { error } = await sendReset(email.trim())
    setBusy(false)
    if (error && /network|fetch|rate|too many/i.test(String(error.message))) return setErr(toUserMessage(error))
    setSent(true) // same message whether or not the account exists
  }
  return (
    <AuthLayout title="Reset password" subtitle="We will email you a reset link.">
      {sent ? <p className="text-sm text-slate-300">If an account exists for that email, a reset link has been sent.</p> : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
          <Button type="submit" className="w-full" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</Button>
        </form>)}
      <Link to="/login" className="mt-4 block text-center text-xs text-accent hover:underline">Back to sign in</Link>
    </AuthLayout>
  )
}
