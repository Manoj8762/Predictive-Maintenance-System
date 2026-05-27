export default function RulGauge({ rul = 47, maxRul = 150 }) {
  const pct   = Math.max(0, Math.min(1, rul / maxRul))
  const color = rul < 30 ? '#ef4444' : rul < 60 ? '#f59e0b' : '#10b981'

  const cx = 70, cy = 70, r = 55
  const startA = (-220 * Math.PI) / 180
  const endA   = (40 * Math.PI) / 180
  const angle  = startA + (endA - startA) * pct

  const arc = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)]
  const [sx, sy] = arc(startA)
  const [ex, ey] = arc(endA)
  const [fx, fy] = arc(angle)
  const large = pct > 0.5 ? 1 : 0

  const trackD = `M${sx},${sy} A${r},${r} 0 1,1 ${ex},${ey}`
  const fillD  = `M${sx},${sy} A${r},${r} 0 ${large},1 ${fx},${fy}`

  const riskLabel =
    rul < 30 ? 'CRITICAL RISK' :
    rul < 60 ? 'MODERATE RISK' :
    rul < 100 ? 'LOW RISK' : 'HEALTHY'

  return (
    <div className="rul-gauge">
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <svg width="140" height="140">
          <path d={trackD} fill="none" stroke="#1e2d42" strokeWidth="10" strokeLinecap="round" />
          <path d={fillD}  fill="none" stroke={color}   strokeWidth="10" strokeLinecap="round" opacity="0.9" />
        </svg>
        <div className="rul-val">
          <div className="rul-num" style={{ color }}>{rul}</div>
          <div className="rul-unit">cycles left</div>
        </div>
      </div>
      <div style={{ textAlign: 'center', marginTop: 8 }}>
        <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
          Predicted Failure Window
        </div>
        <div style={{ fontSize: 13, fontWeight: 700, color, marginTop: 3 }}>
          {rul}–{rul + 15} cycles · {riskLabel}
        </div>
      </div>
    </div>
  )
}
