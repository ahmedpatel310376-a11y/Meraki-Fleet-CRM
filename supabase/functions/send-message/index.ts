// Manual send from the CRM (inbox reply, one-off message, click-to-call). Requires a signed-in staff user.
import { admin, json, cors, render, deliver, requireStaff, normalizePhone, type Channel } from '../_shared/common.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (!(await requireStaff(req))) return json({ error: 'You do not have permission to send messages.' }, 403)

  const b = await req.json().catch(() => null)
  if (!b || !['whatsapp', 'sms', 'call'].includes(b.channel) || !b.to) return json({ error: 'channel and to are required' }, 400)
  const channel = b.channel as Channel, db = admin()

  let tpl = null
  if (b.template_id) {
    const { data } = await db.from('comm_templates').select('*').eq('id', b.template_id).maybeSingle()
    if (!data) return json({ error: 'Template not found' }, 404)
    tpl = data
  }
  const body = tpl?.body ?? b.text
  if (!body) return json({ error: 'Provide text or template_id' }, 400)
  const vars = b.vars ?? {}
  const { text, missing } = render(body, vars)
  if (missing.length) return json({ error: `Missing variables: ${missing.join(', ')}` }, 400)
  const to = normalizePhone(b.to)

  try {
    if (channel === 'call') {
      const res = await deliver(channel, to, tpl, vars, text)
      await db.from('comm_calls').insert({ phone: to, customer_ref: b.customer_ref ?? null, template_id: tpl?.id ?? null, status: res.status === 'sent' ? 'initiated' : res.status, provider_call_id: res.providerId })
      return json({ ok: true, status: res.status })
    }
    const { data: row, error } = await db.from('comm_messages').insert({ direction: 'outbound', channel, recipient_phone: to, customer_ref: b.customer_ref ?? null, template_id: tpl?.id ?? null, body: text, status: 'queued' }).select('id').single()
    if (error) return json({ error: error.message }, 500)
    try {
      const res = await deliver(channel, to, tpl, vars, text)
      await db.from('comm_messages').update({ status: res.status, provider_message_id: res.providerId, sent_at: res.status === 'sent' ? new Date().toISOString() : null }).eq('id', row.id)
      return json({ ok: true, status: res.status })
    } catch (e) {
      await db.from('comm_messages').update({ status: 'failed', error: String((e as Error).message) }).eq('id', row.id)
      return json({ error: (e as Error).message }, 502)
    }
  } catch (e) {
    return json({ error: (e as Error).message }, 502)
  }
})
