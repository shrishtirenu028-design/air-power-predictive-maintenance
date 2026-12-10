import { INITIAL_FLEET, INITIAL_ALERTS, FLEET_MONTHLY_ANALYTICS } from '../data/mockTelemetry';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

async function requestWithFallback(endpoint, options, fallbackFn) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      ...options,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    return { data, source: 'fastapi' };
  } catch {
    return { data: fallbackFn(), source: 'simulation' };
  }
}

export async function checkBackendHealth() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1800);
    const res = await fetch(`${API_BASE_URL}/health`, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (res.ok) {
      return { connected: true, baseUrl: API_BASE_URL };
    }
  } catch {
    // FastAPI server not reachable yet; UI runs cleanly in demo telemetry mode
  }
  return { connected: false, baseUrl: API_BASE_URL };
}

export async function fetchFleetOverview() {
  return requestWithFallback('/fleet', { method: 'GET' }, () => ({
    fleet: INITIAL_FLEET,
    analytics: FLEET_MONTHLY_ANALYTICS,
  }));
}

export async function fetchAlerts() {
  return requestWithFallback('/alerts', { method: 'GET' }, () => INITIAL_ALERTS);
}

export async function updateAlertStatusApi(alertId, status) {
  return requestWithFallback(
    `/alerts/${alertId}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    },
    () => ({ id: alertId, status, updatedAt: new Date().toISOString() })
  );
}

/**
 * Predicts Failure Probability and Remaining Useful Life (RUL).
 * Connects to POST /api/v1/predict on FastAPI (Shrishti + Arpita's ML model).
 * Falls back to a calibrated multi-sensor risk estimator when offline.
 */
export async function predictAircraftFailure(payload) {
  return requestWithFallback(
    '/predict',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    () => simulateMlPrediction(payload)
  );
}

function simulateMlPrediction({
  aircraftId,
  egtCelsius,
  vibrationMmS,
  oilPressurePsi,
  coreRpmPct,
  totalCycles,
  bleedAirPsi,
}) {
  // Normalized stress factors matching typical C-MAPSS turbofan degradation weights
  const egtStress = Math.max(0, Math.min(1, (egtCelsius - 835) / 130));
  const vibStress = Math.max(0, Math.min(1, (vibrationMmS - 1.4) / 4.0));
  const oilStress = Math.max(0, Math.min(1, (54 - oilPressurePsi) / 24));
  const rpmStress = Math.max(0, Math.min(1, (coreRpmPct - 93) / 7));
  const cycleStress = Math.max(0, Math.min(1, totalCycles / 2600));
  const bleedStress = Math.max(0, Math.min(1, Math.abs(47 - bleedAirPsi) / 14));

  const weightedRisk =
    egtStress * 0.31 +
    vibStress * 0.27 +
    oilStress * 0.18 +
    rpmStress * 0.1 +
    cycleStress * 0.09 +
    bleedStress * 0.05;

  const failureProbability = Number(Math.max(0.03, Math.min(0.97, weightedRisk)).toFixed(2));
  const estimatedRulCycles = Math.max(8, Math.round((1 - failureProbability) * 380));
  const estimatedRulHours = Math.round(estimatedRulCycles * 2.4);
  const healthScore = Math.max(25, Math.min(99, Math.round((1 - failureProbability * 0.85) * 100)));

  let riskLevel = 'nominal';
  let recommendation = 'Continue standard line operations and routine scheduled telemetry sync.';
  if (failureProbability >= 0.7) {
    riskLevel = 'critical';
    recommendation =
      'Immediate AOG advisory: schedule borescope & hydraulic/bearing inspection prior to next departure.';
  } else if (failureProbability >= 0.35) {
    riskLevel = 'watch';
    recommendation =
      'Elevated degradation rate: queue targeted component diagnostic on next overnight maintenance window.';
  }

  const featureContributions = [
    { feature: 'Exhaust Gas Temp (EGT)', impact: Math.round(egtStress * 100), value: `${egtCelsius} °C` },
    { feature: 'Fan / Bearing Vibration', impact: Math.round(vibStress * 100), value: `${vibrationMmS} mm/s` },
    { feature: 'Oil System Pressure', impact: Math.round(oilStress * 100), value: `${oilPressurePsi} PSI` },
    { feature: 'Core Rotor Speed (N2)', impact: Math.round(rpmStress * 100), value: `${coreRpmPct}%` },
    { feature: 'Cumulative Flight Cycles', impact: Math.round(cycleStress * 100), value: `${totalCycles}` },
  ].sort((a, b) => b.impact - a.impact);

  return {
    aircraftId,
    failureProbability,
    failurePredicted: failureProbability >= 0.5,
    estimatedRulCycles,
    estimatedRulHours,
    confidencePct: Math.round(84 + (1 - Math.abs(0.5 - failureProbability)) * 10),
    healthScore,
    riskLevel,
    recommendation,
    featureContributions,
    modelVersion: 'rf-rul-cmapss-v1.2 (client-sim)',
  };
}
