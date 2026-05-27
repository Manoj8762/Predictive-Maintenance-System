"""
Random Forest RUL Prediction Model
Uses flattened last-N-cycle features per unit
"""
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_squared_error
from pathlib import Path
import joblib

MODEL_PATH = Path(__file__).parent.parent / "data" / "rf_model.pkl"


def build_rf(n_estimators: int = 200, max_depth: int = 12) -> RandomForestRegressor:
    return RandomForestRegressor(
        n_estimators=n_estimators,
        max_depth=max_depth,
        n_jobs=-1,
        random_state=42,
        oob_score=True,
    )


def flatten_sequences(X: np.ndarray) -> np.ndarray:
    """Flatten (n_samples, seq_len, n_features) → (n_samples, seq_len*n_features)."""
    return X.reshape(X.shape[0], -1)


def train(X_train: np.ndarray, y_train: np.ndarray) -> RandomForestRegressor:
    X_flat = flatten_sequences(X_train)
    model = build_rf()
    model.fit(X_flat, y_train)
    joblib.dump(model, MODEL_PATH)
    print(f"Random Forest saved → {MODEL_PATH}")
    print(f"OOB Score: {model.oob_score_:.4f}")
    return model


def load() -> RandomForestRegressor:
    if not MODEL_PATH.exists():
        raise FileNotFoundError("RF model not found. Run: python scripts/train_models.py")
    return joblib.load(MODEL_PATH)


def predict_rul(X: np.ndarray, model: RandomForestRegressor = None) -> np.ndarray:
    if model is None:
        model = load()
    X_flat = flatten_sequences(X)
    return np.maximum(0, model.predict(X_flat))


def feature_importances(model: RandomForestRegressor, feature_names: list[str]) -> dict:
    fi = model.feature_importances_
    # Aggregate by sensor (mean across time steps)
    n_features = len(feature_names)
    agg = np.zeros(n_features)
    for i, imp in enumerate(fi):
        agg[i % n_features] += imp
    agg /= agg.sum()
    return dict(sorted(zip(feature_names, agg.tolist()), key=lambda x: -x[1]))
