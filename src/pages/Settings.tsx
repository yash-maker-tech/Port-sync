import React from 'react';
import { RotateCcw, Server } from 'lucide-react';
import { usePortStore } from '../store/usePortStore';
import { DEFAULT_ALLOCATION_WEIGHTS } from '../services/allocationEngine';
import { INTEGRATION_POINTS } from '../api/apiClient';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';

export const Settings: React.FC = () => {
  const {
    currentUser,
    liveTelemetryEnabled,
    setLiveTelemetryEnabled,
    setAllocationWeights,
    resetAllData,
  } = usePortStore();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">
          System Settings &amp; Production Integration Map
        </h1>
        <p className="text-sm text-slate-400">
          Configure prototype simulation behavior and inspect future production backend boundaries.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card title="Operator &amp; Simulation Controls">
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between rounded-lg bg-navy-950 p-3">
              <div>
                <p className="font-semibold text-white">Signed-in Operator</p>
                <p className="text-slate-400">
                  {currentUser?.name} · {currentUser?.role}
                </p>
              </div>
              <StatusBadge variant="operational" label="Active Session" />
            </div>

            <div className="flex items-center justify-between rounded-lg bg-navy-950 p-3">
              <div>
                <p className="font-semibold text-white">Live Telemetry Animation</p>
                <p className="text-slate-400">Updates simulated truck coordinates on the Digital Twin</p>
              </div>
              <button
                onClick={() => setLiveTelemetryEnabled(!liveTelemetryEnabled)}
                className={`rounded-lg px-3 py-1.5 font-bold ${
                  liveTelemetryEnabled
                    ? 'bg-teal-400 text-navy-950'
                    : 'border border-navy-600 text-slate-300'
                }`}
              >
                {liveTelemetryEnabled ? 'Enabled' : 'Paused'}
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                onClick={() => setAllocationWeights(DEFAULT_ALLOCATION_WEIGHTS)}
                className="rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 font-medium text-slate-200 hover:border-teal-400"
              >
                Reset Scoring Weights to Default
              </button>
              <button
                onClick={resetAllData}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 font-semibold text-rose-300 hover:bg-rose-500/20"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset All LocalStorage Data
              </button>
            </div>
          </div>
        </Card>

        <Card
          title="Future Production Architecture"
          subtitle="Clear integration points for replacing simulated adapters"
        >
          <div className="space-y-2.5 text-xs">
            {INTEGRATION_POINTS.map((pt) => (
              <div
                key={pt.layer}
                className="rounded-lg border border-navy-800 bg-navy-950/80 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <Server className="h-3.5 w-3.5 text-teal-400" />
                    {pt.layer}
                  </span>
                  <StatusBadge variant="info" label={pt.status} showDot={false} />
                </div>
                <p className="mt-1 font-mono text-[11px] text-teal-300">{pt.target}</p>
                <p className="mt-0.5 text-slate-400">{pt.description}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
