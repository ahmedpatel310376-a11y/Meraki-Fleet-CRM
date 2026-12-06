import { useEffect, useState } from 'react'
// Animates the first number found in a display value (e.g. "98,412" or "₹68.4 L"), keeping its formatting.
export default function useCountUp(value, duration = 800) {
  const [out, setOut] = useState(value)
  useEffect(() => {
    if (typeof value !== 'string' && typeof value !== 'number') { setOut(value); return }
    const s = String(value), m = s.match(/[\d,]*\.?\d+/)
    if (!m || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setOut(value); return }
    const target = parseFloat(m[0].replace(/,/g, '')), dec = (m[0].split('.')[1] || '').length, comma = m[0].includes(',')
    let raf, t0
    const step = (t) => {
      t0 ??= t
      const p = Math.min(1, (t - t0) / duration), v = target * (1 - Math.pow(1 - p, 3))
      setOut(s.replace(m[0], comma ? v.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec)))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])
  return out
}
