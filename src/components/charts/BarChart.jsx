import { formatNumber } from '../../utils/format.js'
// Reusable SVG bar chart. data: [{label, value}]
export default function BarChart({ data, color = '#2f7bff', height = 200 }) {
  const W = 400, H = height, T = 22, B = 26, gap = 18
  const max = Math.max(...data.map((d) => d.value), 1)
  const bw = (W - gap * (data.length + 1)) / data.length
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Bar chart">
      <line x1="0" x2={W} y1={H - B} y2={H - B} stroke="#22345a" />
      {data.map((d, i) => {
        const h = (d.value / max) * (H - T - B), bx = gap + i * (bw + gap)
        return (
          <g key={d.label}>
            <rect x={bx} y={H - B - h} width={bw} height={h} rx="4" className="animate-grow" style={{ transformBox: 'fill-box', transformOrigin: 'bottom', animationDelay: `${i * 80}ms` }} fill={d.color || color} opacity={0.45 + 0.55 * ((i + 1) / data.length)} />
            <text x={bx + bw / 2} y={H - B - h - 6} textAnchor="middle" fontSize="11" fontWeight="600" fill="#e2e8f0">{formatNumber(d.value)}</text>
            <text x={bx + bw / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="#64748b">{d.label}</text>
          </g>
        )
      })}
    </svg>
  )
}
