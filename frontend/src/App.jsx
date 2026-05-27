import { useState, useEffect } from 'react'
import Header    from './components/Header'
import Dashboard from './pages/Dashboard'
import Components from './pages/Components'
import Predict   from './pages/Predict'
import Models    from './pages/Models'
import Datasets  from './pages/Datasets'
import './App.css'

const TABS = [
  { id: 'dashboard',  label: 'Dashboard'   },
  { id: 'components', label: 'Components'  },
  { id: 'predict',    label: 'Predict'     },
  { id: 'models',     label: 'Models'      },
  { id: 'datasets',   label: 'Datasets'    },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')

  const page = {
    dashboard:  <Dashboard />,
    components: <Components />,
    predict:    <Predict />,
    models:     <Models />,
    datasets:   <Datasets />,
  }

  return (
    <div className="app">
      <div className="scan-line" />
      <Header tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="main">
        <div className="fade-up" key={activeTab}>
          {page[activeTab]}
        </div>
      </main>
      <footer className="footer">
        <span>PredictX v2.4 · NASA CMAPSS · LSTM + Random Forest Ensemble</span>
        <Clock />
        <span>Belagavi, IN · PHM Research Platform</span>
      </footer>
    </div>
  )
}

function Clock() {
  const [time, setTime] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return <span>{time.toLocaleTimeString('en-IN', { hour12: false })} IST</span>
}
