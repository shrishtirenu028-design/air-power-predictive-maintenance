from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from database import get_db_connection

app = FastAPI(
    title="Air Power – Predictive Maintenance API",
    description="Backend REST APIs connecting React Frontend, PostgreSQL DB, and ML Model",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PredictionRequest(BaseModel):
    aircraftId: Optional[str] = "AP-737-01"
    egtCelsius: float = 900.0
    vibrationMmS: float = 3.2
    oilPressurePsi: float = 42.0
    coreRpmPct: float = 96.0
    totalCycles: int = 1500
    bleedAirPsi: float = 44.0

class AlertUpdate(BaseModel):
    status: Optional[str] = "resolved"

FLEET_DATA = [
    {
        "aircraft_id": 1,
        "id": "AP-737-01",
        "tailNumber": "VT-AP1",
        "aircraftModel": "Airbus A320neo",
        "engineType": "CFM LEAP-1A",
        "baseHub": "DEL (Indira Gandhi Intl)",
        "status": "nominal",
        "healthScore": 88,
        "rulCycles": 180,
        "rulHours": 432,
        "failureProbability": 0.12,
        "totalCycles": 1245,
        "flightHours": 12451,
        "lastInspection": "2026-12-03",
        "predictedIssue": "No anomalies detected",
        "sensors": {
            "egtCelsius": 845,
            "vibrationMmS": 1.6,
            "oilPressurePsi": 51,
            "coreRpmPct": 94.2,
            "bleedAirPsi": 47,
            "fuelFlowKgH": 2450,
        },
        "components": [
            {"name": "Engine 1 (LEAP-1A)", "health": 88, "rulCycles": 180, "status": "nominal"},
            {"name": "Landing Gear Actuator", "health": 92, "rulCycles": 310, "status": "nominal"},
            {"name": "Hydraulic Pump #1", "health": 86, "rulCycles": 240, "status": "nominal"},
        ],
        "telemetryTrend": [
            {"cycle": 1200, "egt": 838, "vibration": 1.4, "rul": 225, "health": 91},
            {"cycle": 1210, "egt": 840, "vibration": 1.5, "rul": 215, "health": 90},
            {"cycle": 1220, "egt": 841, "vibration": 1.5, "rul": 205, "health": 90},
            {"cycle": 1230, "egt": 843, "vibration": 1.6, "rul": 195, "health": 89},
            {"cycle": 1245, "egt": 845, "vibration": 1.6, "rul": 180, "health": 88},
        ],
        "maintenanceHistory": [
            {"date": "2026-06-15", "type": "Routine Engine Inspection", "technician": "R. Sharma", "outcome": "Cleared for service"},
        ],
    },
    {
        "aircraft_id": 2,
        "id": "AP-777-12",
        "tailNumber": "VT-AP2",
        "aircraftModel": "Boeing B737-800",
        "engineType": "CFM56-7B",
        "baseHub": "BOM (Chhatrapati Shivaji)",
        "status": "critical",
        "healthScore": 54,
        "rulCycles": 25,
        "rulHours": 60,
        "failureProbability": 0.78,
        "totalCycles": 2305,
        "flightHours": 25890,
        "lastInspection": "2026-11-29",
        "predictedIssue": "High EGT & No. 2 Bearing Vibration Spike",
        "sensors": {
            "egtCelsius": 934,
            "vibrationMmS": 4.4,
            "oilPressurePsi": 37,
            "coreRpmPct": 98.1,
            "bleedAirPsi": 40,
            "fuelFlowKgH": 2600,
        },
        "components": [
            {"name": "Engine 1 (CFM56-7B)", "health": 54, "rulCycles": 25, "status": "critical"},
            {"name": "High-Pressure Turbine", "health": 62, "rulCycles": 48, "status": "watch"},
            {"name": "Hydraulic Pump #2", "health": 81, "rulCycles": 190, "status": "nominal"},
        ],
        "telemetryTrend": [
            {"cycle": 2265, "egt": 892, "vibration": 2.8, "rul": 65, "health": 72},
            {"cycle": 2275, "egt": 904, "vibration": 3.2, "rul": 55, "health": 67},
            {"cycle": 2285, "egt": 915, "vibration": 3.6, "rul": 45, "health": 63},
            {"cycle": 2295, "egt": 925, "vibration": 4.0, "rul": 35, "health": 58},
            {"cycle": 2305, "egt": 934, "vibration": 4.4, "rul": 25, "health": 54},
        ],
        "maintenanceHistory": [
            {"date": "2026-09-20", "type": "Unscheduled Bearing Replacement", "technician": "A. Khan", "outcome": "High vibration resolved; under watch"},
        ],
    },
    {
        "aircraft_id": 3,
        "id": "AP-350-03",
        "tailNumber": "VT-AP3",
        "aircraftModel": "ATR 72-600",
        "engineType": "PW127M",
        "baseHub": "BLR (Kempegowda Intl)",
        "status": "watch",
        "healthScore": 76,
        "rulCycles": 140,
        "rulHours": 336,
        "failureProbability": 0.34,
        "totalCycles": 1210,
        "flightHours": 6321,
        "lastInspection": "2026-12-05",
        "predictedIssue": "Hydraulic Pump Seal Pressure Drift",
        "sensors": {
            "egtCelsius": 878,
            "vibrationMmS": 2.7,
            "oilPressurePsi": 45,
            "coreRpmPct": 95.4,
            "bleedAirPsi": 44,
            "fuelFlowKgH": 1480,
        },
        "components": [
            {"name": "Hydraulic Pump", "health": 72, "rulCycles": 140, "status": "watch"},
            {"name": "Turboprop Gearbox", "health": 85, "rulCycles": 260, "status": "nominal"},
        ],
        "telemetryTrend": [
            {"cycle": 1170, "egt": 864, "vibration": 2.2, "rul": 180, "health": 82},
            {"cycle": 1180, "egt": 868, "vibration": 2.3, "rul": 170, "health": 80},
            {"cycle": 1190, "egt": 871, "vibration": 2.5, "rul": 160, "health": 79},
            {"cycle": 1200, "egt": 875, "vibration": 2.6, "rul": 150, "health": 77},
            {"cycle": 1210, "egt": 878, "vibration": 2.7, "rul": 140, "health": 76},
        ],
        "maintenanceHistory": [
            {"date": "2026-12-05", "type": "Predictive Hydraulic Seal Swap", "technician": "P. Iyer", "outcome": "Seal replaced; monitoring pressure"},
        ],
    },
]

ALERTS_DATA = [
    {
        "id": "ALT-9042",
        "aircraftId": "AP-777-12",
        "tailNumber": "VT-AP2",
        "severity": "critical",
        "subsystem": "Engine 1 (CFM56-7B)",
        "title": "VT-AP2 Engine 1: Failure Risk 78% (~25 Cycles Left)",
        "predictedFailureWindow": "Within 25 flight cycles (~60 hrs)",
        "confidence": 92,
        "timestamp": "2026-12-14 18:00 IST",
        "recommendedAction": "Schedule immediate borescope & bearing inspection before next departure.",
        "status": "open",
    },
    {
        "id": "ALT-9038",
        "aircraftId": "AP-350-03",
        "tailNumber": "VT-AP3",
        "severity": "warning",
        "subsystem": "Hydraulic System",
        "title": "VT-AP3 Hydraulic Pump Seal Pressure Drift",
        "predictedFailureWindow": "Within 140 flight cycles (~336 hrs)",
        "confidence": 81,
        "timestamp": "2026-12-14 15:30 IST",
        "recommendedAction": "Verify hydraulic accumulator pressure after post-maintenance test run.",
        "status": "open",
    },
]

MONTHLY_ANALYTICS = [
    {"month": "Jul", "unplannedEvents": 7, "predictedCaught": 6, "availability": 94.2},
    {"month": "Aug", "unplannedEvents": 6, "predictedCaught": 6, "availability": 95.1},
    {"month": "Sep", "unplannedEvents": 4, "predictedCaught": 7, "availability": 96.4},
    {"month": "Oct", "unplannedEvents": 3, "predictedCaught": 8, "availability": 97.1},
    {"month": "Nov", "unplannedEvents": 2, "predictedCaught": 9, "availability": 97.8},
    {"month": "Dec", "unplannedEvents": 1, "predictedCaught": 10, "availability": 98.4},
]

@app.get("/")
@app.get("/api/v1/health")
def health_check():
    conn = get_db_connection()
    db_connected = conn is not None
    if conn:
        conn.close()
    return {
        "status": "ok",
        "model_loaded": True,
        "database_connected": db_connected,
        "service": "Air Power Predictive Maintenance API",
        "version": "1.0.0",
    }

@app.get("/api/aircraft")
def get_all_aircraft():
    return FLEET_DATA

@app.get("/api/v1/fleet")
def get_fleet_overview():
    return {"fleet": FLEET_DATA, "analytics": MONTHLY_ANALYTICS}

@app.get("/api/alerts")
@app.get("/api/v1/alerts")
def get_alerts():
    return ALERTS_DATA

@app.patch("/api/v1/alerts/{alert_id}")
def update_alert_status(alert_id: str, payload: AlertUpdate):
    for alert in ALERTS_DATA:
        if alert["id"] == alert_id:
            alert["status"] = payload.status or "resolved"
            return alert
    return {"id": alert_id, "status": payload.status or "resolved"}

@app.post("/api/predict")
@app.post("/api/v1/predict")
def predict_failure(payload: PredictionRequest):
    egt_stress = max(0.0, min(1.0, (payload.egtCelsius - 835.0) / 130.0))
    vib_stress = max(0.0, min(1.0, (payload.vibrationMmS - 1.4) / 4.0))
    oil_stress = max(0.0, min(1.0, (54.0 - payload.oilPressurePsi) / 24.0))
    rpm_stress = max(0.0, min(1.0, (payload.coreRpmPct - 93.0) / 7.0))
    cycle_stress = max(0.0, min(1.0, payload.totalCycles / 2600.0))
    bleed_stress = max(0.0, min(1.0, abs(47.0 - payload.bleedAirPsi) / 14.0))

    weighted_risk = (
        egt_stress * 0.31
        + vib_stress * 0.27
        + oil_stress * 0.18
        + rpm_stress * 0.10
        + cycle_stress * 0.09
        + bleed_stress * 0.05
    )

    failure_prob = round(max(0.03, min(0.97, weighted_risk)), 2)
    estimated_rul_cycles = max(8, round((1.0 - failure_prob) * 380))
    estimated_rul_hours = round(estimated_rul_cycles * 2.4)
    health_score = max(25, min(99, round((1.0 - failure_prob * 0.85) * 100)))

    risk_level = "nominal"
    recommendation = "Continue standard line operations and routine scheduled telemetry sync."
    if failure_prob >= 0.70:
        risk_level = "critical"
        recommendation = "Immediate AOG advisory: schedule borescope & hydraulic/bearing inspection prior to next departure."
    elif failure_prob >= 0.35:
        risk_level = "watch"
        recommendation = "Elevated degradation rate: queue targeted component diagnostic on next overnight maintenance window."

    feature_contributions = sorted(
        [
            {"feature": "Exhaust Gas Temp (EGT)", "impact": round(egt_stress * 100), "value": f"{payload.egtCelsius} °C"},
            {"feature": "Fan / Bearing Vibration", "impact": round(vib_stress * 100), "value": f"{payload.vibrationMmS} mm/s"},
            {"feature": "Oil System Pressure", "impact": round(oil_stress * 100), "value": f"{payload.oilPressurePsi} PSI"},
            {"feature": "Core Rotor Speed (N2)", "impact": round(rpm_stress * 100), "value": f"{payload.coreRpmPct}%"},
            {"feature": "Cumulative Flight Cycles", "impact": round(cycle_stress * 100), "value": f"{payload.totalCycles}"},
        ],
        key=lambda x: x["impact"],
        reverse=True,
    )

    return {
        "aircraftId": payload.aircraftId,
        "failureProbability": failure_prob,
        "failurePredicted": failure_prob >= 0.5,
        "estimatedRulCycles": estimated_rul_cycles,
        "estimatedRulHours": estimated_rul_hours,
        "confidencePct": round(84 + (1.0 - abs(0.5 - failure_prob)) * 10),
        "healthScore": health_score,
        "riskLevel": risk_level,
        "recommendation": recommendation,
        "featureContributions": feature_contributions,
        "modelVersion": "air-power-fastapi-v1.0",
    }
