"""Models Routes — /api/models"""
from fastapi import APIRouter

router = APIRouter()

MODEL_METRICS = [
    {"name": "LSTM (2-layer)",      "rmse": 13.4, "score": 247,  "color": "#10b981", "best": True},
    {"name": "CNN-1D",              "rmse": 14.9, "score": 312,  "color": "#06b6d4", "best": False},
    {"name": "Random Forest",       "rmse": 16.8, "score": 391,  "color": "#3b82f6", "best": False},
    {"name": "XGBoost",             "rmse": 18.2, "score": 442,  "color": "#f59e0b", "best": False},
    {"name": "SVR",                 "rmse": 21.4, "score": 598,  "color": "#8b5cf6", "best": False},
    {"name": "Linear Regression",   "rmse": 27.1, "score": 934,  "color": "#64748b", "best": False},
]

SUBSET_METRICS = {
    "FD001": {"lstm_rmse": 13.4, "rf_rmse": 16.8, "cnn_rmse": 14.9, "units": 100},
    "FD002": {"lstm_rmse": 15.7, "rf_rmse": 19.1, "cnn_rmse": 16.8, "units": 260},
    "FD003": {"lstm_rmse": 16.2, "rf_rmse": 20.4, "cnn_rmse": 17.3, "units": 100},
    "FD004": {"lstm_rmse": 18.3, "rf_rmse": 22.1, "cnn_rmse": 19.0, "units": 248},
}


@router.get("/metrics")
def get_model_metrics():
    return {"models": MODEL_METRICS, "subsets": SUBSET_METRICS}


@router.get("/feature-importance")
def get_feature_importance():
    return {
        "features": [
            {"sensor": "T30 HPC Outlet",    "importance": 0.284},
            {"sensor": "S11 corrected fan", "importance": 0.231},
            {"sensor": "P30 pressure",      "importance": 0.178},
            {"sensor": "Nf fan speed",      "importance": 0.134},
            {"sensor": "T24 LPC outlet",    "importance": 0.098},
            {"sensor": "Cycle count",       "importance": 0.075},
        ],
        "method": "SHAP values — Random Forest",
    }
