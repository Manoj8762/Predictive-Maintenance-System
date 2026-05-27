"""Sensors Routes — /api/sensors"""
from fastapi import APIRouter
import random, math, time

router = APIRouter()

SENSOR_DEFINITIONS = [
    {"key": "t2",   "name": "T2 Fan Inlet",   "unit": "°R",  "nominal": 518.67, "range": [490, 560]},
    {"key": "t24",  "name": "T24 LPC Outlet", "unit": "°R",  "nominal": 642.15, "range": [600, 700]},
    {"key": "t30",  "name": "T30 HPC Outlet", "unit": "°R",  "nominal": 1589.7, "range": [1400, 1800]},
    {"key": "p30",  "name": "P30 Pressure",   "unit": "psia", "nominal": 553.2,  "range": [400, 700]},
    {"key": "nf",   "name": "Nf Fan Speed",   "unit": "rpm", "nominal": 2388.1, "range": [2000, 2800]},
    {"key": "nc",   "name": "Nc Core Speed",  "unit": "rpm", "nominal": 9046.2, "range": [8000, 10000]},
    {"key": "ps30", "name": "Ps30 Static",    "unit": "psia", "nominal": 388.0,  "range": [300, 500]},
    {"key": "epr",  "name": "EPR Ratio",      "unit": "",    "nominal": 1.3,    "range": [1.1, 1.6]},
    {"key": "phi",  "name": "Fuel Flow Ratio","unit": "",    "nominal": 392.0,  "range": [300, 500]},
]


def _jitter(nominal: float, lo: float, hi: float, noise: float = 0.005) -> float:
    val = nominal * (1 + random.uniform(-noise, noise))
    return round(max(lo, min(hi, val)), 2)


@router.get("/{unit_id}")
def get_sensor_readings(unit_id: str):
    """Return current sensor readings for a unit (with small random jitter)."""
    readings = {}
    anomalies = []
    for s in SENSOR_DEFINITIONS:
        val = _jitter(s["nominal"], s["range"][0], s["range"][1])
        pct = round((val - s["range"][0]) / (s["range"][1] - s["range"][0]) * 100)
        is_anomaly = pct > 85 or pct < 10
        readings[s["key"]] = {
            "name":      s["name"],
            "value":     val,
            "unit":      s["unit"],
            "pct":       pct,
            "nominal":   s["nominal"],
            "anomaly":   is_anomaly,
        }
        if is_anomaly:
            anomalies.append({"sensor": s["name"], "value": val, "pct": pct})
    return {
        "unit_id":   unit_id,
        "timestamp": round(time.time()),
        "sensors":   readings,
        "anomalies": anomalies,
    }


@router.get("/{unit_id}/history/{sensor_key}")
def get_sensor_history(unit_id: str, sensor_key: str, cycles: int = 60):
    """Return historical sensor readings for trend charts."""
    sensor = next((s for s in SENSOR_DEFINITIONS if s["key"] == sensor_key), None)
    if not sensor:
        return {"error": f"Unknown sensor: {sensor_key}"}
    nom = sensor["nominal"]
    lo, hi = sensor["range"]
    history = []
    val = nom
    for i in range(cycles):
        val = val + random.uniform(-nom * 0.003, nom * 0.006)   # slight upward drift
        val = max(lo, min(hi, val))
        history.append({"cycle": i + 1, "value": round(val, 2)})
    return {"unit_id": unit_id, "sensor": sensor["name"], "history": history}
