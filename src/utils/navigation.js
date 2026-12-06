import { LayoutDashboard, Users, Car, ShieldCheck, Wrench, Target, Megaphone, MessageSquare, Zap, UserCog, BarChart3, Settings, Upload } from 'lucide-react'

export const NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard, blurb: 'Business overview' },
  { label: 'Customers', path: '/customers', icon: Users, blurb: 'Customer profiles, history and segments.' },
  { label: 'Vehicles', path: '/vehicles', icon: Car, blurb: 'Vehicle registry and ownership records.' },
  { label: 'Insurance', path: '/insurance', icon: ShieldCheck, blurb: 'Policies, renewals and follow-ups.' },
  { label: 'Servicing', path: '/servicing', icon: Wrench, blurb: 'Bookings, job cards and reminders.' },
  { label: 'Leads', path: '/leads', icon: Target, blurb: 'Lead pipeline and conversion tracking.' },
  { label: 'Campaigns', path: '/campaigns', icon: Megaphone, blurb: 'Marketing campaigns and attribution.' },
  { label: 'Communications', path: '/communications', icon: MessageSquare, blurb: 'Calls, SMS, WhatsApp and email logs.' },
  { label: 'Automation', path: '/automation', icon: Zap, blurb: 'Message templates and automation rules.' },
  { label: 'Employees', path: '/employees', icon: UserCog, blurb: 'Team members, roles and performance.' },
  { label: 'Analytics & Reports', path: '/analytics', icon: BarChart3, blurb: 'Detailed reports and exports.' },
  { label: 'Settings', path: '/settings', icon: Settings, blurb: 'Account, workspace and preferences.' },
  { label: 'Data Import', path: '/import', icon: Upload, blurb: 'Import customer and fleet records from CSV.' },
]
