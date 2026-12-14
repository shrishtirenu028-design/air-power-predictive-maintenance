-- Testing ke liye sample data (schema.sql ke baad run karo)

INSERT INTO aircraft (registration_no, model, manufacturer, manufacture_year, total_flight_hours, status) VALUES
('VT-AP1', 'A320neo', 'Airbus', 2018, 12450.50, 'ACTIVE'),
('VT-AP2', 'B737-800', 'Boeing', 2015, 25890.00, 'ACTIVE'),
('VT-AP3', 'ATR 72-600', 'ATR', 2020, 6320.75, 'IN_MAINTENANCE');

INSERT INTO components (aircraft_id, name, component_type, serial_no, install_date, expected_life_hours) VALUES
(1, 'Engine 1', 'ENGINE', 'ENG-1001', '2018-05-10', 30000),
(1, 'Landing Gear', 'LANDING_GEAR', 'LG-2001', '2018-05-10', 20000),
(2, 'Engine 1', 'ENGINE', 'ENG-1002', '2015-03-22', 30000),
(3, 'Hydraulic Pump', 'HYDRAULIC', 'HYD-3001', '2020-08-15', 15000);

INSERT INTO sensor_readings (aircraft_id, component_id, recorded_at, cycle_no, temperature, pressure, vibration, rpm, fuel_flow) VALUES
(1, 1, '2026-12-01 10:00', 101, 642.5, 47.2, 0.85, 8950, 2450),
(1, 1, '2026-12-02 10:00', 102, 645.1, 47.0, 0.92, 8940, 2470),
(2, 3, '2026-12-01 12:00', 305, 668.3, 46.1, 1.45, 8800, 2600),
(3, 4, '2026-12-03 09:30', 210, 85.2, 2950, 0.40, NULL, NULL);

INSERT INTO maintenance_history (aircraft_id, component_id, maintenance_date, maintenance_type, description, technician, cost) VALUES
(1, 1, '2026-06-15', 'SCHEDULED', 'Routine engine inspection', 'R. Sharma', 150000),
(2, 3, '2026-09-20', 'UNSCHEDULED', 'High vibration – bearing replaced', 'A. Khan', 420000),
(3, 4, '2026-12-05', 'PREDICTIVE', 'Hydraulic pump seal replaced', 'P. Iyer', 85000);

INSERT INTO predictions (aircraft_id, component_id, failure_probability, predicted_rul, model_version) VALUES
(1, 1, 0.1200, 180, 'v1.0'),
(2, 3, 0.7800, 25, 'v1.0');

INSERT INTO alerts (aircraft_id, prediction_id, severity, message) VALUES
(2, 2, 'HIGH', 'VT-AP2 Engine 1: failure risk 78%, approx 25 cycles bache hain');