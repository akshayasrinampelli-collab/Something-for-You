import { useMemo } from 'react'
const ICONS = ['💗','✨','🌸','🦋','⭐','💖','🌷']
export default function FloatingElements({ count = 18 }) {
  const items = useMemo(() => Array.from({ length: count }, (_, i) => ({
    i, icon: ICONS[i % ICONS.length], left: Math.random() * 100, size: 14 + Math.random() * 20,
    dur: 12 + Math.random() * 14, delay: -Math.random() * 20 })), [count])
  return <div aria-hidden="true">{items.map(o => (
    <span key={o.i} className="floaty" style={{ left: o.left + '%', fontSize: o.size, animationDuration: o.dur + 's', animationDelay: o.delay + 's' }}>{o.icon}</span>))}</div>
}
