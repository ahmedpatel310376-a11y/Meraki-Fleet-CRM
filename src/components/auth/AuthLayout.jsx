import logo from '../../assets/logo.svg'
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-full items-center justify-center bg-navy-950 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2.5"><img src={logo} alt="" className="h-9 w-9" /><div className="leading-tight"><div className="text-base font-bold tracking-wide text-white">MERAKI FLEET</div><div className="text-[10px] font-medium tracking-[0.2em] text-accent">360 CRM</div></div></div>
        <div className="animate-fade-up rounded-xl border border-navy-600/70 bg-navy-800 p-6 shadow-card"><h1 className="text-lg font-semibold text-white">{title}</h1>{subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}<div className="mt-5">{children}</div></div>
      </div>
    </div>
  )
}
