# PredictX — Predictive Maintenance System

A full-stack ML-powered predictive maintenance dashboard using the **NASA CMAPSS** dataset to predict turbofan engine component failures before they happen.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Chart.js |
| Backend | FastAPI (Python 3.10+) |
| ML Models | LSTM, Random Forest, CNN-1D (TensorFlow + scikit-learn) |
| Dataset | NASA CMAPSS FD001–FD004 |
| Styling | Custom CSS (no framework) |

## Project Structure

```
predictive-maintenance/
├── backend/               # FastAPI ML backend
│   ├── main.py            # App entrypoint
│   ├── models/            # ML model classes
│   ├── routes/            # API route handlers
│   ├── utils/             # Data processing helpers
│   └── data/              # NASA CMAPSS data files (download separately)
├── frontend/              # React dashboard
│   └── src/
│       ├── components/    # Reusable UI components
│       ├── pages/         # Dashboard, Components, Predict, Models, Datasets
│       ├── hooks/         # Custom React hooks
│       └── utils/         # API client, helpers
├── notebooks/             # Jupyter exploration notebooks
├── scripts/               # Data download + preprocessing
└── tests/                 # Backend unit tests
```

## Quick Start

### 1. Download Dataset
```bash
python scripts/download_data.py
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python scripts/preprocess.py    # Preprocess CMAPSS data
python scripts/train_models.py  # Train ML models (~5 min)
uvicorn main:app --reload --port 8000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/fleet` | All component status |
| GET | `/api/component/{id}` | Single component detail |
| POST | `/api/predict` | Run RUL prediction |
| GET | `/api/sensors/{id}` | Live sensor stream |
| GET | `/api/models/metrics` | Model performance metrics |
| GET | `/api/alerts` | Current alert timeline |

## Dataset

NASA CMAPSS (Commercial Modular Aero-Propulsion System Simulation)
- Source: https://data.nasa.gov/dataset/C-MAPSS-Aircraft-Engine-Simulator-Data
- 4 subsets: FD001, FD002, FD003, FD004
- 21 sensor channels per engine
- Run-to-failure trajectories
- Ground truth RUL for test sets
