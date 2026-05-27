import { useState } from 'react'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  PointElement, LineElement, Filler,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler)

const FLEET = [
  { id: 'FD001-U87', type: 'Turbofan Engine',  cycles: 312, rul: 19,  health: 34, risk: 'critical' },
  { id: 'FD002-U43', type: 'Compressor',         cycles: 278, rul: 27,  health: 48, risk: 'critical' },
  { id: 'FD003-U12', type: 'Fan Bearing',         cycles: 256, rul: 38,  health: 55, risk: 'high'     },
  { id: 'FD001-U34', type: 'Turbofan Engine',    cycles: 198, rul: 67,  health: 63, risk: 'high'     },
  { id: 'FD004-U22', type: 'Turbine Stage',       cycles: 234, rul: 82,  health: 68, risk: 'medium'   },
  { id: 'FD002-U19', type: 'Compressor',          cycles: 187, rul: 95,  health: 74, risk: 'medium'   },
  { id: 'FD003-U55', type: 'Fan Bearing',         cycles: 143, rul: 118, health: 82, risk: 'medium'   },
  { id: 'FD001-U71', type: 'Turbofan Engine',    cycles: 112, rul: 134, health: 87, risk: 'low'      },
  { id: 'FD004-U08', type: 'Turbine Stage',       cycles: 89,  rul: 156, health: 91, risk: 'low'      },
  { id: 'FD002-U61', type: 'Compressor',          cycles: 67,  rul: 178, health: 94, risk: 'low'      },
  { id: 'FD003-U29', type: 'Fan Bearing',         cycles: 201, rul: 44,  health: 58, risk: 'high'     },
  { id: 'FD001-U53', type: 'Turbofan Engine',    cycles: 167, rul: 108, health: 79, risk: 'medium'   },
]

const ANOMALIES = [
  { icon: '⚠', bg: 'rgba(239,68,68,0.15)',  title: 'T30 temperature spike — FD001-U87',    detail: '+12.4% above 30-cycle baseline' },
  { icon: '↑', bg: 'rgba(245,158,11,0.15)', title: 'P30 pressure variance — FD002-U43',    detail: 'Rolling std: 3.12 (threshold: 2.5)' },
  { icon: '~', bg: 'rgba(6,182,212,0.15)',  title: 'Nf speed instability — FD003-U12',     detail: 'Frequency drift at 47Hz band' },
  { icon: '↓', bg: 'rgba(139,92,246,0.15)', title: 'Nc core speed drop — FD003-U29',       detail: '-3.8% vs nominal over last 10 cycles' },
]

function healthColor(h) {
  return h > 75 ? '#10b981' : h > 50 ? '#f59e0b' : '#ef4444'
}

function rulColor(r) {
  return r < 40 ? '#ef4444' : r < 80 ? '#f59e0b' : '#10b981'
}

function Sparkline({ health }) {
  const pts = []
  let v = health
  for (let i = 0; i < 10; i++) {
    v = Math.max(10, Math.min(100, v + (Math.random() * 10 - 5)))
    pts.push(`${i * 6 + 3},${24 - (v / 100) * 20}`)
  }
  return (
    <svg width="60" height="24" viewBox="0 0 60 24">
      <polyline points={pts.join(' ')} fill="none" stroke={healthColor(health)} strokeWidth="1.5" />
    </svg>
  )
}

const FLEET_HEALTH_DATA = {
  labels: Array.from({ length: 30 }, (_, i) => `d${i + 1}`),
  datasets: [{
    data: [91,90,91,89,88,90,89,88,87,88,87,86,87,86,85,86,85,86,87,86,85,86,87,88,87,86,87,88,87,87],
    borderColor: '#10b981',
    fill: true,
    backgroundColor: 'rgba(16,185,129,0.07)',
    tension: 0.4,
    pointRadius: 0,
    borderWidth: 2,
  }],
}

export default function Components() {
  const [selected, setSelected] = useState(null)

  return (
    <>
      <div className="card mb16">
        <div className="card-header">
          <span className="card-title">Component Fleet Monitor — All Units</span>
          <span className="card-badge">{FLEET.length} ACTIVE</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="comp-table">
            <thead>
              <tr>
                <th>Unit ID</th>
                <th>Type</th>
                <th>Cycles</th>
                <th>RUL (Pred)</th>
                <th>Health</th>
                <th>Risk Level</th>
                <th>Trend</th>
                <th>Last Read</th>
              </tr>
            </thead>
            <tbody>
              {FLEET.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => setSelected(selected === c.id ? null : c.id)}
                  style={selected === c.id ? { background: 'rgba(59,130,246,0.08)' } : {}}
                >
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent2)' }}>{c.id}</td>
                  <td>{c.type}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{c.cycles}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: rulColor(c.rul), fontWeight: 700 }}>{c.rul}</td>
                  <td>
                    <div className="health-bar-wrap">
                      <div className="health-bar">
                        <div className="health-fill" style={{ width: `${c.health}%`, background: healthColor(c.health) }} />
                      </div>
                      <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', width: 32, textAlign: 'right', color: healthColor(c.health) }}>
                        {c.health}%
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className={`risk-pill ${c.risk}`}>
                      <span className="risk-dot" />
                      {c.risk.toUpperCase()}
                    </span>
                  </td>
                  <td><Sparkline health={c.health} /></td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--muted)', fontSize: 11 }}>
                    {Math.floor(Math.random() * 30) + 1}m ago
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Multi-sensor Anomaly Feed</span>
            <span className="card-badge">LIVE</span>
          </div>
          {ANOMALIES.map((a, i) => (
            <div className="anomaly-item" key={i}>
              <div className="anomaly-icon" style={{ background: a.bg }}>{a.icon}</div>
              <div>
                <div className="anomaly-title">{a.title}</div>
                <div className="anomaly-detail">{a.detail}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Fleet Health Over Time (30d)</span>
          </div>
          <div className="chart-wrap" style={{ height: 200 }}>
            <Line
              data={FLEET_HEALTH_DATA}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { grid: { color: 'rgba(99,179,237,0.06)' }, ticks: { color: '#64748b', font: { size: 10 }, maxTicksLimit: 6 } },
                  y: { grid: { color: 'rgba(99,179,237,0.06)' }, ticks: { color: '#64748b', font: { size: 10 } }, min: 80, max: 95 },
                },
              }}
            />
          </div>
        </div>
      </div>
    </>
  )
}
