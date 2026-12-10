import React, { useState } from 'react';
import { BellRing, Check, CheckCheck, Clock, ShieldAlert } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function AlertsCenter({ alerts, onUpdateAlertStatus, onInspectAircraft }) {
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = alerts.filter((a) => {
    const matchSeverity = severityFilter === 'all' || a.severity === severityFilter;
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchSeverity && matchStatus;
  });

  const counts = {
    open: alerts.filter((a) => a.status === 'open').length,
    critical: alerts.filter((a) => a.severity === 'critical' && a.status !== 'resolved').length,
    acknowledged: alerts.filter((a) => a.status === 'acknowledged').length,
    resolved: alerts.filter((a) => a.status === 'resolved').length,
  };

  return (
    <div className="space-y-6">
      {/* Alert Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-4 shadow-[0_1px_2px_rgba(24,23,21,0.03)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D776D]">
            Open Advisories
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-[#962D28]">
            {counts.open}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-4 shadow-[0_1px_2px_rgba(24,23,21,0.03)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D776D]">
            Active Critical
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-[#9A631A]">
            {counts.critical}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-4 shadow-[0_1px_2px_rgba(24,23,21,0.03)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D776D]">
            Acknowledged
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-[#7D6031]">
            {counts.acknowledged}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-4 shadow-[0_1px_2px_rgba(24,23,21,0.03)]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D776D]">
            Resolved
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-[#235D4B]">
            {counts.resolved}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7D776D]">
            Severity
          </span>
          {['all', 'critical', 'warning', 'advisory'].map((sev) => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                severityFilter === sev
                  ? 'bg-[#181715] text-[#FCFBF8]'
                  : 'border border-[#DFD8C8] bg-[#F5F2EC] text-[#635E55] hover:border-[#C6A467] hover:text-[#181715]'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7D776D]">
            Status
          </span>
          {['all', 'open', 'acknowledged', 'resolved'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                statusFilter === st
                  ? 'bg-[#181715] text-[#FCFBF8]'
                  : 'border border-[#DFD8C8] bg-[#F5F2EC] text-[#635E55] hover:border-[#C6A467] hover:text-[#181715]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Alert Cards */}
      <div className="space-y-4">
        {filtered.map((alert) => (
          <div
            key={alert.id}
            className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-5 shadow-[0_1px_2px_rgba(24,23,21,0.03)] transition hover:border-[#C6A467]/70"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#7D776D]">
                    {alert.id}
                  </span>
                  <button
                    onClick={() => onInspectAircraft(alert.aircraftId)}
                    className="rounded border border-[#DFD8C8] bg-[#F5F2EC] px-2 py-0.5 font-mono text-xs font-semibold text-[#7D6031] transition hover:border-[#9E7B42] hover:text-[#181715]"
                  >
                    {alert.tailNumber} ({alert.aircraftId})
                  </button>
                  <StatusBadge status={alert.severity} />
                  <StatusBadge status={alert.status} />
                </div>

                <h4 className="text-base font-semibold text-[#181715]">{alert.title}</h4>

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#635E55]">
                  <span className="inline-flex items-center gap-1">
                    <ShieldAlert className="h-3.5 w-3.5 text-[#9A631A]" />
                    Subsystem: <strong className="text-[#181715]">{alert.subsystem}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#9E7B42]" />
                    Window: <strong className="text-[#181715]">{alert.predictedFailureWindow}</strong>
                  </span>
                  <span className="font-mono">Conf: {alert.confidence}%</span>
                  <span>{alert.timestamp}</span>
                </div>

                <p className="pt-0.5 text-xs text-[#4A463F]">
                  <span className="font-semibold text-[#181715]">Action: </span>
                  {alert.recommendedAction}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {alert.status === 'open' && (
                  <button
                    onClick={() => onUpdateAlertStatus(alert.id, 'acknowledged')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAD6B5] bg-[#FBF4E8] px-3 py-2 text-xs font-semibold text-[#9A631A] transition hover:bg-[#F5E7CE]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Acknowledge
                  </button>
                )}
                {alert.status !== 'resolved' && (
                  <button
                    onClick={() => onUpdateAlertStatus(alert.id, 'resolved')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBE2D7] bg-[#EDF5F1] px-3 py-2 text-xs font-semibold text-[#235D4B] transition hover:bg-[#DFECE5]"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Resolve
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] py-12 text-center">
            <BellRing className="h-8 w-8 text-[#9E7B42]" />
            <p className="mt-2 text-sm font-medium text-[#3B3934]">
              No maintenance advisories match the selected filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
