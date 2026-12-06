import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase.js'

const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [recovery, setRecovery] = useState(false)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session)).catch(() => {}).finally(() => setLoading(false))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s)
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
      if (event === 'SIGNED_OUT') setRecovery(false)
    })
    return () => subscription.unsubscribe()
  }, [])

  const signIn = useCallback(async (email, password) => { try { const { error } = await supabase.auth.signInWithPassword({ email, password }); return { error } } catch (error) { return { error } } }, [])
  const signOut = useCallback(async () => { try { const { error } = await supabase.auth.signOut(); return { error } } catch (error) { return { error } } }, [])
  const sendReset = useCallback(async (email) => { try { const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` }); return { error } } catch (error) { return { error } } }, [])
  const updatePassword = useCallback(async (password) => { try { const { error } = await supabase.auth.updateUser({ password }); if (!error) setRecovery(false); return { error } } catch (error) { return { error } } }, [])

  const value = useMemo(() => ({ session, user: session?.user ?? null, loading, recovery, signIn, signOut, sendReset, updatePassword }), [session, loading, recovery, signIn, signOut, sendReset, updatePassword])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
