import { useState, useEffect } from 'react'

const BASE_SENSORS = [
  { key: 't2',   name: 'T2 Fan Inlet',    unit: '°R',   nominal: 518.67, color: '#3b82f6' },
  { key: 't24',  name: 'T24 LPC Outlet',  unit: '°R',   nominal: 642.15, color: '#06b6d4' },
  { key: 't30',  name: 'T30 HPC Outlet',  unit: '°R',   nominal: 1589.7, color: '#f59e0b' },
  { key: 'p30',  name: 'P30 Pressure',    unit: 'psia', nominal: 553.2,  color: '#ef4444' },
  { key: 'nf',   name: 'Nf Fan Speed',    unit: 'rpm',  nominal: 2388.1, color: '#10b981' },
  { key: 'nc',   name: 'Nc Core Speed',   unit: 'rpm',  nominal: 9046.2, color: '#8b5cf6' },
]

function jitter(v, noise = 0.004) {
  return +(v * (1 + (Math.random() - 0.5) * noise)).toFixed(1)
}

export default function SensorGrid() {
  const [sensors, setSensors] = useState(BASE_SENSORS.map(s => ({ ...s, val: s.nominal })))

  useEffect(() => {
    const interval = setInterval(() => {
      setSensors(prev => prev.map(s => ({ ...s, val: jitter(s.val) })))
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="sensor-grid">
      {sensors.map(s => {
        const pct = Math.round(((s.val - s.nominal * 0.9) / (s.nominal * 0.2)) * 100)
        const clampedPct = Math.max(0, Math.min(100, pct))
        return (
          <div className="sensor-item" key={s.key}>
            <div className="sensor-name">{s.name}</div>
            <div className="sensor-val" style={{ color: s.color }}>{s.val.toFixed(1)}</div>
            <div className="sensor-unit">{s.unit}</div>
            <div className="sensor-mini-bar">
              <div className="sensor-mini-fill" style={{ width: `${clampedPct}%`, background: s.color }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
