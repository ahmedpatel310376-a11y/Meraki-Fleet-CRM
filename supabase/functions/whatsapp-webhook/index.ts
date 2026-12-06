// Receives WhatsApp Cloud API webhooks: verification handshake, inbound messages and delivery status.
// Deploy with --no-verify-jwt (Meta cannot send a Supabase JWT); security comes from the signature check.
import { admin, hmac, hex, safeEqual } from '../_shared/common.ts'

Deno.serve(async (req) => {
  const url = new URL(req.url)
  if (req.method === 'GET') {
    const token = Deno.env.get('WHATSAPP_VERIFY_TOKEN') ?? ''
    const ok = !!token && url.searchParams.get('hub.mode') === 'subscribe' && safeEqual(url.searchParams.get('hub.verify_token') ?? '', token)
    return ok ? new Response(url.searchParams.get('hub.challenge') ?? '', { status: 200 }) : new Response('forbidden', { status: 403 })
  }
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 })

  const secret = Deno.env.get('WHATSAPP_APP_SECRET')
  if (!secret) return new Response('not configured', { status: 500 })
  const raw = await req.text()
  const sig = (req.headers.get('x-hub-signature-256') ?? '').replace('sha256=', '')
  if (!safeEqual(sig, hex(await hmac('SHA-256', secret, raw)))) return new Response('bad signature', { status: 401 })

  const payload = JSON.parse(raw), db = admin()
  const map: Record<string, string> = { sent: 'sent', delivered: 'delivered', read: 'read', failed: 'failed' }
  for (const entry of payload.entry ?? []) for (const ch of entry.changes ?? []) {
    const v = ch.value ?? {}
    for (const m of v.messages ?? []) {
      await db.from('comm_messages').upsert({ direction: 'inbound', channel: 'whatsapp', recipient_phone: m.from, body: m.text?.body ?? `[${m.type}]`, status: 'received', provider_message_id: m.id, dedupe_key: `wa-in:${m.id}` }, { onConflict: 'dedupe_key', ignoreDuplicates: true })
    }
    for (const s of v.statuses ?? []) {
      if (map[s.status]) await db.from('comm_messages').update({ status: map[s.status], error: s.status === 'failed' ? JSON.stringify(s.errors ?? null) : null }).eq('provider_message_id', s.id)
    }
  }
  return new Response('ok', { status: 200 })
})
