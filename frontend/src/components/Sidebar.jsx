import React from 'react';
import {
  LayoutDashboard,
  Plane,
  Activity,
  BellRing,
  PlugZap,
  Compass,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
  { id: 'fleet', label: 'Fleet Telemetry', icon: Plane },
  { id: 'predict', label: 'Failure & RUL Studio', icon: Activity },
  { id: 'alerts', label: 'Maintenance Ledger', icon: BellRing },
  { id: 'api', label: 'API Integration', icon: PlugZap },
];

export default function Sidebar({ activeTab, onSelectTab, openAlertCount, backendConnected }) {
  return (
    <aside className="flex w-full flex-col border-b border-[#2C2A26] bg-[#161615] text-[#EDE9E0] lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
      {/* Atelier Brand Crest */}
      <div className="flex items-center gap-3.5 border-b border-[#292723] px-6 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C6A467]/40 bg-[#22201D]">
          <Plane className="h-4 w-4 text-[#C6A467]" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-semibold leading-none tracking-tight text-[#FCFBF8]">
            Air Power
          </h1>
          <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#C6A467]">
            Flight Diagnostics
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="px-4 pt-5 lg:px-3">
        <p className="mb-2 hidden px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#78736A] lg:block">
          Operations Suite
        </p>
        <nav className="flex gap-1 overflow-x-auto pb-3 lg:flex-col lg:overflow-visible lg:pb-0">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`group relative flex shrink-0 items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-[13px] font-medium transition-all ${
                  isActive
                    ? 'bg-[#23211E] text-[#FCFBF8] ring-1 ring-[#C6A467]/35'
                    : 'text-[#9E988E] hover:bg-[#1E1D1A] hover:text-[#ECE7DC]'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-2 bottom-2 hidden w-[2px] rounded-r bg-[#C6A467] lg:block" />
                )}
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      isActive ? 'text-[#C6A467]' : 'text-[#7A756C] group-hover:text-[#C6A467]/80'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'alerts' && openAlertCount > 0 && (
                  <span className="rounded-full border border-[#C6A467]/40 bg-[#C6A467]/15 px-2 py-0.5 font-mono text-[11px] font-medium text-[#D9BE89]">
                    {openAlertCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Telemetry Status Card */}
      <div className="mt-auto hidden border-t border-[#292723] p-4 lg:block">
        <div className="rounded-lg border border-[#2C2A25] bg-[#1C1B19] p-3.5">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C6A467]">
            <Compass className="h-3.5 w-3.5" />
            <span>Link Status</span>
          </div>
          <div className="mt-2.5 flex items-center gap-2 text-xs text-[#E5E0D5]">
            <span
              className={`h-2 w-2 rounded-full ${
                backendConnected ? 'bg-[#4E9F82]' : 'bg-[#C6A467]'
              }`}
            />
            <span>{backendConnected ? 'FastAPI Live Feed' : 'Simulated Telemetry'}</span>
          </div>
          <p className="mt-2 font-mono text-[11px] text-[#7D776D]">
            branch · feature/frontend
          </p>
        </div>
      </div>
    </aside>
  );
}
