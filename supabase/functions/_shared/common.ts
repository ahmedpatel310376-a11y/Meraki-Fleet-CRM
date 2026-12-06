// Shared helpers for the communication Edge Functions. All provider secrets are read from
// Supabase secrets (Deno.env) and never leave the server.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

export type Channel = 'whatsapp' | 'sms' | 'call'
export interface Template { id: string; body: string; language: string; provider_template_name: string | null; variables: string[] | null }

export const cors = {
  'Access-Control-Allow-Origin': Deno.env.get('ALLOWED_ORIGIN') ?? '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
export const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
export const admin = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })

// Real sending is OFF unless COMM_DRY_RUN is explicitly set to "false".
export const isDry = () => Deno.env.get('COMM_DRY_RUN') !== 'false'

// Confirms the caller is a signed-in staff member (role checked in the database, not in the client).
export async function requireStaff(req: Request): Promise<boolean> {
  const auth = req.headers.get('Authorization')
  if (!auth) return false
  const c = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } })
  const { data, error } = await c.rpc('comm_is_staff')
  return !error && data === true
}

export function render(body: string, vars: Record<string, unknown>) {
  const missing: string[] = []
  const text = body.replace(/\{\{\s*(\w+)\s*\}\}/g, (_m, k) => {
    if (vars[k] == null || vars[k] === '') { missing.push(k); return '' }
    return String(vars[k])
  })
  return { text, missing }
}

export function normalizePhone(p: string): string {
  let d = String(p ?? '').replace(/\D/g, '')
  if (d.length === 10) d = '91' + d   // assume India for bare 10-digit numbers
  return d
}

export async function hmac(algo: 'SHA-256' | 'SHA-1', key: string, data: string) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: algo }, false, ['sign'])
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(data)))
}
export const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('')
export const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b))
export function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let r = 0
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return r === 0
}
const esc = (s: string) => s.replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]!))

async function twilio(path: string, form: Record<string, string>) {
  const sid = Deno.env.get('TWILIO_ACCOUNT_SID'), tok = Deno.env.get('TWILIO_AUTH_TOKEN')
  if (!sid || !tok) throw new Error('Twilio is not configured')
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/${path}.json`, {
    method: 'POST', headers: { Authorization: 'Basic ' + btoa(`${sid}:${tok}`), 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(form),
  })
  const j = await r.json()
  if (!r.ok) throw new Error(j.message ?? `Twilio error ${r.status}`)
  return j
}

// Adapter: replace the body of a branch to switch provider (e.g. an Indian SMS/telephony vendor).
export async function deliver(channel: Channel, to: string, tpl: Template | null, vars: Record<string, unknown>, text: string) {
  if (isDry()) return { status: 'dry_run', providerId: null as string | null }

  if (channel === 'whatsapp') {
    const token = Deno.env.get('WHATSAPP_TOKEN'), pid = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID')
    if (!token || !pid) throw new Error('WhatsApp is not configured')
    // Business-initiated WhatsApp messages MUST use a Meta-approved template; free text only works inside the 24h reply window.
    const payload = tpl?.provider_template_name
      ? { messaging_product: 'whatsapp', to, type: 'template', template: { name: tpl.provider_template_name, language: { code: tpl.language }, components: [{ type: 'body', parameters: (tpl.variables ?? []).map((v) => ({ type: 'text', text: String(vars[v] ?? '') })) }] } }
      : { messaging_product: 'whatsapp', to, type: 'text', text: { body: text } }
    const r = await fetch(`https://graph.facebook.com/${Deno.env.get('WHATSAPP_API_VERSION') ?? 'v21.0'}/${pid}/messages`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    })
    const j = await r.json()
    if (!r.ok) throw new Error(j?.error?.message ?? `WhatsApp error ${r.status}`)
    return { status: 'sent', providerId: j.messages?.[0]?.id ?? null }
  }
  if (channel === 'sms') {
    const from = Deno.env.get('TWILIO_SMS_FROM')
    if (!from) throw new Error('SMS sender is not configured')
    const j = await twilio('Messages', { To: '+' + to, From: from, Body: text })
    return { status: 'sent', providerId: j.sid as string }
  }
  const from = Deno.env.get('TWILIO_CALL_FROM')
  if (!from) throw new Error('Calling number is not configured')
  const j = await twilio('Calls', {
    To: '+' + to, From: from, Twiml: `<Response><Say language="en-IN">${esc(text)}</Say></Response>`,
    StatusCallback: `${Deno.env.get('SUPABASE_URL')}/functions/v1/call-status-webhook`,
  })
  return { status: 'sent', providerId: j.sid as string }
}
