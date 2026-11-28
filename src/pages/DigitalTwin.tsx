import React from 'react';
import { AlertTriangle, CheckCircle2, Play, RotateCcw, ShieldAlert, XCircle } from 'lucide-react';
import { usePortStore } from '../store/usePortStore';
import { PRESET_SCENARIOS } from '../services/simulationEngine';
import { DigitalTwinMap } from '../components/twin/DigitalTwinMap';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';

export const DigitalTwin: React.FC = () => {
  const { activeSimulation, runWhatIfSimulation, approveSimulation, rejectSimulation } =
    usePortStore();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Interactive Digital Twin &amp; What-If Simulation
          </h1>
          <p className="text-sm text-slate-400">
            Live visual mirror of the GOES port. Click any asset to inspect or trigger a non-destructive What-If scenario.
          </p>
        </div>
      </div>

      {/* Interactive SVG Port Twin */}
      <DigitalTwinMap />

      {/* What-If Simulation Engine */}
      <Card
        title="What-If Disruption Simulation Engine"
        subtitle="Simulates equipment failure and compares original vs alternative plans without mutating live operations until approved"
        action={
          activeSimulation && (
            <button
              onClick={rejectSimulation}
              className="inline-flex items-center gap-1.5 rounded-lg border border-navy-600 bg-navy-950 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-teal-400"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Simulation
            </button>
          )
        }
      >
        <div className="space-y-4">
          {/* Scenario Triggers */}
          <div className="flex flex-wrap gap-3">
            {PRESET_SCENARIOS.map((scen) => {
              const isSelected = activeSimulation?.scenario.id === scen.id;
              return (
                <button
                  key={scen.id}
                  onClick={() => runWhatIfSimulation(scen)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                    isSelected
                      ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                      : 'border-navy-700 bg-navy-950 text-slate-200 hover:border-teal-400'
                  }`}
                >
                  <Play className="h-3.5 w-3.5 text-amber-400" />
                  Simulate: {scen.title}
                </button>
              );
            })}
          </div>

          {/* Simulation Results Comparison */}
          {activeSimulation ? (
            <div className="space-y-4 rounded-xl border border-amber-500/30 bg-navy-950/90 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="mt-0.5 h-5 w-5 text-amber-400" />
                  <div>
                    <h4 className="font-display text-base font-bold text-white">
                      Scenario Active: {activeSimulation.scenario.title}
                    </h4>
                    <p className="text-xs text-slate-300">
                      {activeSimulation.scenario.description}
                    </p>
                  </div>
                </div>
                <StatusBadge
                  variant={activeSimulation.status === 'approved' ? 'operational' : 'warning'}
                  label={
                    activeSimulation.status === 'approved'
                      ? 'Committed to Live Port'
                      : 'Sandbox Preview (Uncommitted)'
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Original Plan */}
                <div className="rounded-xl border border-navy-800 bg-navy-900/70 p-4 text-xs">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Original Plan (Disrupted)
                  </span>
                  <h5 className="mt-1 font-display text-base font-bold text-rose-300">
                    {activeSimulation.originalPlan.craneName} — Offline
                  </h5>
                  <div className="mt-2 space-y-1 text-slate-300">
                    <p>Original Throughput: {activeSimulation.originalPlan.throughputLiftsPerHr} lifts/hr</p>
                    <p>
                      Wait without reallocation:{' '}
                      <strong className="text-rose-400">
                        +{activeSimulation.alternativePlan.waitWithoutReallocationMinutes} min delay
                      </strong>
                    </p>
                  </div>
                </div>

                {/* Alternative Plan */}
                <div className="rounded-xl border border-teal-500/40 bg-teal-500/10 p-4 text-xs">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-400">
                    Best Alternative Plan
                  </span>
                  <h5 className="mt-1 font-display text-base font-bold text-white">
                    {activeSimulation.alternativePlan.craneName}
                  </h5>
                  <div className="mt-2 space-y-1 text-slate-200">
                    <p>
                      New Throughput: <strong>{activeSimulation.alternativePlan.throughputLiftsPerHr} lifts/hr</strong>
                    </p>
                    <p>
                      Projected Delay: <strong>+{activeSimulation.alternativePlan.dispatchDelayMinutes} min</strong>{' '}
                      <span className="text-emerald-300">
                        (Saves {activeSimulation.alternativePlan.timeSavedMinutes} min vs waiting)
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-lg bg-navy-900 p-3 text-xs text-teal-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-teal-400" />
                {activeSimulation.recommendationSummary}
              </div>

              {activeSimulation.status !== 'approved' && (
                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    onClick={rejectSimulation}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                  >
                    <XCircle className="h-4 w-4" /> Reject &amp; Discard
                  </button>
                  <button
                    onClick={approveSimulation}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-400 px-4 py-2 text-xs font-bold text-navy-950 hover:bg-teal-300"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Approve &amp; Commit Reallocation
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-navy-700 p-6 text-center text-xs text-slate-400">
              Select a What-If scenario above (such as <strong>“Crane 3 fails at Berth 2”</strong>) to
              simulate failover, calculate delay impact, and compare alternatives before committing.
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
