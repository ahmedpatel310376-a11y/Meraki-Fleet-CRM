// Single Supabase client for the whole app. Only the public anon/publishable key is ever used here.
// Privileged operations (provider secrets, service-role access) must live in Edge Functions.
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

function keyProblem(k) {
  if (!k) return 'VITE_SUPABASE_ANON_KEY is not set.'
  if (k.startsWith('sb_secret_')) return 'A secret key was supplied. Use the publishable/anon key only.'
  try { if (JSON.parse(atob(k.split('.')[1])).role === 'service_role') return 'A service-role key was supplied. Use the anon key only.' } catch { /* not a JWT: fine */ }
  return null
}

export const configError = !url ? 'VITE_SUPABASE_URL is not set.' : keyProblem(key)
export const isSupabaseConfigured = !configError
export const supabase = isSupabaseConfigured
  ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null
