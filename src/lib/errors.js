// Converts Supabase/network errors into messages safe to show users.
export function toUserMessage(err) {
  if (!err) return 'Something went wrong.'
  const m = String(err.message || err), c = String(err.code || '')
  if (err instanceof TypeError || /failed to fetch|networkerror|network request/i.test(m)) return 'Network error. Check your connection and try again.'
  if (c === '42501' || c === 'PGRST301' || /row-level security|permission denied/i.test(m)) return 'You do not have permission to do that.'
  if (/invalid login credentials/i.test(m)) return 'Incorrect email or password.'
  if (/email not confirmed/i.test(m)) return 'Please confirm your email before signing in.'
  if (/rate limit|too many/i.test(m)) return 'Too many attempts. Please wait a moment and retry.'
  if (/jwt expired|refresh token/i.test(m)) return 'Your session expired. Please sign in again.'
  return m
}
