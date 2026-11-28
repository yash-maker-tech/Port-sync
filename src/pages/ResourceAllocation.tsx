import React, { useEffect, useState } from 'react';
import { CheckCircle2, Cpu, Info, Sliders, XCircle } from 'lucide-react';
import { usePortStore } from '../store/usePortStore';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';

export const ResourceAllocation: React.FC = () => {
  const {
    ships,
    containers,
    latestRecommendation,
    allocationWeights,
    setAllocationWeights,
    generateAllocation,
    acceptAllocation,
    rejectAllocation,
  } = usePortStore();

  const [selectedShipId, setSelectedShipId] = useState(ships[0]?.id || '');
  const [selectedContainerId, setSelectedContainerId] = useState(containers[0]?.id || '');

  useEffect(() => {
    if (!latestRecommendation) {
      generateAllocation(selectedShipId, selectedContainerId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rec = latestRecommendation;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Smart Resource Allocation Engine
          </h1>
          <p className="text-sm text-slate-400">
            7-signal weighted scoring recommends optimal Crane, Vehicle, Driver, Warehouse &amp; Dispatch timing.
          </p>
        </div>
        <button
          onClick={() => generateAllocation(selectedShipId, selectedContainerId)}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-400 px-4 py-2 text-xs font-bold text-navy-950 transition hover:bg-teal-300"
        >
          <Cpu className="h-4 w-4" /> Run Allocation Scoring
        </button>
      </div>

      {/* Honest Simulation Label */}
      <div className="flex items-start gap-2.5 rounded-xl border border-sky-500/30 bg-sky-500/10 p-3.5 text-xs text-sky-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
        <div>
          <strong>Simulated Rule-Based Engine:</strong> Rankings are computed deterministically from
          7 weighted operational inputs (Availability, Equipment Health, Fuel Level, Warehouse
          Capacity, Container Priority, Distance, and ETA). In production, this boundary connects to
          an ML optimization service.
        </div>
      </div>

      {/* Context Selector & Signal Weights */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card title="Target Task & Signal Inputs" className="lg:col-span-4">
          <div className="space-y-3 text-xs">
            <div>
              <label className="mb-1 block text-slate-400">Target Vessel</label>
              <select
                value={selectedShipId}
                onChange={(e) => setSelectedShipId(e.target.value)}
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white focus:border-teal-400 focus:outline-none"
              >
                {ships.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.priority.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-slate-400">Target Container</label>
              <select
                value={selectedContainerId}
                onChange={(e) => setSelectedContainerId(e.target.value)}
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white focus:border-teal-400 focus:outline-none"
              >
                {containers.slice(0, 15).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.cargoType} ({c.priority})
                  </option>
                ))}
              </select>
            </div>

            <div className="border-t border-navy-800 pt-3">
              <div className="mb-2 flex items-center gap-1.5 font-semibold text-slate-200">
                <Sliders className="h-3.5 w-3.5 text-teal-400" />
                7-Signal Weights
              </div>
              <div className="space-y-2">
                {(
                  [
                    ['availability', 'Resource Availability'],
                    ['health', 'Equipment Health'],
                    ['fuel', 'Fuel Level'],
                    ['warehouseCapacity', 'Warehouse Capacity'],
                    ['priority', 'Container Priority'],
                    ['distance', 'Distance to Quay'],
                    ['eta', 'Vessel ETA'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">{label}</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min={0.05}
                        max={0.4}
                        step={0.02}
                        value={allocationWeights[key]}
                        onChange={(e) =>
                          setAllocationWeights({
                            ...allocationWeights,
                            [key]: Number(e.target.value),
                          })
                        }
                        className="w-24 accent-teal-400"
                      />
                      <span className="w-9 text-right font-mono text-teal-300">
                        {Math.round(allocationWeights[key] * 100)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Recommendations Output */}
        <div className="space-y-4 lg:col-span-8">
          {rec && (
            <>
              <Card
                title="Recommended Allocation Package"
                subtitle={rec.engineNote}
                action={
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      variant={
                        rec.status === 'accepted'
                          ? 'operational'
                          : rec.status === 'rejected'
                          ? 'critical'
                          : 'warning'
                      }
                      label={rec.status}
                    />
                    {rec.status === 'pending' && (
                      <>
                        <button
                          onClick={() => acceptAllocation(rec.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-navy-950 hover:bg-emerald-400"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Accept Plan
                        </button>
                        <button
                          onClick={() => rejectAllocation(rec.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </>
                    )}
                  </div>
                }
              >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {/* Best Crane */}
                  {rec.recommendedCrane && (
                    <div className="rounded-xl border border-teal-500/30 bg-navy-950/80 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-400">
                          Best Crane
                        </span>
                        <span className="font-display text-sm font-bold text-teal-300">
                          Score {rec.recommendedCrane.score}/100
                        </span>
                      </div>
                      <h4 className="mt-1 font-display text-lg font-bold text-white">
                        {rec.recommendedCrane.item.name}
                      </h4>
                      <ul className="mt-2 space-y-1 text-xs text-slate-300">
                        {rec.recommendedCrane.reasons.map((r) => (
                          <li key={r}>• {r}</li>
                        ))}
                        <li>• Est. distance: {rec.recommendedCrane.estimatedDistanceMeters}m</li>
                      </ul>
                      <div className="mt-3 border-t border-navy-800 pt-2 text-[11px] text-slate-400">
                        Alternatives:{' '}
                        {rec.alternativeCranes
                          .map((a) => `${a.item.name} (${a.score})`)
                          .join(', ')}
                      </div>
                    </div>
                  )}

                  {/* Best Vehicle */}
                  {rec.recommendedVehicle && (
                    <div className="rounded-xl border border-teal-500/30 bg-navy-950/80 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-400">
                          Best Vehicle
                        </span>
                        <span className="font-display text-sm font-bold text-teal-300">
                          Score {rec.recommendedVehicle.score}/100
                        </span>
                      </div>
                      <h4 className="mt-1 font-display text-lg font-bold text-white">
                        {rec.recommendedVehicle.item.code} ({rec.recommendedVehicle.item.type})
                      </h4>
                      <ul className="mt-2 space-y-1 text-xs text-slate-300">
                        {rec.recommendedVehicle.reasons.map((r) => (
                          <li key={r}>• {r}</li>
                        ))}
                      </ul>
                      <div className="mt-3 border-t border-navy-800 pt-2 text-[11px] text-slate-400">
                        Alternatives:{' '}
                        {rec.alternativeVehicles
                          .map((a) => `${a.item.code} (${a.score})`)
                          .join(', ')}
                      </div>
                    </div>
                  )}

                  {/* Best Driver */}
                  {rec.recommendedDriver && (
                    <div className="rounded-xl border border-sky-500/30 bg-navy-950/80 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-400">
                          Best Driver
                        </span>
                        <span className="font-display text-sm font-bold text-sky-300">
                          Score {rec.recommendedDriver.score}/100
                        </span>
                      </div>
                      <h4 className="mt-1 font-display text-lg font-bold text-white">
                        {rec.recommendedDriver.item.name} ({rec.recommendedDriver.item.employeeCode})
                      </h4>
                      <ul className="mt-2 space-y-1 text-xs text-slate-300">
                        {rec.recommendedDriver.reasons.map((r) => (
                          <li key={r}>• {r}</li>
                        ))}
                      </ul>
                      <div className="mt-3 border-t border-navy-800 pt-2 text-[11px] text-slate-400">
                        Alternatives:{' '}
                        {rec.alternativeDrivers
                          .map((a) => `${a.item.name} (${a.score})`)
                          .join(', ')}
                      </div>
                    </div>
                  )}

                  {/* Warehouse & Dispatch Timing */}
                  {rec.recommendedWarehouse && (
                    <div className="rounded-xl border border-amber-500/30 bg-navy-950/80 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                          Warehouse &amp; Dispatch Timing
                        </span>
                        <span className="font-display text-sm font-bold text-amber-300">
                          Score {rec.recommendedWarehouse.score}/100
                        </span>
                      </div>
                      <h4 className="mt-1 font-display text-lg font-bold text-white">
                        {rec.recommendedWarehouse.warehouse.name}
                      </h4>
                      <p className="mt-1 text-xs text-slate-300">
                        • {rec.recommendedWarehouse.reason}
                      </p>
                      <p className="mt-1 text-xs text-teal-300">
                        • Dispatch: <strong>{rec.recommendedDispatchTiming.mode}</strong> at{' '}
                        <strong>{rec.recommendedDispatchTiming.suggestedTime}</strong>
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {rec.recommendedDispatchTiming.reason}
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
