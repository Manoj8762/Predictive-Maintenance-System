"""
Download NASA CMAPSS dataset from the official Kaggle mirror.
Usage: python scripts/download_data.py
"""
import os, sys, zipfile, urllib.request
from pathlib import Path

DATA_DIR = Path(__file__).parent.parent / "backend" / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

# Primary: direct download via NASA/Kaggle URL
KAGGLE_URL = "https://www.kaggle.com/api/v1/datasets/download/behrad3d/nasa-cmaps"

# Fallback instructions
MANUAL_INSTRUCTIONS = """
=== MANUAL DOWNLOAD INSTRUCTIONS ===

1. Go to: https://www.kaggle.com/datasets/behrad3d/nasa-cmaps
   OR:     https://data.nasa.gov/dataset/C-MAPSS-Aircraft-Engine-Simulator-Data

2. Download the zip file.

3. Extract these files into:  backend/data/
   ├── train_FD001.txt
   ├── train_FD002.txt
   ├── train_FD003.txt
   ├── train_FD004.txt
   ├── test_FD001.txt
   ├── test_FD002.txt
   ├── test_FD003.txt
   ├── test_FD004.txt
   ├── RUL_FD001.txt
   ├── RUL_FD002.txt
   ├── RUL_FD003.txt
   └── RUL_FD004.txt

4. Re-run: python scripts/preprocess.py
"""


def check_existing():
    required = [f"train_FD00{i}.txt" for i in range(1, 5)] + \
               [f"test_FD00{i}.txt"  for i in range(1, 5)] + \
               [f"RUL_FD00{i}.txt"   for i in range(1, 5)]
    missing = [f for f in required if not (DATA_DIR / f).exists()]
    return missing


def download_via_kaggle_api():
    """Try downloading via Kaggle CLI (requires kaggle.json credentials)."""
    try:
        import subprocess
        result = subprocess.run(
            ["kaggle", "datasets", "download", "-d", "behrad3d/nasa-cmaps",
             "-p", str(DATA_DIR), "--unzip"],
            capture_output=True, text=True, timeout=120
        )
        if result.returncode == 0:
            print("✓ Downloaded via Kaggle CLI")
            return True
        print(f"Kaggle CLI error: {result.stderr}")
        return False
    except (FileNotFoundError, Exception) as e:
        print(f"Kaggle CLI not available: {e}")
        return False


def main():
    print(f"Data directory: {DATA_DIR}")
    missing = check_existing()

    if not missing:
        print("✓ All CMAPSS data files already present!")
        return

    print(f"Missing files: {missing}")
    print("Attempting Kaggle CLI download...")

    if download_via_kaggle_api():
        missing = check_existing()
        if not missing:
            print("✓ All files downloaded successfully!")
        else:
            print(f"Still missing: {missing}")
            print(MANUAL_INSTRUCTIONS)
    else:
        print(MANUAL_INSTRUCTIONS)
        sys.exit(1)


if __name__ == "__main__":
    main()
