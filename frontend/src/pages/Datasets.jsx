const DATASETS = [
  {
    name: 'NASA CMAPSS — Turbofan Engine Degradation',
    source: 'NASA Prognostics Center of Excellence · data.nasa.gov',
    url: 'https://data.nasa.gov/dataset/C-MAPSS-Aircraft-Engine-Simulator-Data',
    used: true,
    desc: 'The gold standard for RUL prediction. Contains run-to-failure data for turbofan engines across 4 operational conditions (FD001–FD004) with 21 sensor channels. 100–260 training units per subset. Extensively used in academic benchmarks for LSTM, CNN, and transformer-based models. Data generated via NASA C-MAPSS simulation software.',
    tags: ['21 sensors', '4 subsets', '~20,000 cycles', 'RUL labels', 'Free Download', 'Run-to-failure'],
  },
  {
    name: 'PRONOSTIA / FEMTO Bearing Dataset',
    source: 'FEMTO-ST Institute · IEEE PHM 2012 Challenge',
    url: 'https://www.femto-st.fr/en/Research-departments/AS2M/Research-groups/PHM/IEEE-PHM-2012-Data-challenge',
    desc: 'Accelerated bearing degradation experiments with vibration and temperature signals sampled at 25.6 kHz. Three operating conditions. Run-to-failure data across 17 bearings. Ideal for fault detection in rotating machinery and prognostic algorithm development.',
    tags: ['Vibration + Temp', '17 bearings', '25.6 kHz', 'Run-to-failure', 'Free'],
  },
  {
    name: 'CWRU Bearing Fault Dataset',
    source: 'Case Western Reserve University · CWRU Bearing Data Center',
    url: 'https://engineering.case.edu/bearingdatacenter',
    desc: 'One of the most widely cited datasets for bearing fault diagnosis. Drive-end and fan-end bearing data at 12 kHz and 48 kHz. Fault sizes from 0.007" to 0.021". Includes normal, inner race, outer race, and ball fault conditions. Excellent for supervised classification models.',
    tags: ['12kHz / 48kHz', '4 fault types', 'Classification', 'Highly Cited', 'Free'],
  },
  {
    name: 'Microsoft Azure Predictive Maintenance',
    source: 'Microsoft Azure AI Gallery · Kaggle',
    url: 'https://www.kaggle.com/datasets/arnabbiswas1/microsoft-azure-predictive-maintenance',
    desc: 'Synthetic but realistic dataset with 100 machines, 3 years of telemetry, maintenance logs, failures, and error records. Five sensor readings every hour. Very beginner-friendly for end-to-end ML pipeline development including feature engineering and binary failure classification.',
    tags: ['100 machines', '3 years', 'Telemetry + Logs', 'Kaggle Free', 'Beginner-friendly'],
  },
  {
    name: 'MIMII — Machine Inspection with Microphones',
    source: 'Hitachi · DCASE 2020 Challenge',
    url: 'https://zenodo.org/record/3678171',
    desc: 'Sound-based anomaly detection dataset for 4 machine types: valves, pumps, fans, and slide rails. Recorded under real factory noise conditions. 16 kHz mono WAV files with normal and anomalous recordings. Great for audio-ML and unsupervised anomaly detection approaches using autoencoders.',
    tags: ['Audio / Sound', '4 machine types', 'Anomaly Detection', '16kHz WAV', 'Free'],
  },
  {
    name: 'IMS Bearing Dataset (Univ. of Cincinnati)',
    source: 'NSF I/UCR Center for Intelligent Maintenance Systems',
    url: 'https://www.kaggle.com/datasets/vinayak123tyagi/bearing-dataset',
    desc: 'Run-to-failure bearing data from a specially designed test rig with four bearings per run, sampled at 20 kHz. Three complete datasets with different failure modes including inner race, outer race, and roller element failures. Rich temporal degradation patterns ideal for prognostics research.',
    tags: ['20kHz sampling', '4 bearings/run', 'Prognostics', '3 datasets', 'Free'],
  },
]

export default function Datasets() {
  return (
    <>
      <div className="section-title">Recommended Free Datasets</div>
      <div className="section-sub">
        Curated open-access datasets for predictive maintenance · All free to download and use
      </div>

      {DATASETS.map((d) => (
        <div
          className="dataset-card"
          key={d.name}
          style={d.used ? { borderColor: 'rgba(6,182,212,0.4)', borderWidth: 2 } : {}}
        >
          {d.used && (
            <div className="used-badge">★ USED IN THIS SYSTEM</div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
              <div className="dataset-name">{d.name}</div>
              <div className="dataset-src">{d.source}</div>
            </div>
            <a
              href={d.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: 11, fontFamily: 'var(--font-mono)',
                color: 'var(--accent)', textDecoration: 'none',
                padding: '4px 10px', border: '1px solid rgba(59,130,246,0.3)',
                borderRadius: 6, whiteSpace: 'nowrap', marginLeft: 12,
                background: 'rgba(59,130,246,0.05)',
              }}
            >
              Download ↗
            </a>
          </div>
          <div className="dataset-desc" style={{ marginTop: 10 }}>{d.desc}</div>
          <div className="dataset-tags">
            {d.tags.map(t => <span className="dataset-tag" key={t}>{t}</span>)}
          </div>
        </div>
      ))}

      {/* Setup Guide */}
      <div className="card" style={{ marginTop: 8 }}>
        <div className="card-header">
          <span className="card-title">Quick Setup Guide — NASA CMAPSS</span>
          <span className="card-badge">RECOMMENDED</span>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, lineHeight: 2, color: 'var(--text)' }}>
          {[
            '# 1. Download from Kaggle (requires free account)',
            'kaggle datasets download -d behrad3d/nasa-cmaps',
            '',
            '# 2. Extract to backend/data/',
            'unzip nasa-cmaps.zip -d backend/data/',
            '',
            '# 3. Preprocess',
            'python scripts/preprocess.py',
            '',
            '# 4. Train models (~5 min)',
            'python scripts/train_models.py',
            '',
            '# 5. Start API',
            'cd backend && uvicorn main:app --reload',
          ].map((line, i) => (
            <div key={i} style={{ color: line.startsWith('#') ? 'var(--muted)' : line === '' ? 'transparent' : 'var(--accent2)' }}>
              {line || '‎'}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
