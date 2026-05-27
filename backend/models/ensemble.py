"""
Ensemble Predictor
Combines LSTM + Random Forest predictions with weighted averaging.
LSTM weight = 0.65, RF weight = 0.35 (based on validation RMSE)
"""
import numpy as np
from pathlib import Path
import joblib

LSTM_WEIGHT = 0.65
RF_WEIGHT   = 0.35


class EnsemblePredictor:
    def __init__(self):
        self.lstm = None
        self.rf   = None

    def load(self):
        from models import lstm_model, rf_model
        self.lstm = lstm_model.load()
        self.rf   = rf_model.load()
        return self

    def predict(self, X: np.ndarray) -> dict:
        """Return blended prediction with confidence bounds."""
        lstm_pred = self.lstm.predict(X, verbose=0).flatten()
        from models.rf_model import flatten_sequences
        rf_pred   = np.maximum(0, self.rf.predict(flatten_sequences(X)))

        blended = LSTM_WEIGHT * lstm_pred + RF_WEIGHT * rf_pred
        std_dev  = np.std([lstm_pred, rf_pred], axis=0)

        return {
            "rul":        np.maximum(0, blended).tolist(),
            "lstm_rul":   lstm_pred.tolist(),
            "rf_rul":     rf_pred.tolist(),
            "std":        std_dev.tolist(),
            "lower_95":   np.maximum(0, blended - 2 * std_dev).tolist(),
            "upper_95":   (blended + 2 * std_dev).tolist(),
        }

    def predict_single(self, X_single: np.ndarray) -> dict:
        """Predict for one sample (seq_len, n_features) → dict."""
        X = X_single[np.newaxis, ...]
        result = self.predict(X)
        rul = float(result["rul"][0])
        std = float(result["std"][0])

        risk_level = (
            "critical" if rul < 30 else
            "high"     if rul < 60 else
            "medium"   if rul < 100 else
            "low"
        )
        failure_prob = max(1, min(99, round(100 - (rul / 200) * 100)))
        confidence   = max(75, min(97, round(90 - std * 2)))

        return {
            "rul":           round(rul),
            "lstm_rul":      round(result["lstm_rul"][0]),
            "rf_rul":        round(result["rf_rul"][0]),
            "lower_95":      round(max(0, result["lower_95"][0])),
            "upper_95":      round(result["upper_95"][0]),
            "std":           round(std, 2),
            "risk_level":    risk_level,
            "failure_prob":  failure_prob,
            "confidence":    confidence,
            "recommendation": _get_recommendation(risk_level, rul),
        }


def _get_recommendation(risk: str, rul: float) -> str:
    recs = {
        "critical": f"IMMEDIATE ACTION: Schedule maintenance within 3 days. RUL={round(rul)} cycles. Prepare replacement components and inspect T30/P30 sensors.",
        "high":     f"HIGH PRIORITY: Plan maintenance within 2 weeks. RUL={round(rul)} cycles. Monitor daily; inspect compressor and fan stages.",
        "medium":   f"SCHEDULE: Plan maintenance within 30 days. RUL={round(rul)} cycles. Continue weekly sensor monitoring.",
        "low":      f"NORMAL: Component healthy at RUL={round(rul)} cycles. Next inspection in 60 days per standard schedule.",
    }
    return recs[risk]


# Singleton instance loaded at startup
predictor = EnsemblePredictor()
