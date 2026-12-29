
import joblib
import pandas as pd

model_bundle = joblib.load("aircraft_rul_model.pkl")

model = model_bundle["model"]
feature_columns = model_bundle["feature_columns"]
useful_sensors = model_bundle["useful_sensors"]

def predict_engine_rul(engine_data):

    engine_data = engine_data.sort_values("cycle").copy()

    for sensor in useful_sensors:

        engine_data[f"{sensor}_rolling_mean"] = (
            engine_data[sensor]
            .rolling(window=5, min_periods=1)
            .mean()
        )

        engine_data[f"{sensor}_rolling_std"] = (
            engine_data[sensor]
            .rolling(window=5, min_periods=1)
            .std()
            .fillna(0)
        )

    latest_data = engine_data.tail(1)

    X_input = latest_data[feature_columns]

    predicted_rul = float(model.predict(X_input)[0])

    if predicted_rul <= 30:
        risk = "High Risk"
    elif predicted_rul <= 60:
        risk = "Medium Risk"
    else:
        risk = "Low Risk"

    return {
        "predicted_RUL": round(predicted_rul, 2),
        "maintenance_risk": risk
    }
