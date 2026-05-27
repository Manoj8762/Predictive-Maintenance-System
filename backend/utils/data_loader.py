"""
CMAPSS Data Loader & Preprocessor
Handles NASA CMAPSS FD001–FD004 datasets
"""
import numpy as np
import pandas as pd
from pathlib import Path
from sklearn.preprocessing import MinMaxScaler

DATA_DIR = Path(__file__).parent.parent / "data"

SENSOR_COLS = [
    "s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9",
    "s10", "s11", "s12", "s13", "s14", "s15", "s16", "s17",
    "s18", "s19", "s20", "s21",
]
SETTING_COLS = ["setting1", "setting2", "setting3"]
ALL_COLS = ["unit", "cycle"] + SETTING_COLS + SENSOR_COLS

# Sensors with near-zero variance (drop these)
DROP_SENSORS = ["s1", "s5", "s6", "s10", "s16", "s18", "s19"]
USEFUL_SENSORS = [s for s in SENSOR_COLS if s not in DROP_SENSORS]


def load_cmapss(subset: str = "FD001") -> tuple[pd.DataFrame, pd.DataFrame, np.ndarray]:
    """Load train, test, and RUL ground truth for a CMAPSS subset."""
    train_path = DATA_DIR / f"train_{subset}.txt"
    test_path  = DATA_DIR / f"test_{subset}.txt"
    rul_path   = DATA_DIR / f"RUL_{subset}.txt"

    if not train_path.exists():
        raise FileNotFoundError(
            f"Dataset not found: {train_path}\n"
            "Run: python scripts/download_data.py"
        )

    train = pd.read_csv(train_path, sep=r"\s+", header=None, names=ALL_COLS)
    test  = pd.read_csv(test_path,  sep=r"\s+", header=None, names=ALL_COLS)
    rul   = pd.read_csv(rul_path,   sep=r"\s+", header=None, names=["RUL"]).values.flatten()

    return train, test, rul


def add_rul_labels(df: pd.DataFrame, max_rul: int = 125) -> pd.DataFrame:
    """Add RUL column to training data (piece-wise linear, capped)."""
    df = df.copy()
    max_cycle = df.groupby("unit")["cycle"].max().reset_index()
    max_cycle.columns = ["unit", "max_cycle"]
    df = df.merge(max_cycle, on="unit")
    df["RUL"] = df["max_cycle"] - df["cycle"]
    df["RUL"] = df["RUL"].clip(upper=max_rul)
    df.drop(columns=["max_cycle"], inplace=True)
    return df


def normalize(train: pd.DataFrame, test: pd.DataFrame, cols: list[str]):
    """MinMax scale sensor columns using training statistics."""
    scaler = MinMaxScaler()
    train[cols] = scaler.fit_transform(train[cols])
    test[cols]  = scaler.transform(test[cols])
    return train, test, scaler


def make_sequences(df: pd.DataFrame, seq_len: int = 30, feature_cols: list[str] = None):
    """Build sliding-window sequences for LSTM/CNN input."""
    if feature_cols is None:
        feature_cols = USEFUL_SENSORS
    X, y = [], []
    for unit_id, group in df.groupby("unit"):
        data = group[feature_cols].values
        labels = group["RUL"].values
        for i in range(len(data) - seq_len + 1):
            X.append(data[i : i + seq_len])
            y.append(labels[i + seq_len - 1])
    return np.array(X, dtype=np.float32), np.array(y, dtype=np.float32)


def make_test_sequences(df: pd.DataFrame, seq_len: int = 30, feature_cols: list[str] = None):
    """Take last seq_len cycles per unit for test evaluation."""
    if feature_cols is None:
        feature_cols = USEFUL_SENSORS
    X = []
    for _, group in df.groupby("unit"):
        data = group[feature_cols].values
        if len(data) < seq_len:
            padded = np.zeros((seq_len, len(feature_cols)), dtype=np.float32)
            padded[-len(data):] = data
            X.append(padded)
        else:
            X.append(data[-seq_len:].astype(np.float32))
    return np.array(X)


def preprocess_pipeline(subset: str = "FD001", seq_len: int = 30, max_rul: int = 125):
    """Full preprocessing pipeline: load → label → normalize → sequence."""
    train_raw, test_raw, rul_gt = load_cmapss(subset)
    train = add_rul_labels(train_raw, max_rul=max_rul)
    train, test, scaler = normalize(train, test_raw, USEFUL_SENSORS)
    X_train, y_train = make_sequences(train, seq_len)
    X_test = make_test_sequences(test, seq_len)
    return X_train, y_train, X_test, rul_gt, scaler
