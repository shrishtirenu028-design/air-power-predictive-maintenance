import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Activity,
  ChevronRight,
  Cpu,
  Flame,
  Gauge,
  MapPin,
  Wrench,
  X,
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

export default function FleetMonitor({
  fleet,
  selectedAircraft,
  onSelectAircraft,
  onSendToPredictor,
}) {
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredFleet = fleet.filter((ac) =>
    statusFilter === 'all' ? true : ac.status === statusFilter
  );

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {['all', 'critical', 'watch', 'nominal'].map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium capitalize transition ${
                statusFilter === filter
                  ? 'bg-[#181715] text-[#FCFBF8]'
                  : 'border border-[#DFD8C8] bg-[#FCFBF8] text-[#635E55] hover:border-[#C6A467] hover:text-[#181715]'
              }`}
            >
              {filter === 'all' ? `All Airframes (${fleet.length})` : filter}
            </button>
          ))}
        </div>
        <p className="text-xs text-[#7D776D]">
          Select an airframe to inspect engine telemetry, subsystem RUL, and technician logs.
        </p>
      </div>

      {/* Fleet Ledger Table */}
      <div className="overflow-hidden rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] shadow-[0_1px_2px_rgba(24,23,21,0.03)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E5DFD3] bg-[#F5F2EC]/80 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D776D]">
              <tr>
                <th className="px-5 py-3.5">Tail / Airframe</th>
                <th className="px-4 py-3.5">Condition</th>
                <th className="px-4 py-3.5">Health Index</th>
                <th className="px-4 py-3.5">Remaining Life</th>
                <th className="px-4 py-3.5">Failure Prob.</th>
                <th className="px-4 py-3.5">EGT / Vib</th>
                <th className="px-4 py-3.5">Base Hub</th>
                <th className="px-4 py-3.5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE0]">
              {filteredFleet.map((ac) => {
                const isSelected = selectedAircraft?.id === ac.id;
                const probPct = Math.round(ac.failureProbability * 100);
                return (
                  <tr
                    key={ac.id}
                    onClick={() => onSelectAircraft(ac)}
                    className={`cursor-pointer transition ${
                      isSelected ? 'bg-[#F3EDE1]' : 'hover:bg-[#F8F5EE]'
                    }`}
                  >
                    <td className="px-5 py-4">
                      <div className="font-mono text-xs font-semibold text-[#7D6031]">
                        {ac.tailNumber} · {ac.id}
                      </div>
                      <div className="mt-0.5 font-medium text-[#181715]">{ac.aircraftModel}</div>
                      <div className="text-xs text-[#7D776D]">{ac.engineType}</div>
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={ac.status} />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#EAE4D7]">
                          <div
                            className={`h-full rounded-full ${
                              ac.healthScore >= 85
                                ? 'bg-[#235D4B]'
                                : ac.healthScore >= 70
                                ? 'bg-[#B57C2E]'
                                : 'bg-[#962D28]'
                            }`}
                            style={{ width: `${ac.healthScore}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#181715]">
                          {ac.healthScore}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-mono text-xs">
                      <div className="font-semibold text-[#181715]">{ac.rulCycles} cycles</div>
                      <div className="text-[#7D776D]">~{ac.rulHours} hrs</div>
                    </td>
                    <td className="px-4 py-4 font-mono text-xs font-semibold">
                      <span
                        className={
                          probPct >= 70
                            ? 'text-[#962D28]'
                            : probPct >= 35
                            ? 'text-[#9A631A]'
                            : 'text-[#235D4B]'
                        }
                      >
                        {probPct}%
                      </span>
                    </td>
                    <td className="px-4 py-4 font-mono text-xs text-[#3B3934]">
                      <div>{ac.sensors.egtCelsius}°C</div>
                      <div className="text-[#7D776D]">{ac.sensors.vibrationMmS} mm/s</div>
                    </td>
                    <td className="px-4 py-4 text-xs text-[#635E55]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#9E7B42]" />
                        {ac.baseHub.split(' ')[0]}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <ChevronRight className="ml-auto h-4 w-4 text-[#8F897E]" />
                    </td>
                  </tr>
                );
              })}
              {filteredFleet.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-sm text-[#7D776D]">
                    No airframes match your current search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Aircraft Architectural Inspector */}
      {selectedAircraft && (
        <div className="rounded-xl border border-[#D8CEBA] bg-[#FCFBF8] p-6 shadow-[0_8px_24px_rgba(24,23,21,0.05)]">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EAE4D7] pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-sm font-semibold text-[#7D6031]">
                  {selectedAircraft.tailNumber}
                </span>
                <h3 className="font-display text-2xl font-semibold text-[#181715]">
                  {selectedAircraft.aircraftModel}
                </h3>
                <StatusBadge status={selectedAircraft.status} />
              </div>
              <p className="mt-1 text-xs text-[#6E685E]">
                Powerplant: {selectedAircraft.engineType} · Total Cycles:{' '}
                <span className="font-mono font-medium text-[#181715]">
                  {selectedAircraft.totalCycles}
                </span>{' '}
                · Flight Hours:{' '}
                <span className="font-mono font-medium text-[#181715]">
                  {selectedAircraft.flightHours}h
                </span>{' '}
                · Assessment:{' '}
                <span className="font-medium text-[#9A631A]">
                  {selectedAircraft.predictedIssue}
                </span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onSendToPredictor(selectedAircraft)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#181715] px-4 py-2 text-xs font-medium text-[#FCFBF8] transition hover:bg-[#2C2A26]"
              >
                <Cpu className="h-3.5 w-3.5 text-[#C6A467]" />
                Run ML Simulation
              </button>
              <button
                onClick={() => onSelectAircraft(null)}
                className="rounded-lg border border-[#DFD8C8] p-2 text-[#635E55] hover:border-[#9E7B42] hover:text-[#181715]"
                aria-label="Close inspector"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 6 Sensor Readout Tiles */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-lg border border-[#EAE4D7] bg-[#F5F2EC]/70 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#7D776D]">
                <Flame className="h-3.5 w-3.5 text-[#962D28]" /> EGT Temp
              </div>
              <div className="mt-1.5 font-mono text-lg font-semibold text-[#181715]">
                {selectedAircraft.sensors.egtCelsius}°C
              </div>
            </div>
            <div className="rounded-lg border border-[#EAE4D7] bg-[#F5F2EC]/70 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#7D776D]">
                <Activity className="h-3.5 w-3.5 text-[#9A631A]" /> Vibration
              </div>
              <div className="mt-1.5 font-mono text-lg font-semibold text-[#181715]">
                {selectedAircraft.sensors.vibrationMmS} mm/s
              </div>
            </div>
            <div className="rounded-lg border border-[#EAE4D7] bg-[#F5F2EC]/70 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#7D776D]">
                <Gauge className="h-3.5 w-3.5 text-[#9E7B42]" /> Oil Pressure
              </div>
              <div className="mt-1.5 font-mono text-lg font-semibold text-[#181715]">
                {selectedAircraft.sensors.oilPressurePsi} PSI
              </div>
            </div>
            <div className="rounded-lg border border-[#EAE4D7] bg-[#F5F2EC]/70 p-3.5">
              <div className="text-[11px] font-medium text-[#7D776D]">Core RPM (N2)</div>
              <div className="mt-1.5 font-mono text-lg font-semibold text-[#181715]">
                {selectedAircraft.sensors.coreRpmPct}%
              </div>
            </div>
            <div className="rounded-lg border border-[#EAE4D7] bg-[#F5F2EC]/70 p-3.5">
              <div className="text-[11px] font-medium text-[#7D776D]">Bleed Air</div>
              <div className="mt-1.5 font-mono text-lg font-semibold text-[#181715]">
                {selectedAircraft.sensors.bleedAirPsi} PSI
              </div>
            </div>
            <div className="rounded-lg border border-[#EAE4D7] bg-[#F5F2EC]/70 p-3.5">
              <div className="text-[11px] font-medium text-[#7D776D]">Fuel Flow</div>
              <div className="mt-1.5 font-mono text-lg font-semibold text-[#181715]">
                {selectedAircraft.sensors.fuelFlowKgH} kg/h
              </div>
            </div>
          </div>

          {/* Component RUL + Vibration Trend + Maintenance History */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="rounded-lg border border-[#EAE4D7] bg-[#F5F2EC]/50 p-4">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#635E55]">
                Subsystem RUL Breakdown
              </h4>
              <div className="mt-3.5 space-y-3">
                {selectedAircraft.components.map((comp) => (
                  <div key={comp.name}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#181715]">{comp.name}</span>
                      <span className="font-mono text-[#7D776D]">{comp.rulCycles} cyc</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E5DFD3]">
                        <div
                          className={`h-full rounded-full ${
                            comp.status === 'critical'
                              ? 'bg-[#962D28]'
                              : comp.status === 'watch'
                              ? 'bg-[#B57C2E]'
                              : 'bg-[#235D4B]'
                          }`}
                          style={{ width: `${comp.health}%` }}
                        />
                      </div>
                      <span className="w-8 text-right font-mono text-[11px] font-medium text-[#3B3934]">
                        {comp.health}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[#EAE4D7] bg-[#F5F2EC]/50 p-4">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#635E55]">
                Vibration vs Health Index
              </h4>
              <div className="mt-3 h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={selectedAircraft.telemetryTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5DFD3" />
                    <XAxis
                      dataKey="cycle"
                      stroke="#8F897E"
                      tick={{ fontSize: 10, fill: '#6E685E' }}
                      tickFormatter={(v) => `C${v}`}
                    />
                    <YAxis yAxisId="left" stroke="#9A631A" tick={{ fontSize: 10 }} />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      stroke="#235D4B"
                      tick={{ fontSize: 10 }}
                    />
                    <Tooltip contentStyle={LUXURY_TOOLTIP_STYLE} />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="vibration"
                      name="Vibration (mm/s)"
                      stroke="#9A631A"
                      strokeWidth={2}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="health"
                      name="Health (%)"
                      stroke="#235D4B"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-lg border border-[#EAE4D7] bg-[#F5F2EC]/50 p-4">
              <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#635E55]">
                <Wrench className="h-3.5 w-3.5 text-[#9E7B42]" />
                Maintenance Logbook
              </h4>
              <div className="mt-3 space-y-3">
                {selectedAircraft.maintenanceHistory.map((log, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-[#EAE4D7] bg-[#FCFBF8] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between font-mono text-[11px] text-[#7D6031]">
                      <span>{log.date}</span>
                      <span className="text-[#7D776D]">Tech: {log.technician}</span>
                    </div>
                    <div className="mt-1 font-semibold text-[#181715]">{log.type}</div>
                    <div className="mt-0.5 text-[#635E55]">{log.outcome}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
