import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus, Train, Truck } from 'lucide-react';
import { usePortStore } from '../store/usePortStore';
import { PriorityLevel } from '../models/types';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';

export const WarehouseDispatch: React.FC = () => {
  const { warehouses, dispatches, vehicles, containers, createDispatchPlan, updateDispatchStatus } =
    usePortStore();
  const [showModal, setShowModal] = useState(false);

  const [mode, setMode] = useState<'Rail' | 'Road'>('Rail');
  const [priority, setPriority] = useState<PriorityLevel>('high');
  const [warehouseId, setWarehouseId] = useState(warehouses[1]?.id || 'wh-b');
  const [vehicleId, setVehicleId] = useState(vehicles[0]?.id || 'veh-1');
  const [destination, setDestination] = useState('Inland Rail Hub North');
  const [departureTime, setDepartureTime] = useState(
    new Date(Date.now() + 45 * 60000).toISOString().slice(0, 16)
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) return;
    const readyContainers = containers
      .filter((c) => c.stage === 'warehouse' || c.stage === 'yard_storage')
      .slice(0, 2)
      .map((c) => c.id);

    createDispatchPlan({
      mode,
      priority,
      departureTime: new Date(departureTime).toISOString(),
      warehouseId,
      vehicleId,
      destination: destination.trim(),
      containerIds: readyContainers,
    });
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Warehouse &amp; Dispatch Management
          </h1>
          <p className="text-sm text-slate-400">
            Capacity-aware storage monitoring and coordinated Rail / Road dispatch scheduling.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-400 px-4 py-2 text-xs font-bold text-navy-950 hover:bg-teal-300"
        >
          <Plus className="h-4 w-4" /> Plan New Dispatch
        </button>
      </div>

      {/* Warehouses Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {warehouses.map((wh) => {
          const pct = Math.round((wh.occupied / wh.capacity) * 100);
          const available = wh.capacity - wh.occupied;
          const isLowCap = pct >= 85;
          return (
            <Card
              key={wh.id}
              title={wh.code}
              subtitle={wh.specialty}
              action={<StatusBadge variant={isLowCap ? 'warning' : 'operational'} label={`${pct}%`} />}
            >
              <div className="space-y-3 text-xs">
                <div className="h-2.5 overflow-hidden rounded-full bg-navy-950">
                  <div
                    className={`h-full transition-all ${isLowCap ? 'bg-amber-400' : 'bg-teal-400'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 text-slate-300">
                  <div>
                    <span className="text-slate-400">Occupied:</span> <strong>{wh.occupied}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Available:</span>{' '}
                    <strong className="text-teal-300">{available}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Incoming:</span> +{wh.incomingContainers}
                  </div>
                  <div>
                    <span className="text-slate-400">Outgoing:</span> -{wh.outgoingContainers}
                  </div>
                </div>
                {isLowCap && (
                  <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2 text-[11px] text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    Capacity warning: prioritize outbound dispatch.
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Dispatch Queue */}
      <Card title="Rail &amp; Road Dispatch Schedule" subtitle="Approve or advance outbound runs">
        <div className="space-y-3">
          {dispatches.map((disp) => {
            const wh = warehouses.find((w) => w.id === disp.warehouseId);
            const veh = vehicles.find((v) => v.id === disp.vehicleId);
            return (
              <div
                key={disp.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-navy-800 bg-navy-950/75 p-4 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-navy-800 p-2.5 text-teal-300">
                    {disp.mode === 'Rail' ? (
                      <Train className="h-5 w-5" />
                    ) : (
                      <Truck className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-white">{disp.code}</span>
                      <StatusBadge
                        variant={
                          disp.priority === 'high'
                            ? 'critical'
                            : disp.priority === 'medium'
                            ? 'warning'
                            : 'info'
                        }
                        label={`${disp.priority} priority`}
                        showDot={false}
                      />
                    </div>
                    <p className="mt-1 text-slate-300">
                      {wh?.code || 'WH'} → <strong>{disp.destination}</strong> ·{' '}
                      {disp.containerIds.length} containers · Vehicle {veh?.code || 'Auto'}
                    </p>
                    <p className="mt-0.5 text-slate-400">
                      Departure:{' '}
                      {new Date(disp.departureTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                      {disp.estimatedDelayMinutes > 0 && (
                        <span className="ml-2 text-amber-300">
                          (+{disp.estimatedDelayMinutes}m projected delay)
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <StatusBadge
                    variant={
                      disp.status === 'completed' || disp.status === 'approved'
                        ? 'operational'
                        : disp.status === 'delayed'
                        ? 'warning'
                        : 'info'
                    }
                    label={disp.status.replace('_', ' ')}
                  />
                  {disp.status === 'scheduled' && (
                    <button
                      onClick={() => updateDispatchStatus(disp.id, 'approved')}
                      className="inline-flex items-center gap-1 rounded-lg bg-teal-400 px-3 py-1.5 font-bold text-navy-950 hover:bg-teal-300"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                    </button>
                  )}
                  {disp.status === 'approved' && (
                    <button
                      onClick={() => updateDispatchStatus(disp.id, 'completed')}
                      className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 font-semibold text-emerald-300 hover:bg-emerald-500/25"
                    >
                      Mark Departed
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Modal open={showModal} title="Create Rail / Road Dispatch Plan" onClose={() => setShowModal(false)}>
        <form onSubmit={handleCreate} className="space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-slate-300">Mode</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as 'Rail' | 'Road')}
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white"
              >
                <option value="Rail">Rail</option>
                <option value="Road">Road</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Source Warehouse</label>
              <select
                value={warehouseId}
                onChange={(e) => setWarehouseId(e.target.value)}
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.code} ({w.capacity - w.occupied} free)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Assigned Vehicle</label>
              <select
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white"
              >
                {vehicles.slice(0, 10).map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.code} ({v.type})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-300">Destination</label>
            <input
              type="text"
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-300">Departure Time</label>
            <input
              type="datetime-local"
              value={departureTime}
              onChange={(e) => setDepartureTime(e.target.value)}
              className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="rounded-lg border border-navy-700 px-4 py-2 text-xs text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-400 px-4 py-2 text-xs font-bold text-navy-950"
            >
              Schedule Dispatch
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
