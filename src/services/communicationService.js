// All communication data access goes through here. Reads/writes use the signed-in user's session,
// so Row Level Security decides what is allowed. Sending happens ONLY in Edge Functions.
import { supabase } from '../lib/supabase.js'

const run = async (q) => { const { data, error } = await q; if (error) throw error; return data }

export const listTemplates = () => run(supabase.from('comm_templates').select('*').order('name'))
export const saveTemplate = ({ id, ...t }) => run(id ? supabase.from('comm_templates').update(t).eq('id', id).select().single() : supabase.from('comm_templates').insert(t).select().single())
export const deleteTemplate = (id) => run(supabase.from('comm_templates').delete().eq('id', id))

export const listRules = () => run(supabase.from('comm_rules').select('*').order('created_at', { ascending: false }))
export const saveRule = ({ id, ...r }) => run(id ? supabase.from('comm_rules').update(r).eq('id', id).select().single() : supabase.from('comm_rules').insert(r).select().single())
export const setRuleEnabled = (id, enabled) => run(supabase.from('comm_rules').update({ enabled }).eq('id', id))
export const deleteRule = (id) => run(supabase.from('comm_rules').delete().eq('id', id))

export const listMessages = () => run(supabase.from('comm_messages').select('*').order('created_at', { ascending: false }).limit(500))
export const listCalls = () => run(supabase.from('comm_calls').select('*').order('created_at', { ascending: false }).limit(500))

export const getSettings = async () => Object.fromEntries((await run(supabase.from('comm_settings').select('key,value'))).map((r) => [r.key, r.value]))
export const setSetting = (key, value) => run(supabase.from('comm_settings').upsert({ key, value, updated_at: new Date().toISOString() }))

// Manual send through the server-side function (never calls a provider from the browser).
export async function sendMessage(payload) {
  const { data, error } = await supabase.functions.invoke('send-message', { body: payload })
  if (error) { let m = error.message; try { m = (await error.context.json()).error || m } catch { /* keep default */ } throw new Error(m) }
  if (data?.error) throw new Error(data.error)
  return data
}

export const extractVariables = (body = '') => [...new Set([...body.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]))]
const SAMPLE = { name: 'Rohan', vehicle_reg: 'MH 12 AB 4821', expiry_date: '15 Dec 2026', service_type: 'Periodic service', due_date: '20 Dec 2026' }
export const renderPreview = (body = '') => body.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => SAMPLE[k] ?? `[${k}]`)
