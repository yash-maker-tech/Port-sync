import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Play } from 'lucide-react';
import { usePortStore } from '../store/usePortStore';
import { berthService } from '../services/berthService';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';

export const WorkflowPipeline: React.FC = () => {
  const navigate = useNavigate();
  const state = usePortStore();
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [workflowShipId, setWorkflowShipId] = useState<string>(state.ships[2]?.id || state.ships[0]?.id);
  const [lastLog, setLastLog] = useState<string>('Ready to execute end-to-end GOES port workflow.');

  const markDone = (step: number, msg: string) => {
    setCompletedSteps((prev) => (prev.includes(step) ? prev : [...prev, step]));
    setLastLog(msg);
  };

  const targetShip = state.ships.find((s) => s.id === workflowShipId) || state.ships[0];
  const recommendedBerth = targetShip
    ? berthService.recommendBerthsForShip(targetShip, state.berths)[0]
    : null;

  const steps = [
    {
      num: 1,
      title: '1. Ship Arrives & 2. ETA / Manifest Registered',
      desc: 'Register an incoming vessel with ETA, draft, and container manifest.',
      actionLabel: 'Register Demo Arrival',
      run: () => {
        const s = state.registerShip({
          name: 'MV Syncro Pioneer',
          imo: `IMO-99${Math.floor(10000 + Math.random() * 89999)}`,
          flag: 'SGP',
          eta: new Date(Date.now() + 20 * 60000).toISOString(),
          containerCount: 240,
          priority: 'high',
          cargoType: 'Electronics & Pharma',
          draftMeters: 12.2,
          lengthMeters: 260,
        });
        setWorkflowShipId(s.id);
        markDone(1, `Registered ${s.name} (${s.containerCount} TEU) in vessel registry.`);
      },
    },
    {
      num: 2,
      title: '3. System Recommends Berth & 4. Operator Approves',
      desc: recommendedBerth
        ? `Top match: ${recommendedBerth.berth.name} (Score ${recommendedBerth.score}/100).`
        : 'Evaluate berth suitability.',
      actionLabel: 'Approve Berth Allocation',
      run: () => {
        if (targetShip && recommendedBerth) {
          state.assignShipToBerth(targetShip.id, recommendedBerth.berth.id);
          markDone(
            2,
            `Approved ${recommendedBerth.berth.code} for ${targetShip.name}; cranes automatically linked.`
          );
        }
      },
    },
    {
      num: 3,
      title: '5. Crane & 6. Vehicle / Driver Allocation',
      desc: 'Run 7-signal scoring engine to match best crane, truck, driver & warehouse.',
      actionLabel: 'Generate & Accept Allocation',
      run: () => {
        const rec = state.generateAllocation(targetShip?.id, state.containers[0]?.id);
        state.acceptAllocation(rec.id);
        markDone(
          3,
          `Allocated ${rec.recommendedCrane?.item.name}, ${rec.recommendedVehicle?.item.code}, and ${rec.recommendedDriver?.item.name}.`
        );
      },
    },
    {
      num: 4,
      title: '7. Unload Containers & 8. Assign to Yard',
      desc: 'Unload container batch from vessel and stage into yard blocks.',
      actionLabel: 'Unload Batch → Yard',
      run: () => {
        if (targetShip) state.unloadNextBatchForShip(targetShip.id, 40);
        const cnt = state.containers.find((c) => c.stage === 'ship_arrival' || c.stage === 'unloading');
        if (cnt) state.advanceContainerStage(cnt.id, 'yard_storage', 'Yard Block B2');
        markDone(4, `Unloaded 40 TEU from ${targetShip?.name} and staged container to Yard Block B2.`);
      },
    },
    {
      num: 5,
      title: '9. Warehouse Capacity Check & 10. Generate Dispatch',
      desc: 'Verify warehouse capacity and create Rail/Road dispatch plan.',
      actionLabel: 'Check WH & Create Dispatch',
      run: () => {
        const bestWh = [...state.warehouses].sort(
          (a, b) => a.occupied / a.capacity - b.occupied / b.capacity
        )[0];
        const disp = state.createDispatchPlan({
          mode: 'Rail',
          priority: 'high',
          departureTime: new Date(Date.now() + 30 * 60000).toISOString(),
          warehouseId: bestWh.id,
          vehicleId: state.vehicles[0]?.id,
          destination: 'Inland Rail Hub North',
          containerIds: state.containers.slice(0, 3).map((c) => c.id),
        });
        markDone(
          5,
          `Selected ${bestWh.code} (${bestWh.capacity - bestWh.occupied} free slots) and generated ${disp.code}.`
        );
      },
    },
    {
      num: 6,
      title: '11. Approve Dispatch & 12. Live Twin / KPIs Update',
      desc: 'Approve outbound dispatch and inspect updated Digital Twin & KPIs.',
      actionLabel: 'Approve & Open Digital Twin',
      run: () => {
        const pending = state.dispatches.find((d) => d.status === 'scheduled');
        if (pending) state.updateDispatchStatus(pending.id, 'approved');
        markDone(6, 'Dispatch approved. All KPIs and Digital Twin state synchronized.');
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            End-to-End Operational Workflow
          </h1>
          <p className="text-sm text-slate-400">
            Execute the full 12-step GOES port lifecycle and watch changes propagate across every module.
          </p>
        </div>
        <button
          onClick={() => navigate('/digital-twin')}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-400 px-4 py-2 text-xs font-bold text-navy-950 hover:bg-teal-300"
        >
          View Live Digital Twin <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="rounded-xl border border-teal-500/30 bg-teal-500/10 px-4 py-3 text-xs text-teal-200">
        <strong>Live Event Log:</strong> {lastLog}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {steps.map((step) => {
          const isDone = completedSteps.includes(step.num);
          return (
            <Card
              key={step.num}
              title={step.title}
              action={
                <StatusBadge
                  variant={isDone ? 'operational' : 'info'}
                  label={isDone ? 'Completed' : 'Ready'}
                />
              }
            >
              <p className="text-xs text-slate-300">{step.desc}</p>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={step.run}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                    isDone
                      ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'bg-teal-400 text-navy-950 hover:bg-teal-300'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {step.actionLabel}
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
