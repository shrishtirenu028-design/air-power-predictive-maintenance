from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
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
    aircraft_id: int
    component_id: Optional[int] = None
    cycle_no: int = 100
    temperature: float
    pressure: float
    vibration: float
    rpm: float
    fuel_flow: float = 2400.0

FALLBACK_AIRCRAFT = [
    {"aircraft_id": 1, "registration_no": "VT-AP1", "model": "A320neo", "manufacturer": "Airbus", "manufacture_year": 2018, "total_flight_hours": 12450.50, "status": "ACTIVE"},
    {"aircraft_id": 2, "registration_no": "VT-AP2", "model": "B737-800", "manufacturer": "Boeing", "manufacture_year": 2015, "total_flight_hours": 25890.00, "status": "ACTIVE"},
    {"aircraft_id": 3, "registration_no": "VT-AP3", "model": "ATR 72-600", "manufacturer": "ATR", "manufacture_year": 2020, "total_flight_hours": 6320.75, "status": "IN_MAINTENANCE"},
]

FALLBACK_SENSORS = [
    {"reading_id": 1, "aircraft_id": 1, "component_id": 1, "recorded_at": "2026-12-01T10:00:00", "cycle_no": 101, "temperature": 642.5, "pressure": 47.2, "vibration": 0.85, "rpm": 8950, "fuel_flow": 2450},
    {"reading_id": 2, "aircraft_id": 1, "component_id": 1, "recorded_at": "2026-12-02T10:00:00", "cycle_no": 102, "temperature": 645.1, "pressure": 47.0, "vibration": 0.92, "rpm": 8940, "fuel_flow": 2470},
    {"reading_id": 3, "aircraft_id": 2, "component_id": 3, "recorded_at": "2026-12-01T12:00:00", "cycle_no": 305, "temperature": 668.3, "pressure": 46.1, "vibration": 1.45, "rpm": 8800, "fuel_flow": 2600},
    {"reading_id": 4, "aircraft_id": 3, "component_id": 4, "recorded_at": "2026-12-03T09:30:00", "cycle_no": 210, "temperature": 85.2, "pressure": 2950, "vibration": 0.40, "rpm": None, "fuel_flow": None},
]

FALLBACK_ALERTS = [
    {"alert_id": 1, "aircraft_id": 2, "prediction_id": 2, "severity": "HIGH", "message": "VT-AP2 Engine 1: failure risk 78%, approx 25 cycles bache hain", "is_resolved": False, "created_at": "2026-12-14T18:00:00"}
]

@app.get("/")
def root():
    return {"status": "online", "service": "Air Power Predictive Maintenance API", "version": "1.0.0"}

@app.get("/api/aircraft")
def get_all_aircraft():
    conn = get_db_connection()
    if conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM aircraft ORDER BY aircraft_id;")
            rows = cur.fetchall()
        conn.close()
        return rows
    return FALLBACK_AIRCRAFT

@app.get("/api/aircraft/{aircraft_id}/components")
def get_aircraft_components(aircraft_id: int):
    conn = get_db_connection()
    if conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM components WHERE aircraft_id = %s;", (aircraft_id,))
            rows = cur.fetchall()
        conn.close()
        return rows
    return [{"component_id": 1, "aircraft_id": aircraft_id, "name": "Engine 1", "component_type": "ENGINE"}]

@app.get("/api/sensors/{aircraft_id}")
def get_sensor_readings(aircraft_id: int):
    conn = get_db_connection()
    if conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT * FROM sensor_readings WHERE aircraft_id = %s ORDER BY recorded_at ASC;",
                (aircraft_id,)
            )
            rows = cur.fetchall()
        conn.close()
        return rows
    return [s for s in FALLBACK_SENSORS if s["aircraft_id"] == aircraft_id]

@app.get("/api/maintenance/{aircraft_id}")
def get_maintenance_history(aircraft_id: int):
    conn = get_db_connection()
    if conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT * FROM maintenance_history WHERE aircraft_id = %s ORDER BY maintenance_date DESC;",
                (aircraft_id,)
            )
            rows = cur.fetchall()
        conn.close()
        return rows
    return []

@app.get("/api/alerts")
def get_alerts(unresolved_only: bool = False):
    conn = get_db_connection()
    if conn:
        with conn.cursor() as cur:
            if unresolved_only:
                cur.execute("SELECT * FROM alerts WHERE is_resolved = FALSE ORDER BY created_at DESC;")
            else:
                cur.execute("SELECT * FROM alerts ORDER BY created_at DESC;")
            rows = cur.fetchall()
        conn.close()
        return rows
    return FALLBACK_ALERTS

@app.patch("/api/alerts/{alert_id}/resolve")
def resolve_alert(alert_id: int):
    conn = get_db_connection()
    if conn:
        with conn.cursor() as cur:
            cur.execute("UPDATE alerts SET is_resolved = TRUE WHERE alert_id = %s RETURNING *;", (alert_id,))
            updated = cur.fetchone()
            conn.commit()
        conn.close()
        if not updated:
            raise HTTPException(status_code=404, detail="Alert not found")
        return updated
    return {"alert_id": alert_id, "is_resolved": True}

@app.post("/api/predict")
def predict_failure(payload: PredictionRequest):
    temp_risk = max(0.0, (payload.temperature - 630.0) / 60.0)
    vib_risk = max(0.0, (payload.vibration - 0.8) / 1.0)
    failure_prob = round(min(0.99, max(0.02, (temp_risk * 0.5 + vib_risk * 0.5))), 4)
    predicted_rul = round(max(5.0, (1.0 - failure_prob) * 220.0), 2)

    severity = "LOW"
    if failure_prob >= 0.75:
        severity = "CRITICAL"
    elif failure_prob >= 0.50:
        severity = "HIGH"
    elif failure_prob >= 0.25:
        severity = "MEDIUM"

    result = {
        "aircraft_id": payload.aircraft_id,
        "component_id": payload.component_id,
        "failure_probability": failure_prob,
        "predicted_rul": predicted_rul,
        "risk_level": severity,
        "model_version": "v1.0-baseline",
        "predicted_at": datetime.utcnow().isoformat()
    }

    conn = get_db_connection()
    if conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO predictions (aircraft_id, component_id, failure_probability, predicted_rul, model_version)
                VALUES (%s, %s, %s, %s, %s) RETURNING prediction_id;
                """,
                (payload.aircraft_id, payload.component_id, failure_prob, predicted_rul, "v1.0-baseline")
            )
            pred_id = cur.fetchone()["prediction_id"]
            result["prediction_id"] = pred_id

            if severity in ("HIGH", "CRITICAL"):
                cur.execute(
                    """
                    INSERT INTO alerts (aircraft_id, prediction_id, severity, message)
                    VALUES (%s, %s, %s, %s);
                    """,
                    (
                        payload.aircraft_id,
                        pred_id,
                        severity,
                        f"Aircraft #{payload.aircraft_id}: failure risk {int(failure_prob*100)}%, approx {int(predicted_rul)} cycles bache hain"
                    )
                )
            conn.commit()
        conn.close()

    return result