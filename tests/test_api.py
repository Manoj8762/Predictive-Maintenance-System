"""
Backend unit tests — run with: pytest tests/
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent / "backend"))

import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_root():
    r = client.get("/")
    assert r.status_code == 200
    assert r.json()["system"] == "PredictX v2.4"


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "healthy"


def test_fleet_all():
    r = client.get("/api/fleet")
    assert r.status_code == 200
    data = r.json()
    assert "units" in data
    assert len(data["units"]) > 0


def test_fleet_summary():
    r = client.get("/api/fleet/summary")
    assert r.status_code == 200
    data = r.json()
    assert "avg_health" in data
    assert "critical_alerts" in data


def test_fleet_unit_valid():
    r = client.get("/api/fleet/FD001-U87")
    assert r.status_code == 200
    assert r.json()["id"] == "FD001-U87"


def test_fleet_unit_invalid():
    r = client.get("/api/fleet/UNKNOWN-X99")
    assert r.status_code == 404


def test_predict():
    payload = {
        "cycles": 180, "altitude": 20000, "mach": 0.84,
        "t2": 518, "t24": 642, "t30": 1589, "t50": 1400,
        "p2": 14, "p15": 21, "p30": 550,
        "nf": 2388, "nc": 9046, "epr": 1.3, "ps30": 388,
    }
    r = client.post("/api/predict", json=payload)
    assert r.status_code == 200
    data = r.json()
    assert "rul" in data
    assert "risk_level" in data
    assert data["rul"] > 0
    assert data["risk_level"] in ("critical", "high", "medium", "low")


def test_sensors():
    r = client.get("/api/sensors/FD001-U87")
    assert r.status_code == 200
    data = r.json()
    assert "sensors" in data
    assert "t2" in data["sensors"]


def test_alerts():
    r = client.get("/api/alerts")
    assert r.status_code == 200
    data = r.json()
    assert "alerts" in data
    assert len(data["alerts"]) > 0


def test_model_metrics():
    r = client.get("/api/models/metrics")
    assert r.status_code == 200
    data = r.json()
    assert "models" in data
    assert any(m["best"] for m in data["models"])
