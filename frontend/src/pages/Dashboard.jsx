import { useState, useEffect } from 'react'
import { Line, Doughnut, Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js'
import SensorGrid from '../components/SensorGrid'
import RulGauge   from '../components/RulGauge'

ChartJS.register(
  CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement,
  Title, Tooltip, Legend, Filler
)

const CHART_DEFAULTS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { color: 'rgba(99,179,237,0.06)' }, ticks: { color: '#64748b', font: { size: 10 } } },
    y: { grid: { color: 'rgba(99,179,237,0.06)' }, ticks: { color: '#64748b', font: { size: 10 } } },
  },
}

// Build degradation data (S11 trend, 312 cycles, sampled every 20)
const DEG_LABELS = Array.from({ length: 16 }, (_, i) => i * 20)
const DEG_DATA   = DEG_LABELS.map((c) => +(47 + c * 0.03 + Math.sin(c * 0.2) * 0.8).toFixed(2))

const RISK_DATA = {
  labels: ['Critical', 'High', 'Medium', 'Low'],
  datasets: [{
    data: [3, 7, 12, 25],
    backgroundColor: ['#ef4444', '#f59e0b', '#06b6d4', '#10b981'],
    borderWidth: 0,
    hoverOffset: 4,
  }],
}

const RUL_HIST_DATA = {
  labels: ['0-30', '30-60', '60-90', '90-120', '120-150', '150+'],
  datasets: [{
    data: [3, 7, 11, 14, 8, 4],
    backgroundColor: ['#ef4444', '#f59e0b', '#f59e0b', '#06b6d4', '#10b981', '#10b981'],
    borderRadius: 4,
    borderWidth: 0,
  }],
}

const ALERTS = [
  { severity: 'critical', time: '14:32 TODAY',  msg: 'Engine #FD001-U87 — RUL below 30 cycles threshold' },
  { severity: 'high',     time: '11:18 TODAY',  msg: 'Compressor #FD002-U43 — S2 anomaly spike detected' },
  { severity: 'high',     time: '09:05 TODAY',  msg: 'Bearing #FD003-U12 — Vibration pattern deviation 8.4%' },
  { severity: 'medium',   time: 'YESTERDAY',    msg: 'Engine #FD004-U22 — Health degraded to 68%' },
  { severity: 'ok',       time: 'YESTERDAY',    msg: 'Scheduled maintenance completed — Unit #34 restored' },
]

const SCHEDULE = [
  { name: 'Engine FD001-U87',    due: 'Due in 3 days',  risk: 'critical' },
  { name: 'Compressor FD002-U43',due: 'Due in 7 days',  risk: 'high'     },
  { name: 'Bearing FD003-U12',   due: 'Due in 14 days', risk: 'high'     },
  { name: 'Turbine FD004-U22',   due: 'Due in 21 days', risk: 'medium'   },
]

export default function Dashboard() {
  const [rul, setRul] = useState(47)

  useEffect(() => {
    const t = setInterval(() => setRul(r => Math.max(10, r + Math.round(Math.random() * 4 - 2))), 3000)
    return () => clearInterval(t)
  }, [])

  const fleetHealthData = {
    labels: Array.from({ length: 30 }, (_, i) => `d${i + 1}`),
    datasets: [{
      label: 'Fleet Health',
      data: [91,90,91,89,88,90,89,88,87,88,87,86,87,86,85,86,85,86,87,86,85,86,87,88,87,86,87,88,87,87],
      borderColor: '#10b981',
      fill: true,
      backgroundColor: 'rgba(16,185,129,0.07)',
      tension: 0.4,
      pointRadius: 0,
      borderWidth: 2,
    }],
  }

  return (
    <>
      {/* Metrics */}
      <div className="metrics">
        <div className="metric-card blue">
          <div className="metric-label">Fleet Health Score</div>
          <div className="metric-value blue">87.3%</div>
          <div className="metric-delta up">▲ 2.1% vs yesterday</div>
        </div>
        <div className="metric-card red">
          <div className="metric-label">Critical Alerts</div>
          <div className="metric-value red">3</div>
          <div className="metric-delta dn">▼ Requires immediate action</div>
        </div>
        <div className="metric-card green">
          <div className="metric-label">Failures Prevented (30d)</div>
          <div className="metric-value green">18</div>
          <div className="metric-delta up">▲ Est. $142,000 saved</div>
        </div>
        <div className="metric-card cyan">
          <div className="metric-label">Avg RUL (Remaining Life)</div>
          <div className="metric-value cyan">63 cyc</div>
          <div className="metric-delta">NASA CMAPSS benchmark</div>
        </div>
      </div>

      {/* Sensors + RUL Gauge */}
      <div className="grid-6040">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Sensor Telemetry — Engine #FD001</span>
            <span className="card-badge">REAL-TIME</span>
          </div>
          <SensorGrid />
        </div>
        <div className="card">
          <div className="card-header">
            <span className="card-title">RUL Prediction — Current Unit</span>
            <span className="card-badge">LSTM MODEL</span>
          </div>
          <RulGauge rul={rul} />
        </div>
      </div>

      {/* Degradation + Alerts */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Degradation Trend — Sensor S11</span>
            <span className="card-badge">FD001 DATASET</span>
          </div>
          <div className="chart-wrap" style={{ height: 180 }}>
            <Line
              data={{
                labels: DEG_LABELS,
                datasets: [{
                  label: 'S11',
                  data: DEG_DATA,
                  borderColor: '#06b6d4',
                  fill: false,
                  tension: 0.3,
                  pointRadius: 0,
                  borderWidth: 2,
                }],
              }}
              options={CHART_DEFAULTS}
            />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Alert Timeline</span>
            <span className="card-badge">LIVE</span>
          </div>
          <div className="timeline">
            {ALERTS.map((a, i) => (
              <div className="timeline-item" key={i}>
                <div className={`timeline-dot ${a.severity}`} />
                <div className="timeline-time">{a.time}</div>
                <div className="timeline-msg">{a.msg}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Risk + RUL Hist + Schedule */}
      <div className="grid-3">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Risk Distribution</span>
            <span className="card-badge">47 UNITS</span>
          </div>
          <div className="chart-wrap" style={{ height: 160 }}>
            <Doughnut data={RISK_DATA} options={{ ...CHART_DEFAULTS, scales: undefined, cutout: '65%' }} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">RUL Distribution</span>
            <span className="card-badge">FLEET</span>
          </div>
          <div className="chart-wrap" style={{ height: 160 }}>
            <Bar data={RUL_HIST_DATA} options={CHART_DEFAULTS} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Upcoming Maintenance</span>
            <span className="card-badge">SCHEDULED</span>
          </div>
          {SCHEDULE.map((s, i) => (
            <div className="sched-item" key={i}>
              <div>
                <div className="sched-name">{s.name}</div>
                <div className="sched-due">{s.due}</div>
              </div>
              <span className={`risk-pill ${s.risk}`}>
                <span className="risk-dot" />
                {s.risk.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Fleet Health Trend */}
      <div className="card mb16">
        <div className="card-header">
          <span className="card-title">Fleet Health Score — 30 Day Trend</span>
          <span className="card-badge">ALL UNITS</span>
        </div>
        <div className="chart-wrap" style={{ height: 160 }}>
          <Line
            data={fleetHealthData}
            options={{
              ...CHART_DEFAULTS,
              scales: {
                ...CHART_DEFAULTS.scales,
                y: { ...CHART_DEFAULTS.scales.y, min: 80, max: 95 },
              },
            }}
          />
        </div>
      </div>
    </>
  )
}
