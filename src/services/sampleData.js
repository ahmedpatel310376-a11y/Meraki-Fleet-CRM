// ILLUSTRATIVE SAMPLE DATA ONLY. Every collection here maps to a future Supabase table.
const T = new Date()
export const iso = (d) => d.toISOString().slice(0, 10)
export const addDays = (n) => { const d = new Date(T); d.setDate(d.getDate() + n); return iso(d) }
export const daysUntil = (s) => Math.round((new Date(s) - new Date(iso(T))) / 864e5)
let seed = 11
const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const pick = (a) => a[Math.floor(r() * a.length)]
const int = (a, b) => a + Math.floor(r() * (b - a + 1))
const LET = 'ABCDEFGHJKLMNPRSTUVWXYZ'

export const CITIES = { Mumbai: ['MH 01', 'MH 02', 'MH 03'], Pune: ['MH 12', 'MH 14'], Thane: ['MH 04'], Nagpur: ['MH 31'], Nashik: ['MH 15'] }
export const MAKES = { 'Maruti Suzuki': ['Swift', 'Baleno', 'Dzire', 'Brezza'], Hyundai: ['Creta', 'Venue', 'i20'], Tata: ['Nexon', 'Punch', 'Harrier'], Honda: ['City', 'Amaze'], Mahindra: ['XUV700', 'Scorpio-N', 'Thar'] }
export const FUELS = ['Petrol', 'Diesel', 'CNG', 'Electric']
export const INSURERS = ['ICICI Lombard', 'HDFC ERGO', 'Bajaj Allianz', 'New India Assurance', 'Tata AIG']
export const TAGS = ['VIP', 'Fleet', 'Corporate', 'Referral', 'Price-sensitive']
export const CATEGORIES = ['Individual', 'Corporate', 'Fleet Owner']
export const LEAD_CATEGORIES = ['Insurance', 'Servicing', 'Repairs', 'Vehicle buying', 'Vehicle selling', 'Fleet services']
export const STAGES = ['New', 'Contacted', 'Quoted', 'Negotiation', 'Won', 'Lost']
export const PRIORITIES = ['High', 'Medium', 'Low']
export const ROLES = ['Super Admin', 'Admin', 'Sales Executive', 'Marketing Executive', 'Service Executive']
export const SERVICE_TYPES = ['Periodic service', 'Brake inspection', 'AC service', 'Tyre rotation', 'General repair']
export const MODULES = ['Customers', 'Vehicles', 'Insurance', 'Servicing', 'Leads', 'Campaigns', 'Communications', 'Employees', 'Analytics', 'Settings']
const P = { F: 'Full', V: 'View', N: 'None' }
const perm = (s) => Object.fromEntries(MODULES.map((m, i) => [m, P[s[i]]]))
export const PERMISSIONS = { 'Super Admin': perm('FFFFFFFFFF'), Admin: perm('FFFFFFFFFV'), 'Sales Executive': perm('FVVNFNFNVN'), 'Marketing Executive': perm('VVNNVFFNVN'), 'Service Executive': perm('VFVFNNVNVN') }
export const TEMPLATES = {
  'Insurance renewal': 'Hi {name}, your vehicle insurance is due for renewal soon. Reply YES for the best renewal quote from Meraki Fleet.',
  'Service reminders': 'Hi {name}, your vehicle is due for service. Book a slot with Meraki Fleet and get free pickup & drop.',
  'Repair promotions': 'Hi {name}, enjoy 15% off on repairs this month at Meraki Fleet. Offer valid for a limited time.',
  'Vehicle buying and selling': 'Hi {name}, looking to buy or sell a vehicle? Meraki Fleet offers fair valuations and quick paperwork.',
  'Fleet services': 'Hi {name}, manage your whole fleet with Meraki Fleet: servicing, insurance and repairs in one place.',
}

const FIRST = ['Rohan', 'Priya', 'Amit', 'Sneha', 'Vikram', 'Kavita', 'Sagar', 'Neha', 'Rahul', 'Anjali', 'Nikhil', 'Pooja']
const LAST = ['Deshmukh', 'Kulkarni', 'Patil', 'Joshi', 'Shinde', 'More', 'Gaikwad', 'Pawar', 'Mehta', 'Jadhav', 'Bhosale', 'Kale']
const nm = (i) => `${FIRST[i % 12]} ${LAST[(i + Math.floor(i / 12)) % 12]}`

export const employees = [
  ['Aarav Sharma', 'Super Admin'], ['Meera Iyer', 'Admin'], ['Rahul Desai', 'Sales Executive'], ['Pooja Mhatre', 'Sales Executive'],
  ['Sanjay Bhat', 'Sales Executive'], ['Anita Rane', 'Marketing Executive'], ['Suresh Kamble', 'Service Executive'], ['Divya Nair', 'Service Executive'],
].map(([name, role], i) => ({ id: `E-0${i + 1}`, name, role, email: `${name.split(' ')[0].toLowerCase()}@merakifleet.in`, phone: `9${int(100000000, 999999999)}`, city: pick(Object.keys(CITIES)), active: i !== 7, joined: addDays(-int(100, 900)) }))
const ACT = ['Updated a lead status', 'Added a customer', 'Booked a service', 'Sent a campaign', 'Verified a policy', 'Logged a call']
export const employeeActivity = employees.flatMap((e) => Array.from({ length: 4 }, (_, k) => ({ id: `${e.id}-${k}`, employeeId: e.id, text: pick(ACT), date: addDays(-int(0, 14)) })))

const cust = Array.from({ length: 48 }, (_, i) => {
  const name = nm(i), city = pick(Object.keys(CITIES)), joined = addDays(-int(30, 900))
  return { id: `C-${1001 + i}`, name, phone: `9${int(100000000, 999999999)}`, email: `${name.toLowerCase().replace(' ', '.')}@example.in`, city, category: pick(CATEGORIES), tags: r() < 0.6 ? [pick(TAGS)] : [], joined,
    notes: r() < 0.3 ? [{ id: `N${i}`, text: 'Prefers WhatsApp for reminders.', by: 'Rahul Desai', date: addDays(-int(3, 60)) }] : [], timeline: [{ id: `T${i}`, text: 'Customer registered', date: joined }] }
})
const veh = []
cust.forEach((c) => { const n = 1 + (r() < 0.35) + (r() < 0.12); for (let k = 0; k < n; k++) {
  const make = pick(Object.keys(MAKES)), rto = pick(CITIES[c.city])
  veh.push({ id: `V-${2001 + veh.length}`, reg: `${rto} ${pick(LET)}${pick(LET)} ${int(1000, 9999)}`, make, model: pick(MAKES[make]), fuel: pick(FUELS), year: int(2015, 2025), city: c.city, rto, customerId: c.id, odometer: int(5, 95) * 1000 }) } })
const pol = [], svc = []
veh.forEach((v) => {
  if (r() < 0.9) { const expiry = addDays(int(-45, 75)); pol.push({ id: `P-${3001 + pol.length}`, vehicleId: v.id, customerId: v.customerId, insurer: pick(INSURERS), policyNo: r() < 0.1 ? '' : `POL${int(10000000, 99999999)}`, type: pick(['Comprehensive', 'Third-party']), premium: r() < 0.08 ? null : int(8, 32) * 1000, start: addDays(-365 + (daysUntil(expiry))), expiry, status: daysUntil(expiry) < 0 ? 'Expired' : r() < 0.12 ? 'Pending verification' : 'Active', documents: r() < 0.7 ? [{ name: 'policy-copy.pdf', size: '240 KB', date: addDays(-30) }] : [] }) }
  for (let k = 0; k < int(1, 3); k++) svc.push({ id: `S-${4001 + svc.length}`, vehicleId: v.id, customerId: v.customerId, type: pick(SERVICE_TYPES), date: addDays(-int(20, 400)), cost: int(15, 120) * 100, status: 'Completed' })
  if (r() < 0.4) svc.push({ id: `S-${4001 + svc.length}`, vehicleId: v.id, customerId: v.customerId, type: pick(SERVICE_TYPES), date: addDays(int(0, 30)), cost: null, status: pick(['Scheduled', 'Scheduled', 'Pending']) })
})
const ENQ = { Insurance: 'Wants a renewal quote for a comprehensive policy.', Servicing: 'Asking for full-service package pricing.', Repairs: 'Needs dent and paint estimate.', 'Vehicle buying': 'Looking for a used hatchback under ₹6 lakh.', 'Vehicle selling': 'Wants a valuation for a 2019 sedan.', 'Fleet services': 'Fleet of 12 vehicles needs annual maintenance.' }
const leads = Array.from({ length: 28 }, (_, i) => { const category = pick(LEAD_CATEGORIES); return { id: `L-${5001 + i}`, name: nm(i + 17), phone: `9${int(100000000, 999999999)}`, category, source: pick(['Website', 'WhatsApp', 'Call', 'Walk-in', 'Referral']), status: pick(STAGES), priority: pick(PRIORITIES), assignee: pick(['E-03', 'E-04', 'E-05']), followUp: addDays(int(-2, 10)), enquiry: ENQ[category], value: int(5, 150) * 1000, created: addDays(-int(0, 40)) } })
const quotes = leads.slice(0, 9).map((l, i) => ({ id: `Q-${6001 + i}`, leadId: l.id, amount: l.value, validTill: addDays(int(-3, 20)), status: pick(['Draft', 'Sent', 'Accepted', 'Rejected']), created: addDays(-int(1, 15)) }))
const MSG = ['Hi, I want to renew my car insurance.', 'Can I book a service for this Saturday?', 'What is the price for AC service?', 'Please share the quotation again.', 'Is pickup available from Pune?']
const convs = Array.from({ length: 8 }, (_, i) => ({ id: `CV-${i + 1}`, customerId: cust[i * 3].id, channel: i % 3 === 2 ? 'SMS' : 'WhatsApp', status: pick(['Open', 'Pending', 'Resolved']), last: `${9 + i}:${10 + i * 3}`,
  messages: [{ id: 1, from: 'customer', text: MSG[i % 5], time: `${9 + i}:${10 + i * 3}` }, { id: 2, from: 'agent', text: 'Thanks for reaching out. Let me check and get back to you shortly.', time: `${9 + i}:${13 + i * 3}` }] }))
const calls = Array.from({ length: 8 }, (_, i) => ({ id: `CL-${i + 1}`, customerId: cust[i * 4 + 1].id, direction: i % 2 ? 'Incoming' : 'Outgoing', duration: `${int(1, 9)}m ${int(10, 59)}s`, date: addDays(-int(0, 6)), outcome: pick(['Connected', 'Connected', 'No answer', 'Callback requested']) }))
const campaigns = [
  ['Renewal Reminder – Dec', 'Insurance renewal', 'WhatsApp', 'Running', 8400, 8120, 612, addDays(-6)], ['Winter Service Offer', 'Service reminders', 'SMS', 'Running', 12500, 12010, 745, addDays(-10)],
  ['Monsoon Repair Camp', 'Repair promotions', 'WhatsApp', 'Completed', 6100, 5900, 301, addDays(-70)], ['Used Car Exchange Drive', 'Vehicle buying and selling', 'Email', 'Scheduled', 4200, 0, 0, addDays(5)],
  ['Fleet Annual Contracts', 'Fleet services', 'Email', 'Draft', 900, 0, 0, addDays(12)], ['Diwali Service Camp', 'Service reminders', 'WhatsApp', 'Completed', 10000, 9740, 904, addDays(-45)],
].map(([name, type, channel, status, audience, delivered, conversions, schedule], i) => ({ id: `CM-${7001 + i}`, name, type, channel, status, audience, delivered, conversions, schedule }))
export const PLANS = [
  { id: 'PL-1', name: 'Basic', price: 4999, visits: 2, includes: 'Periodic service, basic inspection' },
  { id: 'PL-2', name: 'Standard', price: 8999, visits: 3, includes: 'Periodic service, AC check, brake inspection' },
  { id: 'PL-3', name: 'Premium', price: 14999, visits: 4, includes: 'All Standard + tyre rotation, pickup & drop' },
  { id: 'PL-4', name: 'Fleet', price: 39999, visits: 12, includes: 'Per-vehicle annual contract with priority slots' },
]
export const REVENUE = [5.2, 5.8, 6.1, 5.9, 6.6, 7.1, 6.8, 7.4, 7.9, 7.2, 8.1, 6.8].map((v, i) => ({ label: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i], value: Math.round(v * 100000) }))
export const SAMPLE = { customers: cust, vehicles: veh, policies: pol, services: svc, leads, quotes, conversations: convs, calls, campaigns, employees, enrolments: veh.slice(0, 6).map((v, i) => ({ id: `EN-${i + 1}`, vehicleId: v.id, customerId: v.customerId, plan: PLANS[i % 4].name, start: addDays(-int(10, 200)) })) }
