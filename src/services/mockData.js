// ILLUSTRATIVE SAMPLE DATA ONLY. Replaced by Supabase queries in a later stage.
export const NOTIFICATIONS = [
  { id: 1, title: '38 policies expire in 7 days', time: '10 min ago', read: false },
  { id: 2, title: 'New enquiry from Pune website form', time: '42 min ago', read: false },
  { id: 3, title: 'Diwali campaign reached 10,000 sends', time: '2 hrs ago', read: false },
  { id: 4, title: 'Service slots full for Saturday (Thane)', time: 'Yesterday', read: true },
]
export const SEARCH_RECORDS = [
  { type: 'Customer', label: 'Rohan Deshmukh · Pune', to: '/customers' },
  { type: 'Customer', label: 'Priya Kulkarni · Mumbai', to: '/customers' },
  { type: 'Customer', label: 'Amit Patil · Nashik', to: '/customers' },
  { type: 'Vehicle', label: 'MH 12 AB 4821 · Hyundai Creta', to: '/vehicles' },
  { type: 'Vehicle', label: 'MH 02 CD 1190 · Maruti Baleno', to: '/vehicles' },
  { type: 'Vehicle', label: 'MH 31 EF 7765 · Tata Nexon', to: '/vehicles' },
]
export const REMINDERS = [
  { id: 1, vehicle: 'MH 12 AB 4821 · Creta', service: '20,000 km service', due: 'Tomorrow', status: 'Due soon', region: 'pune' },
  { id: 2, vehicle: 'MH 02 CD 1190 · Baleno', service: 'Annual service', due: '2 days ago', status: 'Overdue', region: 'mumbai' },
  { id: 3, vehicle: 'MH 04 GH 3302 · Swift', service: 'Brake inspection', due: '08 Dec', status: 'Scheduled', region: 'thane' },
  { id: 4, vehicle: 'MH 31 EF 7765 · Nexon', service: '10,000 km service', due: '09 Dec', status: 'Scheduled', region: 'nagpur' },
  { id: 5, vehicle: 'MH 15 JK 9051 · Venue', service: 'AC service', due: 'Today', status: 'Due soon', region: 'nashik' },
  { id: 6, vehicle: 'MH 01 LM 6417 · City', service: 'Annual service', due: '1 day ago', status: 'Overdue', region: 'mumbai' },
]
export const ENQUIRIES = [
  { id: 1, name: 'Sneha Joshi', topic: 'Car insurance renewal quote', source: 'Website', time: '12 min ago', region: 'pune' },
  { id: 2, name: 'Vikram Shinde', topic: 'Full-service package pricing', source: 'WhatsApp', time: '35 min ago', region: 'mumbai' },
  { id: 3, name: 'Kavita More', topic: 'Pickup & drop for service', source: 'Call', time: '1 hr ago', region: 'thane' },
  { id: 4, name: 'Sagar Gaikwad', topic: 'Extended warranty options', source: 'Walk-in', time: '3 hrs ago', region: 'nagpur' },
  { id: 5, name: 'Neha Pawar', topic: 'Insurance claim assistance', source: 'Website', time: '5 hrs ago', region: 'nashik' },
  { id: 6, name: 'Rahul Mehta', topic: 'Fleet servicing (12 vehicles)', source: 'Referral', time: 'Yesterday', region: 'mumbai' },
]
export const ACTIVITIES = [
  { id: 1, text: 'Policy renewed for MH 12 AB 4821', by: 'Anita R.', time: '8 min ago', kind: 'insurance' },
  { id: 2, text: 'Service booking confirmed for 07 Dec', by: 'Suresh K.', time: '25 min ago', kind: 'service' },
  { id: 3, text: 'Lead moved to “Quoted”: Sneha Joshi', by: 'Pooja M.', time: '1 hr ago', kind: 'lead' },
  { id: 4, text: 'WhatsApp reminder batch sent (420 contacts)', by: 'System', time: '2 hrs ago', kind: 'message' },
  { id: 5, text: 'New customer added: Amit Patil', by: 'Rahul D.', time: '4 hrs ago', kind: 'customer' },
]
export const CAMPAIGNS = [
  { id: 1, name: 'Renewal Reminder – Dec', channel: 'WhatsApp', sent: 8400, conversions: 612, status: 'Active' },
  { id: 2, name: 'Winter Service Offer', channel: 'SMS', sent: 12500, conversions: 745, status: 'Active' },
  { id: 3, name: 'Lapsed Customer Win-back', channel: 'Email', sent: 5200, conversions: 138, status: 'Paused' },
  { id: 4, name: 'Diwali Service Camp', channel: 'WhatsApp', sent: 10000, conversions: 904, status: 'Completed' },
]
