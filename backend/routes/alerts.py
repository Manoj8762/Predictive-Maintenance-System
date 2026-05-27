"""Alerts Routes — /api/alerts"""
from fastapi import APIRouter
from datetime import datetime, timedelta

router = APIRouter()

BASE_TIME = datetime.now()

ALERTS = [
    {"id": 1, "severity": "critical", "unit": "FD001-U87", "message": "RUL below 30 cycles threshold", "age_min": 78},
    {"id": 2, "severity": "high",     "unit": "FD002-U43", "message": "S2 pressure anomaly spike detected", "age_min": 252},
    {"id": 3, "severity": "high",     "unit": "FD003-U12", "message": "Vibration pattern deviation 8.4%", "age_min": 415},
    {"id": 4, "severity": "medium",   "unit": "FD004-U22", "message": "Health degraded to 68%", "age_min": 1440},
    {"id": 5, "severity": "ok",       "unit": "FD001-U34", "message": "Scheduled maintenance completed, restored", "age_min": 1500},
    {"id": 6, "severity": "high",     "unit": "FD003-U29", "message": "Nc core speed oscillation detected", "age_min": 2880},
]


def _format_age(minutes: int) -> str:
    if minutes < 60:
        return f"{minutes}m ago"
    if minutes < 1440:
        return f"{minutes // 60}h ago"
    return f"{minutes // 1440}d ago"


@router.get("")
def get_alerts():
    return {
        "alerts": [
            {**a, "age_label": _format_age(a["age_min"])}
            for a in ALERTS
        ],
        "critical_count": sum(1 for a in ALERTS if a["severity"] == "critical"),
        "high_count":     sum(1 for a in ALERTS if a["severity"] == "high"),
    }
