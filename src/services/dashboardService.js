// Temporary sample-data service. Swap the body of getDashboard() for Supabase calls later;
// the returned shape is what the UI depends on.
import { REMINDERS, ENQUIRIES, ACTIVITIES, CAMPAIGNS } from './mockData.js'

const SHARE = { all: 1, mumbai: 0.36, pune: 0.26, thane: 0.14, nagpur: 0.13, nashik: 0.11 }
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const RANGES = {
  '7d': { label: 'Last 7 days', f: 0.25, base: 60, x: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
  '30d': { label: 'Last 30 days', f: 1, base: 420, x: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'] },
  '90d': { label: 'Last 90 days', f: 3, base: 1300, x: ['Oct', 'Nov', 'Dec'] },
  '12m': { label: 'Last 12 months', f: 12, base: 480, x: MONTHS },
}
export const rangeOptions = Object.entries(RANGES).map(([value, r]) => ({ value, label: r.label }))
export const regionOptions = [
  { value: 'all', label: 'All Maharashtra' }, { value: 'mumbai', label: 'Mumbai' }, { value: 'pune', label: 'Pune' },
  { value: 'thane', label: 'Thane' }, { value: 'nagpur', label: 'Nagpur' }, { value: 'nashik', label: 'Nashik' },
]

export async function getDashboard({ range = '30d', region = 'all' } = {}) {
  await new Promise((r) => setTimeout(r, 450))
  const s = SHARE[region], { f, base, x } = RANGES[range]
  const n = (v) => Math.round(v * s)
  const growth = x.map((label, i) => ({ label, value: n(base * (0.8 + 0.06 * i + 0.05 * Math.sin(i * 1.7))) }))
  const win = n(316 * f)
  return {
    stats: {
      customers: { value: n(98412), trend: 3.8 }, vehicles: { value: n(125894), trend: 2.9 },
      renewals: { value: n(2184 * f), trend: -4.1 }, leads: { value: n(1326 * f), trend: 6.4 },
      bookings: { value: n(842 * f), trend: 5.2 }, conversions: { value: win, trend: 8.7 },
      revenue: { value: n(6840000 * f), trend: 7.3 },
    },
    growth,
    renewals: [
      { label: 'Due in 7 days', value: n(380 * f), color: '#ef4444' }, { label: 'Due in 8–30 days', value: n(910 * f), color: '#f59e0b' },
      { label: 'Due in 31–60 days', value: n(894 * f), color: '#2f7bff' }, { label: 'Renewed', value: n(1650 * f), color: '#22c55e' },
    ],
    funnel: [
      { label: 'Enquiries', value: n(1326 * f) }, { label: 'Contacted', value: n(1010 * f) },
      { label: 'Quoted', value: n(640 * f) }, { label: 'Won', value: win },
    ],
    reminders: REMINDERS.filter((r) => region === 'all' || r.region === region),
    enquiries: ENQUIRIES.filter((r) => region === 'all' || r.region === region),
    activities: ACTIVITIES,
    campaigns: CAMPAIGNS.map((c) => ({ ...c, sent: n(c.sent), conversions: n(c.conversions) })),
  }
}
