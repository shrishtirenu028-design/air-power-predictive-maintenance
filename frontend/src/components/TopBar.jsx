import React from 'react';
import { Bell, RefreshCw, Search, Radio } from 'lucide-react';

const TAB_TITLES = {
  overview: {
    eyebrow: 'Fleet Airworthiness Brief',
    title: 'Executive Operations Overview',
  },
  fleet: {
    eyebrow: 'Tail-Level Telemetry',
    title: 'Fleet Condition & Sensor Ledger',
  },
  predict: {
    eyebrow: 'Prognostic Engine',
    title: 'Failure Prediction & RUL Studio',
  },
  alerts: {
    eyebrow: 'Dispatch Advisory',
    title: 'Maintenance Alerts & Triage',
  },
  api: {
    eyebrow: 'System Architecture',
    title: 'FastAPI Integration Contract',
  },
};

export default function TopBar({
  activeTab,
  searchQuery,
  onSearchChange,
  backendConnected,
  openAlertCount,
  onOpenAlerts,
  onRefresh,
  isRefreshing,
}) {
  const meta = TAB_TITLES[activeTab] || TAB_TITLES.overview;

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[#E3DDD0] bg-[#FAF8F4]/90 px-6 py-4 backdrop-blur-md">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9E7B42]">
          {meta.eyebrow}
        </p>
        <h2 className="font-display text-2xl font-semibold tracking-tight text-[#181715] sm:text-[26px]">
          {meta.title}
        </h2>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {/* Refined Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8F897E]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter by tail or model..."
            className="w-48 rounded-lg border border-[#DFD8C8] bg-[#FCFBF8] py-2 pl-8 pr-3 text-xs text-[#181715] placeholder-[#9C968B] transition focus:border-[#9E7B42] focus:outline-none focus:ring-1 focus:ring-[#9E7B42]/40 sm:w-56"
          />
        </div>

        {/* Backend Status Pill */}
        <div
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium ${
            backendConnected
              ? 'border-[#CBE2D7] bg-[#EDF5F1] text-[#235D4B]'
              : 'border-[#E5DEC9] bg-[#FBF8F0] text-[#7D6031]'
          }`}
        >
          <Radio className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">
            {backendConnected ? 'API Live' : 'Demo Telemetry'}
          </span>
        </div>

        {/* Sync Button */}
        <button
          onClick={onRefresh}
          className="flex items-center gap-1.5 rounded-lg border border-[#DFD8C8] bg-[#FCFBF8] px-3 py-2 text-xs font-medium text-[#3B3934] transition hover:border-[#C6A467] hover:text-[#181715]"
          title="Sync telemetry"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-[#9E7B42]' : ''}`}
          />
          <span className="hidden md:inline">Sync</span>
        </button>

        {/* Alerts Shortcut */}
        <button
          onClick={onOpenAlerts}
          className="relative flex items-center justify-center rounded-lg border border-[#DFD8C8] bg-[#FCFBF8] p-2 text-[#181715] transition hover:border-[#C6A467]"
          title="View maintenance alerts"
        >
          <Bell className="h-4 w-4" />
          {openAlertCount > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#962D28] px-1 font-mono text-[10px] font-semibold text-[#FCFBF8]">
              {openAlertCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
