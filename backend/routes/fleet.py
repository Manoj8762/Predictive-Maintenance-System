"""
Fleet Routes — /api/fleet
Returns component status, health scores, and RUL predictions for all units.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import numpy as np
import random
import math

router = APIRouter()

# ── Simulated fleet data (replace with DB / live sensor feed in production) ──

FLEET_UNITS = [
    {"id": "FD001-U87", "type": "Turbofan Engine",  "cycles": 312, "rul": 19,  "health": 34, "risk": "critical", "subset": "FD001"},
    {"id": "FD002-U43", "type": "Compressor",        "cycles": 278, "rul": 27,  "health": 48, "risk": "critical", "subset": "FD002"},
    {"id": "FD003-U12", "type": "Fan Bearing",        "cycles": 256, "rul": 38,  "health": 55, "risk": "high",     "subset": "FD003"},
    {"id": "FD001-U34", "type": "Turbofan Engine",   "cycles": 198, "rul": 67,  "health": 63, "risk": "high",     "subset": "FD001"},
    {"id": "FD004-U22", "type": "Turbine Stage",      "cycles": 234, "rul": 82,  "health": 68, "risk": "medium",   "subset": "FD004"},
    {"id": "FD002-U19", "type": "Compressor",         "cycles": 187, "rul": 95,  "health": 74, "risk": "medium",   "subset": "FD002"},
    {"id": "FD003-U55", "type": "Fan Bearing",        "cycles": 143, "rul": 118, "health": 82, "risk": "medium",   "subset": "FD003"},
    {"id": "FD001-U71", "type": "Turbofan Engine",   "cycles": 112, "rul": 134, "health": 87, "risk": "low",      "subset": "FD001"},
    {"id": "FD004-U08", "type": "Turbine Stage",      "cycles": 89,  "rul": 156, "health": 91, "risk": "low",      "subset": "FD004"},
    {"id": "FD002-U61", "type": "Compressor",         "cycles": 67,  "rul": 178, "health": 94, "risk": "low",      "subset": "FD002"},
    {"id": "FD003-U29", "type": "Fan Bearing",        "cycles": 201, "rul": 44,  "health": 58, "risk": "high",     "subset": "FD003"},
    {"id": "FD001-U53", "type": "Turbofan Engine",   "cycles": 167, "rul": 108, "health": 79, "risk": "medium",   "subset": "FD001"},
]


def _risk_color(risk: str) -> str:
    return {"critical": "#ef4444", "high": "#f59e0b", "medium": "#06b6d4", "low": "#10b981"}.get(risk, "#64748b")


@router.get("")
def get_fleet():
    """Return all fleet units with current health and RUL."""
    units = []
    for u in FLEET_UNITS:
        # Add small random jitter to simulate live telemetry
        rul_jitter = u["rul"] + random.randint(-2, 2)
        units.append({
            **u,
            "rul_live": max(1, rul_jitter),
            "health_live": round(u["health"] + random.uniform(-1, 1), 1),
            "risk_color": _risk_color(u["risk"]),
            "last_updated_min": random.randint(1, 30),
        })
    return {"units": units, "total": len(units)}


@router.get("/summary")
def get_fleet_summary():
    """Aggregate fleet statistics."""
    risk_counts = {"critical": 0, "high": 0, "medium": 0, "low": 0}
    total_health = 0
    for u in FLEET_UNITS:
        risk_counts[u["risk"]] += 1
        total_health += u["health"]

    avg_rul = round(sum(u["rul"] for u in FLEET_UNITS) / len(FLEET_UNITS))
    avg_health = round(total_health / len(FLEET_UNITS), 1)

    return {
        "total_units":     len(FLEET_UNITS),
        "avg_health":      avg_health,
        "avg_rul":         avg_rul,
        "risk_counts":     risk_counts,
        "critical_alerts": risk_counts["critical"],
        "failures_prevented_30d": 18,
        "cost_saved_usd":  142000,
    }


@router.get("/{unit_id}")
def get_unit(unit_id: str):
    """Get detailed info for a single unit."""
    unit = next((u for u in FLEET_UNITS if u["id"] == unit_id), None)
    if not unit:
        raise HTTPException(status_code=404, detail=f"Unit {unit_id} not found")

    # Generate degradation history (last 60 cycles)
    cycles = list(range(max(1, unit["cycles"] - 59), unit["cycles"] + 1))
    base_health = unit["health"] + 30
    degradation = [
        round(max(10, base_health - (i / len(cycles)) * 30 + random.uniform(-2, 2)), 1)
        for i in range(len(cycles))
    ]

    return {
        **unit,
        "degradation_history": {"cycles": cycles, "health": degradation},
        "maintenance_due_days": max(1, round(unit["rul"] * 0.15)),
    }


@router.get("/history/fleet-health")
def get_fleet_health_history():
    """30-day fleet health trend."""
    values = [91,90,91,89,88,90,89,88,87,88,87,86,87,86,85,
              86,85,86,87,86,85,86,87,88,87,86,87,88,87,87]
    days = [f"Day {i+1}" for i in range(30)]
    return {"labels": days, "values": values}
