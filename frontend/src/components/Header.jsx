import './Header.css'

export default function Header({ tabs, activeTab, onTabChange }) {
  return (
    <header className="header">
      <div className="logo">
        <div className="logo-icon">⚙</div>
        <div>
          <div className="logo-text">PredictX</div>
          <div className="logo-sub">Predictive Maintenance System v2.4</div>
        </div>
      </div>

      <nav className="nav-tabs">
        {tabs.map(t => (
          <button
            key={t.id}
            className={`tab ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => onTabChange(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <div className="live-badge">
        <div className="live-dot" />
        LIVE · 47 units
      </div>
    </header>
  )
}
