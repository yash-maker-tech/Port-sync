import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { usePortStore } from '../store/usePortStore';
import { Container, ContainerStage } from '../models/types';
import { Card } from '../components/ui/Card';
import { DataTable, Column } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/StatusBadge';

const STAGES: { key: ContainerStage; label: string }[] = [
  { key: 'ship_arrival', label: 'Ship Arrival' },
  { key: 'unloading', label: 'Unloading' },
  { key: 'yard_storage', label: 'Yard Storage' },
  { key: 'warehouse', label: 'Warehouse' },
  { key: 'rail_road_dispatch', label: 'Rail / Road Dispatch' },
  { key: 'dispatched', label: 'Dispatched' },
];

export const ContainerLifecycle: React.FC = () => {
  const { containers, advanceContainerStage } = usePortStore();
  const [stageFilter, setStageFilter] = useState<string>('all');

  const filtered = containers.filter((c) =>
    stageFilter === 'all' ? true : c.stage === stageFilter
  );

  const getNextStage = (stage: ContainerStage): ContainerStage | null => {
    const idx = STAGES.findIndex((s) => s.key === stage);
    if (idx < 0 || idx >= STAGES.length - 1) return null;
    return STAGES[idx + 1].key;
  };

  const columns: Column<Container>[] = [
    {
      key: 'code',
      header: 'Container ID',
      render: (c) => (
        <div>
          <p className="font-mono text-xs font-bold text-white">{c.code}</p>
          <p className="text-[11px] text-slate-400">{c.weightTons}t</p>
        </div>
      ),
    },
    {
      key: 'cargo',
      header: 'Cargo Type',
      render: (c) => <span className="text-xs text-slate-200">{c.cargoType}</span>,
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (c) => (
        <StatusBadge
          variant={c.priority === 'high' ? 'critical' : c.priority === 'medium' ? 'warning' : 'info'}
          label={c.priority}
          showDot={false}
        />
      ),
    },
    {
      key: 'location',
      header: 'Current Location',
      render: (c) => <span className="text-xs text-teal-300">{c.currentLocation}</span>,
    },
    {
      key: 'destination',
      header: 'Destination',
      render: (c) => (
        <span className="text-xs text-slate-300">
          {c.destination} ({c.dispatchMode})
        </span>
      ),
    },
    {
      key: 'stage',
      header: 'Lifecycle Stage',
      render: (c) => (
        <StatusBadge
          variant={c.stage === 'dispatched' ? 'operational' : 'teal'}
          label={c.stage.replace(/_/g, ' ')}
        />
      ),
    },
    {
      key: 'action',
      header: 'Advance',
      render: (c) => {
        const next = getNextStage(c.stage);
        if (!next) return <span className="text-xs text-emerald-400">Completed</span>;
        return (
          <button
            onClick={() => advanceContainerStage(c.id, next)}
            className="inline-flex items-center gap-1 rounded-lg border border-teal-500/40 bg-teal-500/15 px-2.5 py-1 text-xs font-medium text-teal-300 hover:bg-teal-500/25"
          >
            Next <ArrowRight className="h-3 w-3" />
          </button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">
          Container Lifecycle Management
        </h1>
        <p className="text-sm text-slate-400">
          Track every container from Ship Arrival → Unloading → Yard Storage → Warehouse → Rail/Road Dispatch.
        </p>
      </div>

      {/* Stage Pipeline Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {STAGES.map((st) => {
          const count = containers.filter((c) => c.stage === st.key).length;
          const active = stageFilter === st.key;
          return (
            <button
              key={st.key}
              onClick={() => setStageFilter(active ? 'all' : st.key)}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? 'border-teal-400 bg-teal-500/15'
                  : 'border-navy-700/80 bg-navy-900/90 hover:border-navy-600'
              }`}
            >
              <p className="text-[11px] font-medium text-slate-400">{st.label}</p>
              <p className="mt-1 font-display text-2xl font-bold text-white">{count}</p>
            </button>
          );
        })}
      </div>

      <Card title={`Tracked Containers (${filtered.length})`}>
        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(c) => c.id}
          searchPlaceholder="Search container ID, cargo, location, destination..."
          searchFilter={(c, q) =>
            c.code.toLowerCase().includes(q) ||
            c.cargoType.toLowerCase().includes(q) ||
            c.currentLocation.toLowerCase().includes(q) ||
            c.destination.toLowerCase().includes(q)
          }
          filterSlot={
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="rounded-lg border border-navy-700 bg-navy-950 px-3 py-1.5 text-xs text-slate-200 focus:border-teal-400 focus:outline-none"
            >
              <option value="all">All Stages</option>
              {STAGES.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          }
        />
      </Card>
    </div>
  );
};
