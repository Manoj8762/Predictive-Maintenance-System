"""
Train ML models on processed CMAPSS data.
Usage: python scripts/train_models.py
Trains LSTM + Random Forest, saves to backend/data/
"""
import sys, numpy as np
from pathlib import Path
from sklearn.metrics import mean_squared_error

sys.path.insert(0, str(Path(__file__).parent.parent / "backend"))

PROC_DIR = Path(__file__).parent.parent / "backend" / "data" / "processed"
SUBSET = "FD001"   # Change to FD002/FD003/FD004 as needed


def load_processed(subset: str = SUBSET):
    X_train = np.load(PROC_DIR / f"{subset}_X_train.npy")
    y_train = np.load(PROC_DIR / f"{subset}_y_train.npy")
    X_test  = np.load(PROC_DIR / f"{subset}_X_test.npy")
    rul_gt  = np.load(PROC_DIR / f"{subset}_rul_gt.npy")
    return X_train, y_train, X_test, rul_gt


def main():
    print(f"=== PredictX Model Training ({SUBSET}) ===\n")

    if not (PROC_DIR / f"{SUBSET}_X_train.npy").exists():
        print("Processed data not found. Run: python scripts/preprocess.py")
        sys.exit(1)

    X_train, y_train, X_test, rul_gt = load_processed()
    print(f"Training data: {X_train.shape}")
    print(f"Test data:     {X_test.shape}")
    print(f"RUL range:     [{y_train.min():.0f}, {y_train.max():.0f}]")

    # ── LSTM ──────────────────────────────────────────────────────────────────
    print("\n[1/2] Training LSTM...")
    from models.lstm_model import train as lstm_train, predict_rul as lstm_pred, cmapss_score
    lstm_model = lstm_train(X_train, y_train, epochs=80, batch_size=256)
    lstm_preds = lstm_pred(X_test, lstm_model)
    lstm_rmse  = mean_squared_error(rul_gt, lstm_preds, squared=False)
    lstm_score = cmapss_score(rul_gt, lstm_preds)
    print(f"  RMSE:  {lstm_rmse:.2f}")
    print(f"  Score: {lstm_score:.1f}")

    # ── Random Forest ─────────────────────────────────────────────────────────
    print("\n[2/2] Training Random Forest...")
    from models.rf_model import train as rf_train, predict_rul as rf_pred
    rf_model = rf_train(X_train, y_train)
    rf_preds  = rf_pred(X_test, rf_model)
    rf_rmse   = mean_squared_error(rul_gt, rf_preds, squared=False)
    rf_score  = cmapss_score(rul_gt, rf_preds)
    print(f"  RMSE:  {rf_rmse:.2f}")
    print(f"  Score: {rf_score:.1f}")

    # ── Ensemble ──────────────────────────────────────────────────────────────
    ens_preds = 0.65 * lstm_preds + 0.35 * rf_preds
    ens_rmse  = mean_squared_error(rul_gt, ens_preds, squared=False)
    ens_score = cmapss_score(rul_gt, ens_preds)

    print("\n=== RESULTS ===")
    print(f"  LSTM Ensemble:   RMSE={lstm_rmse:.2f}  Score={lstm_score:.1f}")
    print(f"  Random Forest:   RMSE={rf_rmse:.2f}  Score={rf_score:.1f}")
    print(f"  Ensemble (0.65/0.35): RMSE={ens_rmse:.2f}  Score={ens_score:.1f}")
    print("\n✓ Models saved to backend/data/")
    print("  Start API: uvicorn main:app --reload (from backend/)")


if __name__ == "__main__":
    main()
