-- =============================================
-- Air Power – Predictive Maintenance
-- Database Schema (PostgreSQL)
-- Owner: Jeetika (feature/database)
-- =============================================

-- Purani tables hata do (dobara run karne par error na aaye)
DROP TABLE IF EXISTS alerts, predictions, maintenance_history,
                     sensor_readings, components, aircraft CASCADE;

-- 1. Aircraft: har plane ki basic details
CREATE TABLE aircraft (
    aircraft_id        SERIAL PRIMARY KEY,
    registration_no    VARCHAR(20) UNIQUE NOT NULL,   -- e.g. VT-ABC
    model              VARCHAR(50) NOT NULL,          -- e.g. A320
    manufacturer       VARCHAR(50),
    manufacture_year   INT,
    total_flight_hours NUMERIC(10,2) DEFAULT 0,
    status             VARCHAR(20) DEFAULT 'ACTIVE'
                       CHECK (status IN ('ACTIVE','IN_MAINTENANCE','GROUNDED')),
    created_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Components: plane ke parts (engine, landing gear, etc.)
CREATE TABLE components (
    component_id        SERIAL PRIMARY KEY,
    aircraft_id         INT NOT NULL REFERENCES aircraft(aircraft_id) ON DELETE CASCADE,
    name                VARCHAR(50) NOT NULL,         -- e.g. Engine 1
    component_type      VARCHAR(30) NOT NULL,         -- e.g. ENGINE, HYDRAULIC
    serial_no           VARCHAR(50) UNIQUE,
    install_date        DATE,
    expected_life_hours NUMERIC(10,2)
);

-- 3. Sensor readings: ML model ka input data
CREATE TABLE sensor_readings (
    reading_id    BIGSERIAL PRIMARY KEY,
    aircraft_id   INT NOT NULL REFERENCES aircraft(aircraft_id) ON DELETE CASCADE,
    component_id  INT REFERENCES components(component_id) ON DELETE CASCADE,
    recorded_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    cycle_no      INT,                -- flight cycle number
    temperature   NUMERIC(8,2),       -- °C
    pressure      NUMERIC(8,2),       -- psi
    vibration     NUMERIC(8,3),       -- mm/s
    rpm           NUMERIC(10,2),
    fuel_flow     NUMERIC(8,2)        -- kg/h
);

-- 4. Maintenance history: kab kya repair hua
CREATE TABLE maintenance_history (
    maintenance_id   SERIAL PRIMARY KEY,
    aircraft_id      INT NOT NULL REFERENCES aircraft(aircraft_id) ON DELETE CASCADE,
    component_id     INT REFERENCES components(component_id) ON DELETE SET NULL,
    maintenance_date DATE NOT NULL,
    maintenance_type VARCHAR(20) NOT NULL
                     CHECK (maintenance_type IN ('SCHEDULED','UNSCHEDULED','PREDICTIVE')),
    description      TEXT,
    technician       VARCHAR(50),
    cost             NUMERIC(12,2)
);

-- 5. Predictions: ML model ka output
CREATE TABLE predictions (
    prediction_id       SERIAL PRIMARY KEY,
    aircraft_id         INT NOT NULL REFERENCES aircraft(aircraft_id) ON DELETE CASCADE,
    component_id        INT REFERENCES components(component_id) ON DELETE CASCADE,
    predicted_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    failure_probability NUMERIC(5,4) CHECK (failure_probability BETWEEN 0 AND 1),
    predicted_rul       NUMERIC(10,2),   -- Remaining Useful Life (cycles/hours)
    model_version       VARCHAR(20)
);

-- 6. Alerts: dashboard par dikhne wale warnings
CREATE TABLE alerts (
    alert_id      SERIAL PRIMARY KEY,
    aircraft_id   INT NOT NULL REFERENCES aircraft(aircraft_id) ON DELETE CASCADE,
    prediction_id INT REFERENCES predictions(prediction_id) ON DELETE SET NULL,
    severity      VARCHAR(10) NOT NULL CHECK (severity IN ('LOW','MEDIUM','HIGH','CRITICAL')),
    message       TEXT NOT NULL,
    is_resolved   BOOLEAN DEFAULT FALSE,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Fast search ke liye indexes
CREATE INDEX idx_sensor_aircraft_time ON sensor_readings(aircraft_id, recorded_at);
CREATE INDEX idx_pred_aircraft        ON predictions(aircraft_id);
CREATE INDEX idx_alerts_unresolved    ON alerts(is_resolved);