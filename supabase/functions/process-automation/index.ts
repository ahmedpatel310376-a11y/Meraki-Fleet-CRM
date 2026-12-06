// Scheduled (hourly) runner. Reads rules + templates from the database, so changing a message in the CRM
// changes what is sent — no redeploy. Protected by x-cron-secret (deploy with --no-verify-jwt).
import { admin, json, cors, render, deliver, safeEqual, normalizePhone, isDry } from '../_shared/common.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const secret = Deno.env.get('CRON_SECRET'), given = req.headers.get('x-cron-secret') ?? ''
  if (!secret || !safeEqual(secret, given)) return json({ error: 'unauthorized' }, 401)

  const force = new URL(req.url).searchParams.get('force') === '1'
  const db = admin()
  const { data: setting } = await db.from('comm_settings').select('value').eq('key', 'global_enabled').maybeSingle()
  if (setting?.value !== true) return json({ skipped: 'global automation switch is off' })

  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hour12: false }).format(new Date()))
  const { data: rules, error } = await db.from('comm_rules').select('*, template:comm_templates(*)').eq('enabled', true)
  if (error) return json({ error: error.message }, 500)

  const summary: unknown[] = []
  for (const rule of rules ?? []) {
    if (!force && rule.send_hour !== hour) continue
    if (!rule.template?.is_active) { summary.push({ rule: rule.name, skipped: 'template inactive' }); continue }
    const { data: rows, error: e2 } = await db.rpc('comm_get_recipients', { p_trigger: rule.trigger_type, p_days: rule.days_offset })
    if (e2) { summary.push({ rule: rule.name, error: e2.message }); continue }

    let processed = 0, failed = 0, duplicates = 0
    for (const r of (rows ?? []).slice(0, 500)) {
      const vars = r.vars ?? {}
      const { text, missing } = render(rule.template.body, vars)
      const to = normalizePhone(r.phone)
      const { data: row, error: ie } = await db.from('comm_messages').insert({
        direction: 'outbound', channel: rule.channel, recipient_phone: to, customer_ref: r.customer_ref, template_id: rule.template.id, rule_id: rule.id, body: text,
        status: missing.length ? 'failed' : 'queued', error: missing.length ? `Missing variables: ${missing.join(', ')}` : null,
        dedupe_key: `${rule.id}:${r.dedupe_key}${isDry() ? ':dry' : ''}`,   // dry-run keys never block a later real send
      }).select('id').single()
      if (ie) { ie.code === '23505' ? duplicates++ : failed++; continue }
      if (missing.length) { failed++; continue }
      try {
        const res = await deliver(rule.channel, to, rule.template, vars, text)
        await db.from('comm_messages').update({ status: res.status, provider_message_id: res.providerId, sent_at: res.status === 'sent' ? new Date().toISOString() : null }).eq('id', row.id)
        if (rule.channel === 'call') await db.from('comm_calls').insert({ phone: to, customer_ref: r.customer_ref, template_id: rule.template.id, status: res.status === 'sent' ? 'initiated' : res.status, provider_call_id: res.providerId })
        processed++
      } catch (err) {
        await db.from('comm_messages').update({ status: 'failed', error: String((err as Error).message ?? err) }).eq('id', row.id)
        failed++
      }
    }
    await db.from('comm_rules').update({ last_run_at: new Date().toISOString() }).eq('id', rule.id)
    summary.push({ rule: rule.name, processed, failed, duplicates, dryRun: isDry() })
  }
  return json({ ran: summary })
})
