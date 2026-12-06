import { cn } from '../../utils/cn.js'
const V = {
  primary: 'bg-accent text-white hover:bg-accent-hover',
  secondary: 'bg-navy-700 text-slate-100 border border-navy-600 hover:bg-navy-600',
  ghost: 'text-slate-300 hover:bg-navy-700 hover:text-white',
  danger: 'bg-red-500/90 text-white hover:bg-red-500',
}
const S = { sm: 'h-8 px-3 text-xs', md: 'h-9 px-4 text-sm' }
export default function Button({ variant = 'primary', size = 'md', icon: Icon, className, children, ...p }) {
  return (
    <button type="button" {...p} className={cn('inline-flex items-center justify-center gap-2 rounded-lg font-medium transition duration-150 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50 disabled:pointer-events-none', V[variant], S[size], className)}>
      {Icon && <Icon size={16} />}{children}
    </button>
  )
}
