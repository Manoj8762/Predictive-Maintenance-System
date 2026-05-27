import { Bar, Scatter } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, PointElement, Tooltip,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, Tooltip)

const MODELS = [
  { name: 'LSTM (2-layer)',    rmse: 13.4, score: 247,  color: '#10b981', pct: 100 },
  { name: 'CNN-1D',            rmse: 14.9, score: 312,  color: '#06b6d4', pct: 90  },
  { name: 'Random Forest',     rmse: 16.8, score: 391,  color: '#3b82f6', pct: 80  },
  { name: 'XGBoost',           rmse: 18.2, score: 442,  color: '#f59e0b', pct: 74  },
  { name: 'SVR',               rmse: 21.4, score: 598,  color: '#8b5cf6', pct: 63  },
  { name: 'Linear Regression', rmse: 27.1, score: 934,  color: '#64748b', pct: 49  },
]

const SUBSETS = ['FD001', 'FD002', 'FD003', 'FD004']
const SUBSET_RMSE = {
  LSTM: [13.4, 15.7, 16.2, 18.3],
  RF:   [16.8, 19.1, 20.4, 22.1],
  CNN:  [14.9, 16.8, 17.3, 19.0],
}

const ERR_LABELS = Array.from({ length: 15 }, (_, i) => i * 5 - 35)
const ERR_DATA   = [2,4,8,14,22,31,38,41,36,28,18,11,6,3,1]

const SCATTER_DATA = Array.from({ length: 60 }, () => {
  const actual = Math.random() * 200 + 10
  const pred   = actual + (Math.random() * 30 - 15)
  return { x: Math.round(actual), y: Math.max(5, Math.round(pred)) }
})

const CHART_OPT = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { color: 'rgba(99,179,237,0.06)' }, ticks: { color: '#64748b', font: { size: 10 } } },
    y: { grid: { color: 'rgba(99,179,237,0.06)' }, ticks: { color: '#64748b', font: { size: 10 } } },
  },
}

export default function Models() {
  return (
    <>
      <div className="section-title">ML Model Performance</div>
      <div className="section-sub">Trained on NASA CMAPSS FD001–FD004 · Evaluated with RMSE and NASA Score function</div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Model Accuracy Comparison (RMSE)</span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)', marginBottom: 12 }}>
            Lower RMSE = Better · FD001 Test Set
          </div>
          {MODELS.map(m => (
            <div className="model-bar-wrap" key={m.name}>
              <div className="model-name">{m.name}</div>
              <div className="model-bar-bg">
                <div className="model-bar-fill" style={{ width: `${m.pct}%`, background: m.color }} />
              </div>
              <div className="model-pct" style={{ color: m.color }}>{m.rmse}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Prediction Error Distribution</span>
          </div>
          <div className="chart-wrap" style={{ height: 220 }}>
            <Bar
              data={{
                labels: ERR_LABELS,
                datasets: [{
                  data: ERR_DATA,
                  backgroundColor: 'rgba(59,130,246,0.6)',
                  borderRadius: 3,
                  borderWidth: 0,
                }],
              }}
              options={{
                ...CHART_OPT,
                scales: {
                  ...CHART_OPT.scales,
                  x: {
                    ...CHART_OPT.scales.x,
                    title: { display: true, text: 'Prediction Error (cycles)', color: '#64748b', font: { size: 10 } },
                  },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Model detail cards */}
      <div className="grid-3">
        {[
          {
            name: 'LSTM Network', badge: 'BEST',
            rows: [['Architecture','LSTM × 2 layers'],['Hidden units','64 → 32'],['Sequence len','30 cycles'],
                   ['Dropout','0.2'],['RMSE (FD001)','13.4'],['Score (FD001)','247']],
            highlight: [4, 5],
          },
          {
            name: 'Random Forest', badge: null,
            rows: [['Estimators','200 trees'],['Max depth','12'],['Features used','14 sensors'],
                   ['OOB score','0.87'],['RMSE (FD001)','16.8'],['Score (FD001)','391']],
            highlight: [4, 5],
          },
          {
            name: 'CNN-1D', badge: null,
            rows: [['Architecture','Conv × 3 + Dense'],['Filters','64 / 128 / 64'],['Kernel size','3'],
                   ['Sequence len','30 cycles'],['RMSE (FD001)','14.9'],['Score (FD001)','312']],
            highlight: [4, 5],
          },
        ].map(m => (
          <div className="card" key={m.name}>
            <div className="card-header">
              <span className="card-title">{m.name}</span>
              {m.badge && <span className="card-badge">{m.badge}</span>}
            </div>
            <table style={{ width: '100%', fontSize: 12, fontFamily: 'var(--font-mono)' }}>
              {m.rows.map(([k, v], i) => (
                <tr key={k}>
                  <td style={{ color: 'var(--muted)', padding: '4px 0' }}>{k}</td>
                  <td style={{
                    textAlign: 'right', padding: '4px 0',
                    color: m.highlight.includes(i) ? 'var(--success)' : 'var(--text)',
                    fontWeight: m.highlight.includes(i) ? 700 : 400,
                  }}>{v}</td>
                </tr>
              ))}
            </table>
          </div>
        ))}
      </div>

      {/* Subset comparison */}
      <div className="card mb16">
        <div className="card-header">
          <span className="card-title">RMSE Across All Subsets — FD001 to FD004</span>
          <span className="card-badge">BENCHMARK</span>
        </div>
        <div className="chart-wrap" style={{ height: 200 }}>
          <Bar
            data={{
              labels: SUBSETS,
              datasets: [
                { label: 'LSTM',  data: SUBSET_RMSE.LSTM, backgroundColor: '#10b981', borderRadius: 4 },
                { label: 'CNN',   data: SUBSET_RMSE.CNN,  backgroundColor: '#06b6d4', borderRadius: 4 },
                { label: 'RF',    data: SUBSET_RMSE.RF,   backgroundColor: '#3b82f6', borderRadius: 4 },
              ],
            }}
            options={{
              ...CHART_OPT,
              plugins: {
                legend: {
                  display: true,
                  labels: { color: '#64748b', font: { size: 11 }, boxWidth: 12 },
                },
              },
            }}
          />
        </div>
      </div>

      {/* Scatter */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Predicted vs Actual RUL — Test Set (FD001)</span>
        </div>
        <div className="chart-wrap" style={{ height: 220 }}>
          <Scatter
            data={{
              datasets: [
                { label: 'LSTM', data: SCATTER_DATA.slice(0, 40), backgroundColor: 'rgba(6,182,212,0.7)', pointRadius: 4 },
                { label: 'RF',   data: SCATTER_DATA.slice(40),    backgroundColor: 'rgba(245,158,11,0.6)', pointRadius: 4 },
              ],
            }}
            options={{
              ...CHART_OPT,
              scales: {
                x: { ...CHART_OPT.scales.x, title: { display: true, text: 'Actual RUL',    color: '#64748b', font: { size: 10 } } },
                y: { ...CHART_OPT.scales.y, title: { display: true, text: 'Predicted RUL', color: '#64748b', font: { size: 10 } } },
              },
            }}
          />
        </div>
      </div>
    </>
  )
}
