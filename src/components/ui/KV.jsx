import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
export const KV = ({ k, v }) => <div><dt className="text-xs text-slate-500">{k}</dt><dd className="mt-0.5 text-sm text-slate-200">{v || '—'}</dd></div>
export const BackLink = ({ to, children }) => <Link to={to} className="mb-4 inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"><ArrowLeft size={14} />{children}</Link>
export const Avatar = ({ name, size = 'h-10 w-10' }) => <span className={`${size} flex shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-blue-300`}>{name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
