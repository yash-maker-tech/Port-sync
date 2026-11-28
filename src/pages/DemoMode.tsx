import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Play, RotateCcw } from 'lucide-react';
import { usePortStore } from '../store/usePortStore';
import { PRESET_SCENARIOS } from '../services/simulationEngine';
import { Card } from '../components/ui/Card';

export const DemoMode: React.FC = () => {
  const navigate = useNavigate();
  const state = usePortStore();

  const demoSteps = [
    {
      title: '1. Start with Operational Dashboard',
      desc: 'Review baseline Port Health Score, 8 KPIs, and yard congestion insight.',
      route: '/overview',
    },
    {
      title: '2. Register an Incoming Ship',
      desc: 'Add MV Hackathon Express (240 TEU, High Priority) to the incoming manifest.',
      action: () =>
        state.registerShip({
          name: 'MV Hackathon Express',
          imo: 'IMO-9988776',
          flag: 'IND',
          eta: new Date(Date.now() + 15 * 60000).toISOString(),
          containerCount: 240,
          priority: 'high',
          cargoType: 'Electronics & Pharma',
          draftMeters: 12.0,
          lengthMeters: 250,
        }),
      route: '/ships',
    },
    {
      title: '3. Automatic Berth Recommendation',
      desc: 'Allocate MV Hackathon Express to Berth 3 (Express Feeder Dock).',
      action: () => {
        const ship = state.ships.find((s) => s.name === 'MV Hackathon Express') || state.ships[2];
        if (ship) state.assignShipToBerth(ship.id, 'berth-3');
      },
      route: '/ships',
    },
    {
      title: '4. Smart Crane, Vehicle & Driver Allocation',
      desc: 'Run 7-signal scoring engine and accept recommended resources.',
      action: () => {
        const rec = state.generateAllocation(state.ships[0]?.id, state.containers[0]?.id);
        state.acceptAllocation(rec.id);
      },
      route: '/allocation',
    },
    {
      title: '5. Open Interactive Digital Twin',
      desc: 'Inspect live vessels, 8 cranes, moving vehicles, yard blocks & warehouses.',
      route: '/digital-twin',
    },
    {
      title: '6 & 7. Trigger Crane 3 Failure & What-If Simulation',
      desc: 'Simulate "Crane 3 fails at Berth 2" and compare Crane 5 takeover vs waiting.',
      action: () => state.runWhatIfSimulation(PRESET_SCENARIOS[0]),
      route: '/digital-twin',
    },
    {
      title: '8. Approve Alternative Allocation',
      desc: 'Commit Crane 5 to Berth 2, saving 70+ minutes of cascade delay.',
      action: () => state.approveSimulation(),
      route: '/digital-twin',
    },
    {
      title: '9. Container Movement & Dispatch',
      desc: 'Advance container to Warehouse and approve outbound Rail dispatch.',
      action: () => {
        const c = state.containers[0];
        if (c) state.advanceContainerStage(c.id, 'rail_road_dispatch', 'Rail Siding 1');
      },
      route: '/containers',
    },
    {
      title: '10. Display Updated KPIs',
      desc: 'Return to Overview Dashboard to observe updated Port Health Score & metrics.',
      route: '/overview',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Hackathon Guided Demo Mode
          </h1>
          <p className="text-sm text-slate-400">
            Repeatable 10-step judge walkthrough. Execute each step live or reset the entire simulation anytime.
          </p>
        </div>
        <button
          onClick={() => state.resetAllData()}
          className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/25"
        >
          <RotateCcw className="h-4 w-4" /> Reset Demo Environment
        </button>
      </div>

      <div className="space-y-3">
        {demoSteps.map((step, idx) => {
          const isCompleted = state.demoStep > idx;
          const isCurrent = state.demoStep === idx;
          return (
            <Card key={step.title} className={isCurrent ? 'border-teal-400/60' : ''}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      isCompleted
                        ? 'bg-emerald-500 text-navy-950'
                        : isCurrent
                        ? 'bg-teal-400 text-navy-950'
                        : 'bg-navy-800 text-slate-300'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                  </div>
                  <div>
                    <h4 className="font-display text-sm font-bold text-white">{step.title}</h4>
                    <p className="mt-0.5 text-xs text-slate-400">{step.desc}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {step.action && (
                    <button
                      onClick={() => {
                        step.action!();
                        state.setDemoStep(Math.max(state.demoStep, idx + 1));
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-400 px-3 py-1.5 text-xs font-bold text-navy-950 hover:bg-teal-300"
                    >
                      <Play className="h-3.5 w-3.5" /> Execute Step
                    </button>
                  )}
                  <button
                    onClick={() => {
                      state.setDemoStep(Math.max(state.demoStep, idx + 1));
                      navigate(step.route);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-navy-600 bg-navy-950 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-teal-400"
                  >
                    Open View <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
