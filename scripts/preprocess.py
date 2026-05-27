"""
Preprocess NASA CMAPSS data for model training.
Usage: python scripts/preprocess.py
Saves processed arrays to backend/data/processed/
"""
import sys, numpy as np
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "backend"))

from utils.data_loader import preprocess_pipeline, USEFUL_SENSORS

OUT_DIR = Path(__file__).parent.parent / "backend" / "data" / "processed"
OUT_DIR.mkdir(parents=True, exist_ok=True)

SUBSETS = ["FD001", "FD002", "FD003", "FD004"]


def main():
    for subset in SUBSETS:
        print(f"\nProcessing {subset}...")
        try:
            X_train, y_train, X_test, rul_gt, scaler = preprocess_pipeline(subset)
            np.save(OUT_DIR / f"{subset}_X_train.npy", X_train)
            np.save(OUT_DIR / f"{subset}_y_train.npy", y_train)
            np.save(OUT_DIR / f"{subset}_X_test.npy",  X_test)
            np.save(OUT_DIR / f"{subset}_rul_gt.npy",  rul_gt)

            import joblib
            joblib.dump(scaler, OUT_DIR / f"{subset}_scaler.pkl")

            print(f"  ✓ X_train: {X_train.shape}, y_train: {y_train.shape}")
            print(f"  ✓ X_test:  {X_test.shape},  RUL gt: {rul_gt.shape}")
        except FileNotFoundError as e:
            print(f"  ✗ {e}")

    print("\n✓ Preprocessing complete. Files saved to backend/data/processed/")
    print(f"  Sensors used: {USEFUL_SENSORS}")


if __name__ == "__main__":
    main()
