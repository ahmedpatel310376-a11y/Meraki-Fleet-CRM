import { formatNumber } from '../../utils/format.js'
// Reusable SVG area/line chart. data: [{label, value}]
export default function LineChart({ data, color = '#2f7bff', height = 220 }) {
  const W = 600, H = height, L = 44, R = 12, T = 12, B = 26
  const max = Math.max(...data.map((d) => d.value), 1) * 1.15
  const x = (i) => L + (data.length === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (data.length - 1))
  const y = (v) => T + (1 - v / max) * (H - T - B)
  const pts = data.map((d, i) => `${x(i)},${y(d.value)}`)
  const area = `M${x(0)},${H - B} L${pts.join(' L')} L${x(data.length - 1)},${H - B} Z`
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Line chart">
      <defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".25" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      {[0, 1, 2, 3].map((t) => { const v = (max * t) / 3, yy = y(v); return (
        <g key={t}><line x1={L} x2={W - R} y1={yy} y2={yy} stroke="#22345a" strokeDasharray="3 4" /><text x={L - 8} y={yy + 4} textAnchor="end" fontSize="10" fill="#64748b">{formatNumber(Math.round(v))}</text></g>) })}
      <path d={area} fill="url(#lg)" className="animate-fade-in" style={{ animationDelay: '.5s' }} />
      <polyline points={pts.join(' ')} pathLength="1" className="animate-draw" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      {data.map((d, i) => (
        <g key={d.label}><circle cx={x(i)} cy={y(d.value)} r="3.5" fill="#101c33" stroke={color} strokeWidth="2"><title>{`${d.label}: ${formatNumber(d.value)}`}</title></circle>
          <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="#64748b">{d.label}</text></g>
      ))}
    </svg>
  )
}
