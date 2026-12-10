import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  LineChart,
  Line,
} from 'recharts';
import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  Cpu,
  Gauge,
  PlaneTakeoff,
} from 'lucide-react';
import StatusBadge from './StatusBadge';

const LUXURY_TOOLTIP_STYLE = {
  backgroundColor: '#FCFBF8',
  borderColor: '#DFD8C8',
  borderRadius: '0.5rem',
  color: '#181715',
  fontSize: '12px',
  boxShadow: '0 4px 16px rgba(24, 23, 21, 0.08)',
};

export default function OverviewDashboard({
  fleet,
  analytics,
  alerts,
  onSelectAircraft,
  onNavigateTab,
}) {
  const [selectedChartAircraftId, setSelectedChartAircraftId] = useState(
    fleet[0]?.id || 'AP-737-01'
  );

  const activeAircraft =
    fleet.find((a) => a.id === selectedChartAircraftId) || fleet[0];

  const totalAircraft = fleet.length;
  const criticalCount = fleet.filter((a) => a.status === 'critical').length;
  const watchCount = fleet.filter((a) => a.status === 'watch').length;
  const avgRulCycles = Math.round(
    fleet.reduce((acc, a) => acc + a.rulCycles, 0) / Math.max(1, totalAircraft)
  );
  const avgHealth = Math.round(
    fleet.reduce((acc, a) => acc + a.healthScore, 0) / Math.max(1, totalAircraft)
  );
  const availabilityPct = (
    ((totalAircraft - criticalCount * 0.5) / Math.max(1, totalAircraft)) *
    100
  ).toFixed(1);

  const openAlerts = alerts.filter((a) => a.status === 'open');

  const fleetRulComparison = fleet.map((a) => ({
    name: a.tailNumber,
    id: a.id,
    rulCycles: a.rulCycles,
    healthScore: a.healthScore,
  }));

  return (
    <div className="space-y-6">
      {/* Executive KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-5 shadow-[0_1px_2px_rgba(24,23,21,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D776D]">
              Fleet Availability
            </span>
            <PlaneTakeoff className="h-4 w-4 text-[#235D4B]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="font-mono text-3xl font-semibold tabular-nums text-[#181715]">
              {availabilityPct}%
            </span>
            <span className="text-xs font-medium text-[#235D4B]">+4.2% vs baseline</span>
          </div>
          <div className="mt-3 border-t border-[#EFEAE0] pt-2.5 text-xs text-[#6E685E]">
            {totalAircraft} active airframes across 5 hubs
          </div>
        </div>

        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-5 shadow-[0_1px_2px_rgba(24,23,21,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D776D]">
              Mean Fleet RUL
            </span>
            <Clock className="h-4 w-4 text-[#9E7B42]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold tabular-nums text-[#181715]">
              {avgRulCycles}
            </span>
            <span className="text-xs font-medium text-[#7D776D]">flight cycles</span>
          </div>
          <div className="mt-3 border-t border-[#EFEAE0] pt-2.5 text-xs text-[#6E685E]">
            Avg health index:{' '}
            <span className="font-mono font-semibold text-[#7D6031]">{avgHealth}/100</span>
          </div>
        </div>

        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-5 shadow-[0_1px_2px_rgba(24,23,21,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D776D]">
              Critical Risks
            </span>
            <AlertTriangle className="h-4 w-4 text-[#962D28]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="font-mono text-3xl font-semibold tabular-nums text-[#962D28]">
              {criticalCount}
            </span>
            <span className="text-xs font-medium text-[#9A631A]">
              + {watchCount} on watch
            </span>
          </div>
          <div className="mt-3 border-t border-[#EFEAE0] pt-2.5 text-xs text-[#6E685E]">
            {openAlerts.length} open predictive dispatches
          </div>
        </div>

        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-5 shadow-[0_1px_2px_rgba(24,23,21,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D776D]">
              ML Early-Catch Rate
            </span>
            <Cpu className="h-4 w-4 text-[#181715]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="font-mono text-3xl font-semibold tabular-nums text-[#181715]">
              91.4%
            </span>
            <span className="text-xs font-medium text-[#235D4B]">Unplanned −68%</span>
          </div>
          <div className="mt-3 border-t border-[#EFEAE0] pt-2.5 text-xs text-[#6E685E]">
            Scikit-learn failure & RUL model
          </div>
        </div>
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Left 2 Cols: Selected Aircraft Sensor & RUL Degradation */}
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(24,23,21,0.03)] xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#181715]">
                RUL & Exhaust Gas Temperature Trajectory
              </h3>
              <p className="text-xs text-[#7D776D]">
                Thermal stress (°C) plotted against Remaining Useful Life (cycles)
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {fleet.map((ac) => (
                <button
                  key={ac.id}
                  onClick={() => setSelectedChartAircraftId(ac.id)}
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition ${
                    activeAircraft?.id === ac.id
                      ? 'bg-[#181715] text-[#FCFBF8]'
                      : 'border border-[#DFD8C8] bg-[#F5F2EC] text-[#635E55] hover:border-[#C6A467] hover:text-[#181715]'
                  }`}
                >
                  {ac.tailNumber}
                </button>
              ))}
            </div>
          </div>

          {activeAircraft && (
            <>
              <div className="mt-4 flex flex-wrap items-center gap-5 rounded-lg border border-[#EAE4D7] bg-[#F5F2EC]/70 px-4 py-2.5 text-xs">
                <div>
                  <span className="text-[#7D776D]">Airframe: </span>
                  <span className="font-semibold text-[#181715]">
                    {activeAircraft.aircraftModel}
                  </span>
                </div>
                <div>
                  <span className="text-[#7D776D]">Remaining Life: </span>
                  <span className="font-mono font-semibold text-[#7D6031]">
                    {activeAircraft.rulCycles} cycles
                  </span>
                </div>
                <div>
                  <span className="text-[#7D776D]">Failure Risk: </span>
                  <span className="font-mono font-semibold text-[#962D28]">
                    {Math.round(activeAircraft.failureProbability * 100)}%
                  </span>
                </div>
                <div className="ml-auto">
                  <StatusBadge status={activeAircraft.status} />
                </div>
              </div>

              <div className="mt-5 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activeAircraft.telemetryTrend}>
                    <defs>
                      <linearGradient id="egtLuxGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#962D28" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="#962D28" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="rulLuxGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#9E7B42" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#9E7B42" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EAE4D7" />
                    <XAxis
                      dataKey="cycle"
                      stroke="#8F897E"
                      tick={{ fontSize: 11, fill: '#6E685E' }}
                      tickFormatter={(v) => `C${v}`}
                    />
                    <YAxis
                      yAxisId="left"
                      stroke="#962D28"
                      tick={{ fontSize: 11, fill: '#962D28' }}
                      domain={['auto', 'auto']}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      stroke="#9E7B42"
                      tick={{ fontSize: 11, fill: '#7D6031' }}
                    />
                    <Tooltip contentStyle={LUXURY_TOOLTIP_STYLE} />
                    <ReferenceLine
                      yAxisId="right"
                      y={40}
                      stroke="#9A631A"
                      strokeDasharray="4 4"
                      label={{ value: 'Inspection Floor (40)', fill: '#9A631A', fontSize: 10 }}
                    />
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="egt"
                      name="EGT (°C)"
                      stroke="#962D28"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#egtLuxGrad)"
                    />
                    <Area
                      yAxisId="right"
                      type="monotone"
                      dataKey="rul"
                      name="RUL (Cycles)"
                      stroke="#9E7B42"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#rulLuxGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </div>

        {/* Right Col: Fleet RUL Bar Comparison */}
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(24,23,21,0.03)]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#181715]">
                Fleet RUL Reserve
              </h3>
              <p className="text-xs text-[#7D776D]">Estimated cycles by tail</p>
            </div>
            <Gauge className="h-4 w-4 text-[#9E7B42]" />
          </div>
          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fleetRulComparison} layout="vertical" margin={{ left: 4, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE4D7" horizontal={false} />
                <XAxis type="number" stroke="#8F897E" tick={{ fontSize: 11, fill: '#6E685E' }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  stroke="#6E685E"
                  tick={{ fontSize: 11, fontFamily: 'IBM Plex Mono', fill: '#181715' }}
                  width={62}
                />
                <Tooltip contentStyle={LUXURY_TOOLTIP_STYLE} />
                <Bar dataKey="rulCycles" name="RUL Cycles" fill="#223536" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(24,23,21,0.03)]">
          <h3 className="font-display text-xl font-semibold text-[#181715]">
            Unplanned Maintenance Reduction
          </h3>
          <p className="text-xs text-[#7D776D]">
            Early-predicted faults vs unscheduled AOG events (6 months)
          </p>
          <div className="mt-5 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE4D7" />
                <XAxis dataKey="month" stroke="#8F897E" tick={{ fontSize: 11, fill: '#6E685E' }} />
                <YAxis stroke="#8F897E" tick={{ fontSize: 11, fill: '#6E685E' }} />
                <Tooltip contentStyle={LUXURY_TOOLTIP_STYLE} />
                <Line
                  type="monotone"
                  dataKey="predictedCaught"
                  name="Predicted Before Failure"
                  stroke="#235D4B"
                  strokeWidth={2.25}
                  dot={{ r: 3, fill: '#235D4B' }}
                />
                <Line
                  type="monotone"
                  dataKey="unplannedEvents"
                  name="Unplanned Faults"
                  stroke="#962D28"
                  strokeWidth={2.25}
                  dot={{ r: 3, fill: '#962D28' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Dispatches */}
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(24,23,21,0.03)]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#181715]">
                Priority Maintenance Advisories
              </h3>
              <p className="text-xs text-[#7D776D]">Immediate actions flagged by ML diagnostics</p>
            </div>
            <button
              onClick={() => onNavigateTab('alerts')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7D6031] transition hover:text-[#181715]"
            >
              Open ledger <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {alerts.slice(0, 3).map((alert) => (
              <div
                key={alert.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-[#EAE4D7] bg-[#F5F2EC]/60 p-3.5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#7D6031]">
                      {alert.tailNumber}
                    </span>
                    <StatusBadge status={alert.severity} />
                    <span className="text-[11px] text-[#7D776D]">{alert.subsystem}</span>
                  </div>
                  <p className="mt-1 truncate text-sm font-medium text-[#181715]">{alert.title}</p>
                  <p className="mt-0.5 text-xs text-[#6E685E]">{alert.predictedFailureWindow}</p>
                </div>
                <button
                  onClick={() => {
                    const match = fleet.find((f) => f.id === alert.aircraftId);
                    if (match) onSelectAircraft(match);
                  }}
                  className="shrink-0 rounded-md border border-[#DFD8C8] bg-[#FCFBF8] px-3 py-1.5 text-xs font-medium text-[#181715] transition hover:border-[#9E7B42]"
                >
                  Inspect
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
