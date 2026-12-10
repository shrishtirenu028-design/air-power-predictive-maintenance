import React from 'react';
import { Database, Cpu, Server, RefreshCw, CheckCircle2, Info } from 'lucide-react';

const ENDPOINTS = [
  {
    method: 'GET',
    path: '/api/v1/health',
    purpose: 'FastAPI health check & ML model readiness',
    response: '{ "status": "ok", "model_loaded": true }',
  },
  {
    method: 'GET',
    path: '/api/v1/fleet',
    purpose: 'Fetch all aircraft telemetry, RUL & monthly analytics from PostgreSQL',
    response: '{ "fleet": [...], "analytics": [...] }',
  },
  {
    method: 'POST',
    path: '/api/v1/predict',
    purpose: 'Run Scikit-learn failure probability & RUL estimation from live sensor vector',
    response: '{ "failureProbability": 0.84, "estimatedRulCycles": 28, "riskLevel": "critical" }',
  },
  {
    method: 'GET',
    path: '/api/v1/alerts',
    purpose: 'List active predictive maintenance alerts ordered by severity',
    response: '[ { "id": "ALT-9042", "severity": "critical", "status": "open" } ]',
  },
  {
    method: 'PATCH',
    path: '/api/v1/alerts/{id}',
    purpose: 'Update alert status (acknowledged / resolved) in PostgreSQL',
    response: '{ "id": "ALT-9042", "status": "acknowledged" }',
  },
];

export default function ApiDocsPanel({ backendStatus, onTestConnection }) {
  return (
    <div className="space-y-6">
      {/* Architecture & Live Connection Card */}
      <div className="rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(24,23,21,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#181715]">
              System Integration Status
            </h3>
            <p className="mt-1 text-xs text-[#6E685E]">
              Configured endpoint:{' '}
              <code className="rounded border border-[#DFD8C8] bg-[#F5F2EC] px-2 py-0.5 font-mono text-[#7D6031]">
                {backendStatus.baseUrl}
              </code>
            </p>
          </div>
          <button
            onClick={onTestConnection}
            className="inline-flex items-center gap-2 rounded-lg bg-[#181715] px-4 py-2 text-xs font-medium text-[#FCFBF8] transition hover:bg-[#2C2A26]"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#C6A467]" />
            Test FastAPI Connection
          </button>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-lg border border-[#EAE4D7] bg-[#F5F2EC]/70 p-4 text-sm">
          {backendStatus.connected ? (
            <>
              <CheckCircle2 className="h-5 w-5 text-[#235D4B]" />
              <span className="text-[#235D4B]">
                Connected to FastAPI backend — live database and ML predictions active.
              </span>
            </>
          ) : (
            <>
              <Info className="h-5 w-5 text-[#9E7B42]" />
              <span className="text-[#4A463F]">
                FastAPI server not detected at{' '}
                <code className="font-mono font-semibold text-[#181715]">
                  {backendStatus.baseUrl}
                </code>
                . Frontend is operating seamlessly with built-in telemetry simulation.
              </span>
            </>
          )}
        </div>

        {/* Team Module Ownership Map */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-[#EAE4D7] bg-[#F5F2EC]/50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#181715]">
              <Server className="h-4 w-4 text-[#9E7B42]" /> Shrishti · Backend (FastAPI)
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#635E55]">
              Exposes REST APIs under <code className="font-mono text-[#181715]">/api/v1</code>,
              validates sensor payloads with Pydantic, and bridges PostgreSQL + ML inference.
            </p>
          </div>
          <div className="rounded-lg border border-[#EAE4D7] bg-[#F5F2EC]/50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#181715]">
              <Database className="h-4 w-4 text-[#235D4B]" /> Jeetika · Database (PostgreSQL)
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#635E55]">
              Stores aircraft registry, historical sensor cycles, alert status transitions, and
              maintenance technician logs.
            </p>
          </div>
          <div className="rounded-lg border border-[#EAE4D7] bg-[#F5F2EC]/50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#181715]">
              <Cpu className="h-4 w-4 text-[#962D28]" /> Arpita · ML Model (Scikit-learn)
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#635E55]">
              Trains failure classification & RUL regression models on historical sensor telemetry
              and serves predictions via <code className="font-mono text-[#181715]">/predict</code>.
            </p>
          </div>
        </div>
      </div>

      {/* Endpoint Contract Table */}
      <div className="overflow-hidden rounded-xl border border-[#E5DFD3] bg-[#FCFBF8] shadow-[0_1px_2px_rgba(24,23,21,0.03)]">
        <div className="border-b border-[#EAE4D7] bg-[#F5F2EC]/60 px-6 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#635E55]">
            REST API Endpoints
          </h3>
        </div>
        <div className="divide-y divide-[#EFEAE0]">
          {ENDPOINTS.map((ep) => (
            <div key={ep.path} className="grid grid-cols-1 gap-3 px-6 py-4 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <span className="mr-2 rounded bg-[#181715] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#D9BE89]">
                  {ep.method}
                </span>
                <code className="font-mono text-xs font-medium text-[#181715]">{ep.path}</code>
              </div>
              <div className="text-xs text-[#635E55] lg:col-span-4">{ep.purpose}</div>
              <div className="lg:col-span-4">
                <code className="block truncate rounded border border-[#EAE4D7] bg-[#F5F2EC] px-2.5 py-1 font-mono text-[11px] text-[#235D4B]">
                  {ep.response}
                </code>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
