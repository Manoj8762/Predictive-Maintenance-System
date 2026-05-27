"""
PredictX — Predictive Maintenance System
FastAPI Backend Entrypoint
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import fleet, predict, sensors, models, alerts

app = FastAPI(
    title="PredictX API",
    description="Predictive Maintenance System — NASA CMAPSS",
    version="2.4.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(fleet.router,    prefix="/api/fleet",    tags=["Fleet"])
app.include_router(predict.router,  prefix="/api/predict",  tags=["Prediction"])
app.include_router(sensors.router,  prefix="/api/sensors",  tags=["Sensors"])
app.include_router(models.router,   prefix="/api/models",   tags=["Models"])
app.include_router(alerts.router,   prefix="/api/alerts",   tags=["Alerts"])


@app.get("/")
def root():
    return {"status": "ok", "system": "PredictX v2.4", "dataset": "NASA CMAPSS"}


@app.get("/health")
def health():
    return {"status": "healthy"}
