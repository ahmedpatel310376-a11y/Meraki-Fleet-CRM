import { formatNumber } from '../../utils/format.js'
// Reusable donut chart with legend. segments: [{label, value, color}]
export default function DonutChart({ segments, centerLabel, centerValue }) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1, r = 42, c = 2 * Math.PI * r
  let acc = 0
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <svg viewBox="0 0 120 120" className="h-36 w-36 shrink-0 -rotate-90" role="img" aria-label="Donut chart">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#16253f" strokeWidth="14" />
        {segments.map((s, i) => { const len = (s.value / total) * c, off = -acc; acc += len; return (
          <circle key={s.label} cx="60" cy="60" r={r} fill="none" stroke={s.color} className="animate-fade-in" style={{ animationDelay: `${i * 120}ms` }} strokeWidth="14" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={off}><title>{`${s.label}: ${formatNumber(s.value)}`}</title></circle>) })}
        <g className="rotate-90 origin-center"><text x="60" y="58" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">{centerValue}</text><text x="60" y="72" textAnchor="middle" fontSize="8" fill="#64748b">{centerLabel}</text></g>
      </svg>
      <ul className="w-full space-y-2 text-sm">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-slate-300"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />{s.label}</span>
            <span className="font-medium text-white">{formatNumber(s.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
