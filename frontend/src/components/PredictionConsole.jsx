import React, { useEffect, useState } from 'react';
import { Activity, AlertCircle, CheckCircle2, Cpu, RotateCcw } from 'lucide-react';
import { predictAircraftFailure } from '../services/api';
import StatusBadge from './StatusBadge';

export default function PredictionConsole({ fleet, presetAircraft }) {
  const defaultAc = presetAircraft || fleet[0];

  const [form, setForm] = useState({
    aircraftId: defaultAc?.id || 'AP-737-01',
    egtCelsius: defaultAc?.sensors.egtCelsius ?? 942,
    vibrationMmS: defaultAc?.sensors.vibrationMmS ?? 4.8,
    oilPressurePsi: defaultAc?.sensors.oilPressurePsi ?? 38,
    coreRpmPct: defaultAc?.sensors.coreRpmPct ?? 98.4,
    bleedAirPsi: defaultAc?.sensors.bleedAirPsi ?? 42,
    totalCycles: defaultAc?.totalCycles ?? 1842,
  });

  const [result, setResult] = useState(null);
  const [source, setSource] = useState('simulation');
  const [loading, setLoading] = useState(false);

  const loadAircraftPreset = (aircraftId) => {
    const match = fleet.find((f) => f.id === aircraftId);
    if (!match) return;
    setForm({
      aircraftId: match.id,
      egtCelsius: match.sensors.egtCelsius,
      vibrationMmS: match.sensors.vibrationMmS,
      oilPressurePsi: match.sensors.oilPressurePsi,
      coreRpmPct: match.sensors.coreRpmPct,
      bleedAirPsi: match.sensors.bleedAirPsi,
      totalCycles: match.totalCycles,
    });
  };

  useEffect(() => {
    if (presetAircraft) {
      loadAircraftPreset(presetAircraft.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetAircraft]);

  const handleRunPrediction = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    const res = await predictAircraftFailure(form);
    setResult(res.data);
    setSource(res.source);
    setLoading(false);
  };

  useEffect(() => {
    handleRunPrediction();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sliders = [
    {
      key: 'egtCelsius',
      label: 'Exhaust Gas Temperature (EGT)',
      unit: '°C',
      min: 810,
      max: 980,
      step: 1,
    },
    {
      key: 'vibrationMmS',
      label: 'Fan / Bearing Vibration',
      unit: 'mm/s',
      min: 0.8,
      max: 6.0,
      step: 0.1,
    },
    {
      key: 'oilPressurePsi',
      label: 'Lubrication Oil Pressure',
      unit: 'PSI',
      min: 28,
      max: 60,
      step: 1,
    },
    {
      key: 'coreRpmPct',
      label: 'Core Rotor Speed (N2)',
      unit: '%',
      min: 90,
      max: 101,
      step: 0.1,
    },
    {
      key: 'bleedAirPsi',
      label: 'Bleed Air Pressure',
      unit: 'PSI',
      min: 32,
      max: 55,
      step: 1,
    },
    {
      key: 'totalCycles',
      label: 'Cumulative Flight Cycles',
      unit: 'cyc',
      min: 200,
      max: 3000,
      step: 10,
    },
  ];

  const probPct = result ? Math.round(result.failureProbability * 100) : 0;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left: Sensor Input Vector Form */}
      <form
        onSubmit={handleRunPrediction}
        className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(24,23,21,0.03)] xl:col-span-5"
      >
        <div className="flex items-center justify-between border-b border-[#EAE4D7] pb-4">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#181715]">
              Sensor Telemetry Vector
            </h3>
            <p className="text-xs text-[#7D776D]">
              Calibrate live parameters or load an airframe snapshot
            </p>
          </div>
          <button
            type="button"
            onClick={() => loadAircraftPreset(form.aircraftId)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#DFD8C8] bg-[#F5F2EC] px-2.5 py-1.5 text-xs font-medium text-[#3B3934] hover:border-[#9E7B42] hover:text-[#181715]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>

        <div className="mt-4">
          <label className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#635E55]">
            Airframe Profile
          </label>
          <select
            value={form.aircraftId}
            onChange={(e) => loadAircraftPreset(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#DFD8C8] bg-[#F5F2EC]/60 px-3 py-2.5 text-sm font-medium text-[#181715] focus:border-[#9E7B42] focus:outline-none"
          >
            {fleet.map((ac) => (
              <option key={ac.id} value={ac.id}>
                {ac.tailNumber} — {ac.aircraftModel} ({ac.status.toUpperCase()})
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5 space-y-4">
          {sliders.map((s) => (
            <div key={s.key}>
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-[#3B3934]">{s.label}</label>
                <span className="font-mono font-semibold text-[#7D6031]">
                  {form[s.key]} {s.unit}
                </span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={form[s.key]}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, [s.key]: Number(e.target.value) }))
                }
                className="luxury-slider mt-2 w-full"
              />
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#181715] px-4 py-2.5 text-sm font-medium text-[#FCFBF8] transition hover:bg-[#2C2A26] disabled:opacity-60"
        >
          <Cpu className="h-4 w-4 text-[#C6A467]" />
          {loading ? 'Evaluating Model...' : 'Predict Failure & Estimate RUL'}
        </button>
      </form>

      {/* Right: Prediction Output & Explainability */}
      <div className="space-y-6 xl:col-span-7">
        {result && (
          <>
            <div className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(24,23,21,0.03)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#9E7B42]" />
                  <h3 className="font-display text-xl font-semibold text-[#181715]">
                    Prognostic Assessment ({result.aircraftId})
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md border border-[#EAE4D7] bg-[#F5F2EC] px-2.5 py-1 font-mono text-[11px] text-[#635E55]">
                    {source === 'fastapi' ? 'FastAPI /predict' : result.modelVersion}
                  </span>
                  <StatusBadge status={result.riskLevel} />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[#EAE4D7] bg-[#F5F2EC]/60 p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7D776D]">
                    Failure Probability
                  </div>
                  <div
                    className={`mt-2 font-mono text-3xl font-semibold ${
                      probPct >= 70
                        ? 'text-[#962D28]'
                        : probPct >= 35
                        ? 'text-[#9A631A]'
                        : 'text-[#235D4B]'
                    }`}
                  >
                    {probPct}%
                  </div>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#E5DFD3]">
                    <div
                      className={`h-full rounded-full transition-all ${
                        probPct >= 70
                          ? 'bg-[#962D28]'
                          : probPct >= 35
                          ? 'bg-[#B57C2E]'
                          : 'bg-[#235D4B]'
                      }`}
                      style={{ width: `${probPct}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#EAE4D7] bg-[#F5F2EC]/60 p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7D776D]">
                    Estimated RUL
                  </div>
                  <div className="mt-2 font-mono text-3xl font-semibold text-[#181715]">
                    {result.estimatedRulCycles}
                    <span className="ml-1.5 text-xs font-normal text-[#7D776D]">cycles</span>
                  </div>
                  <div className="mt-1 font-mono text-xs text-[#7D6031]">
                    ~{result.estimatedRulHours} flight hours
                  </div>
                </div>

                <div className="rounded-xl border border-[#EAE4D7] bg-[#F5F2EC]/60 p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7D776D]">
                    Health & Confidence
                  </div>
                  <div className="mt-2 font-mono text-3xl font-semibold text-[#181715]">
                    {result.healthScore}
                    <span className="ml-1 text-xs font-normal text-[#7D776D]">/100</span>
                  </div>
                  <div className="mt-1 font-mono text-xs text-[#235D4B]">
                    {result.confidencePct}% confidence
                  </div>
                </div>
              </div>

              {/* Recommendation Banner */}
              <div
                className={`mt-5 flex items-start gap-3 rounded-xl border p-4 text-sm ${
                  result.riskLevel === 'critical'
                    ? 'border-[#E8C5C3] bg-[#FBEEED] text-[#6B1F1B]'
                    : result.riskLevel === 'watch'
                    ? 'border-[#EAD6B5] bg-[#FBF4E8] text-[#704610]'
                    : 'border-[#CBE2D7] bg-[#EDF5F1] text-[#1C4A3C]'
                }`}
              >
                {result.riskLevel === 'nominal' ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#235D4B]" />
                ) : (
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#962D28]" />
                )}
                <div>
                  <div className="font-semibold">Engineering Dispatch Recommendation</div>
                  <p className="mt-0.5 text-xs opacity-90">{result.recommendation}</p>
                </div>
              </div>
            </div>

            {/* Feature Contribution Bars */}
            <div className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(24,23,21,0.03)]">
              <h4 className="font-display text-lg font-semibold text-[#181715]">
                Primary Sensor Risk Drivers
              </h4>
              <p className="text-xs text-[#7D776D]">
                Normalized telemetry stress contributing to failure risk
              </p>

              <div className="mt-4 space-y-3.5">
                {result.featureContributions.map((item) => (
                  <div key={item.feature}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#181715]">{item.feature}</span>
                      <span className="font-mono text-[#6E685E]">
                        {item.value} · <strong className="text-[#7D6031]">{item.impact}% stress</strong>
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#EAE4D7]">
                      <div
                        className={`h-full rounded-full ${
                          item.impact >= 70
                            ? 'bg-[#962D28]'
                            : item.impact >= 40
                            ? 'bg-[#B57C2E]'
                            : 'bg-[#223536]'
                        }`}
                        style={{ width: `${Math.max(4, item.impact)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
