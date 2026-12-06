import { configError } from '../../lib/supabase.js'
import AuthLayout from './AuthLayout.jsx'
export default function ConfigMissing() {
  return (
    <AuthLayout title="Supabase is not configured" subtitle={configError}>
      <ol className="list-decimal space-y-1.5 pl-5 text-sm text-slate-300">
        <li>Copy <code className="text-blue-300">.env.example</code> to <code className="text-blue-300">.env.local</code>.</li>
        <li>Set <code className="text-blue-300">VITE_SUPABASE_URL</code> and <code className="text-blue-300">VITE_SUPABASE_ANON_KEY</code> (anon/publishable key only).</li>
        <li>Restart the dev server. On Vercel, add the same variables in Project Settings → Environment Variables and redeploy.</li>
      </ol>
    </AuthLayout>
  )
}
