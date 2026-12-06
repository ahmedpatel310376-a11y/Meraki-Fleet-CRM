import { CITIES, CATEGORIES, TAGS, MAKES, FUELS, iso } from '../services/sampleData.js'
const cityOpts = Object.keys(CITIES)
export const CUSTOMER_FIELDS = [
  { name: 'name', label: 'Full name', required: true },
  { name: 'phone', label: 'Mobile number', type: 'tel', required: true, pattern: /^\d{10}$/, patternMsg: 'Enter a 10-digit number' },
  { name: 'email', label: 'Email', type: 'email', pattern: /^\S+@\S+\.\S+$/, patternMsg: 'Invalid email' },
  { name: 'city', label: 'City', type: 'select', options: cityOpts, required: true },
  { name: 'category', label: 'Category', type: 'select', options: CATEGORIES, required: true },
  { name: 'tag', label: 'Tag', type: 'select', options: TAGS },
]
export const buildCustomer = (v, newId) => ({ id: newId('C'), name: v.name, phone: v.phone, email: v.email || '', city: v.city, category: v.category, tags: v.tag ? [v.tag] : [], joined: iso(new Date()), notes: [], timeline: [{ id: 't1', text: 'Customer registered', date: iso(new Date()) }] })
export const vehicleFields = (customers) => [
  ...(customers ? [{ name: 'customerId', label: 'Owner', type: 'select', required: true, full: true, options: customers.map((c) => ({ value: c.id, label: `${c.name} (${c.id})` })) }] : []),
  { name: 'reg', label: 'Registration number', required: true, pattern: /^MH ?\d{2} ?[A-Za-z]{1,3} ?\d{4}$/i, patternMsg: 'e.g. MH 12 AB 4821' },
  { name: 'make', label: 'Manufacturer', type: 'select', options: Object.keys(MAKES), required: true },
  { name: 'model', label: 'Model', type: 'select', options: Object.values(MAKES).flat(), required: true },
  { name: 'fuel', label: 'Fuel type', type: 'select', options: FUELS, required: true },
  { name: 'year', label: 'Year', type: 'number' },
  { name: 'city', label: 'Location', type: 'select', options: cityOpts, required: true },
]
export const buildVehicle = (v, customerId, newId) => {
  const c = v.reg.toUpperCase().replace(/\s+/g, '')
  const reg = `${c.slice(0, 2)} ${c.slice(2, 4)} ${c.slice(4, -4)} ${c.slice(-4)}`
  return { id: newId('V'), reg, make: v.make, model: v.model, fuel: v.fuel, year: Number(v.year) || null, city: v.city, rto: reg.slice(0, 5), customerId, odometer: 0 }
}
export const count = (arr, fn) => Object.entries(arr.reduce((a, x) => { const k = fn(x); a[k] = (a[k] || 0) + 1; return a }, {})).map(([label, value]) => ({ label, value }))
export const PALETTE = ['#2f7bff', '#22c55e', '#f59e0b', '#ef4444', '#a78bfa', '#14b8a6', '#64748b']
