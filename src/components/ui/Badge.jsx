import { cn } from '../../utils/cn.js'
const T = {
  success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  danger: 'bg-red-500/10 text-red-400 border-red-500/20',
  info: 'bg-accent-soft text-blue-300 border-accent/30',
  neutral: 'bg-navy-700 text-slate-300 border-navy-600',
}
export const STATUS_TONE = { Active: 'success', Completed: 'success', Paused: 'warning', Overdue: 'danger', 'Due soon': 'warning', Scheduled: 'info', Expired: 'danger', 'Pending verification': 'warning', Pending: 'warning', Cancelled: 'neutral', Open: 'info', Resolved: 'success', Draft: 'neutral', Running: 'success', High: 'danger', Medium: 'warning', Low: 'neutral', New: 'info', Contacted: 'info', Quoted: 'warning', Negotiation: 'warning', Won: 'success', Lost: 'danger', Sent: 'info', Accepted: 'success', Rejected: 'danger', Connected: 'success', 'No answer': 'danger' }
export default function Badge({ tone, children, className }) {
  return <span className={cn('inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium', T[tone || STATUS_TONE[children] || 'neutral'], className)}>{children}</span>
}
