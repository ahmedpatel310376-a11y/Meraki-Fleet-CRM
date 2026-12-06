// Receives call status callbacks (Twilio format) and updates comm_calls.
// Deploy with --no-verify-jwt; security comes from the Twilio signature check.
import { admin, hmac, b64, safeEqual } from '../_shared/common.ts'

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 })
  const token = Deno.env.get('TWILIO_AUTH_TOKEN')
  if (!token) return new Response('not configured', { status: 500 })

  const params = new URLSearchParams(await req.text())
  const url = `${Deno.env.get('SUPABASE_URL')}/functions/v1/call-status-webhook`
  const data = url + [...params.keys()].sort().map((k) => k + params.get(k)).join('')
  if (!safeEqual(req.headers.get('x-twilio-signature') ?? '', b64(await hmac('SHA-1', token, data)))) return new Response('bad signature', { status: 401 })

  const sid = params.get('CallSid')
  if (sid) await admin().from('comm_calls').update({ status: params.get('CallStatus') ?? 'unknown', duration_seconds: Number(params.get('CallDuration') ?? 0) || null }).eq('provider_call_id', sid)
  return new Response('ok', { status: 200 })
})
