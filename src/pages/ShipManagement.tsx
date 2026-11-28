import React, { useState } from 'react';
import { Anchor, CheckCircle2, Plus, Ship as ShipIcon } from 'lucide-react';
import { usePortStore } from '../store/usePortStore';
import { berthService } from '../services/berthService';
import { PriorityLevel, Ship } from '../models/types';
import { Card } from '../components/ui/Card';
import { DataTable, Column } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';

export const ShipManagement: React.FC = () => {
  const { ships, berths, registerShip, assignShipToBerth, releaseBerth } = usePortStore();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [selectedShipForBerth, setSelectedShipForBerth] = useState<Ship | null>(null);
  const [formError, setFormError] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [imo, setImo] = useState('IMO-9910421');
  const [flag, setFlag] = useState('SGP');
  const [eta, setEta] = useState(new Date(Date.now() + 45 * 60000).toISOString().slice(0, 16));
  const [containerCount, setContainerCount] = useState(260);
  const [priority, setPriority] = useState<PriorityLevel>('high');
  const [cargoType, setCargoType] = useState('Electronics & Cold Chain');
  const [lengthMeters, setLengthMeters] = useState(265);
  const [draftMeters, setDraftMeters] = useState(12.4);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !imo.trim() || containerCount <= 0) {
      setFormError('Please provide a valid vessel name, IMO number, and positive container count.');
      return;
    }
    setFormError('');
    const created = registerShip({
      name: name.trim(),
      imo: imo.trim(),
      flag: flag.trim().toUpperCase(),
      eta: new Date(eta).toISOString(),
      containerCount: Number(containerCount),
      priority,
      cargoType,
      lengthMeters: Number(lengthMeters),
      draftMeters: Number(draftMeters),
    });
    setShowRegisterModal(false);
    setName('');
    setSelectedShipForBerth(created);
  };

  const filteredShips = ships.filter((s) =>
    statusFilter === 'all' ? true : s.status === statusFilter
  );

  const berthRecommendations = selectedShipForBerth
    ? berthService.recommendBerthsForShip(selectedShipForBerth, berths)
    : [];

  const columns: Column<Ship>[] = [
    {
      key: 'name',
      header: 'Vessel',
      render: (s) => (
        <div>
          <p className="font-semibold text-white">{s.name}</p>
          <p className="text-xs text-slate-400">
            {s.imo} · {s.flag}
          </p>
        </div>
      ),
    },
    {
      key: 'eta',
      header: 'ETA',
      render: (s) => (
        <span className="text-xs text-slate-300">
          {new Date(s.eta).toLocaleString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      ),
    },
    {
      key: 'cargo',
      header: 'Cargo & TEU',
      render: (s) => (
        <div>
          <p className="text-xs font-medium text-slate-200">{s.cargoType}</p>
          <p className="text-xs text-slate-400">
            {s.unloadedCount} / {s.containerCount} containers
          </p>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (s) => (
        <StatusBadge
          variant={s.priority === 'high' ? 'critical' : s.priority === 'medium' ? 'warning' : 'info'}
          label={s.priority}
          showDot={false}
        />
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (s) => (
        <StatusBadge
          variant={
            s.status === 'unloading' || s.status === 'berthed'
              ? 'operational'
              : s.status === 'departed'
              ? 'inactive'
              : 'info'
          }
          label={s.status.replace('_', ' ')}
        />
      ),
    },
    {
      key: 'berth',
      header: 'Berth',
      render: (s) => {
        const b = berths.find((x) => x.id === s.assignedBerthId);
        return b ? (
          <span className="font-semibold text-teal-300">{b.code}</span>
        ) : (
          <span className="text-xs text-slate-500">Unassigned</span>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (s) => (
        <div className="flex gap-2">
          {s.status !== 'departed' && (
            <button
              onClick={() => setSelectedShipForBerth(s)}
              className="rounded-lg border border-teal-500/40 bg-teal-500/15 px-2.5 py-1 text-xs font-medium text-teal-300 hover:bg-teal-500/25"
            >
              {s.assignedBerthId ? 'Reassign' : 'Allocate Berth'}
            </button>
          )}
          {s.assignedBerthId && (
            <button
              onClick={() => releaseBerth(s.assignedBerthId!)}
              className="rounded-lg border border-navy-600 bg-navy-950 px-2.5 py-1 text-xs text-slate-300 hover:border-amber-400 hover:text-amber-300"
            >
              Depart
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Ship &amp; Dock Management</h1>
          <p className="text-sm text-slate-400">
            Register incoming vessels, evaluate berth suitability, and allocate docks with manual override.
          </p>
        </div>
        <button
          onClick={() => setShowRegisterModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-400 px-4 py-2 text-xs font-bold text-navy-950 transition hover:bg-teal-300"
        >
          <Plus className="h-4 w-4" /> Register Incoming Ship
        </button>
      </div>

      {/* Berth Status Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {berths.map((berth) => {
          const dockedShip = ships.find((s) => s.id === berth.assignedShipId);
          return (
            <Card
              key={berth.id}
              title={`${berth.code} — ${berth.name.split('—')[1]?.trim() || berth.name}`}
              action={
                <StatusBadge
                  variant={berth.status === 'available' ? 'operational' : 'info'}
                  label={berth.status}
                />
              }
            >
              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Dimensions</span>
                  <span>
                    Max {berth.maxLengthMeters}m · Draft {berth.maxDraftMeters}m
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Assigned Vessel</span>
                  <span className="font-semibold text-white">
                    {dockedShip ? dockedShip.name : 'None (Open)'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Stationed Cranes</span>
                  <span>{berth.craneIds.length} cranes</span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Ships Table */}
      <Card title="Vessel Registry & Berth Schedule">
        <DataTable
          data={filteredShips}
          columns={columns}
          keyExtractor={(s) => s.id}
          searchPlaceholder="Search vessel name, IMO, or cargo..."
          searchFilter={(s, q) =>
            s.name.toLowerCase().includes(q) ||
            s.imo.toLowerCase().includes(q) ||
            s.cargoType.toLowerCase().includes(q)
          }
          filterSlot={
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-navy-700 bg-navy-950 px-3 py-1.5 text-xs text-slate-200 focus:border-teal-400 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="approaching">Approaching</option>
              <option value="berthed">Berthed</option>
              <option value="unloading">Unloading</option>
              <option value="departed">Departed</option>
            </select>
          }
        />
      </Card>

      {/* Register Ship Modal */}
      <Modal
        open={showRegisterModal}
        title="Register Incoming Vessel"
        onClose={() => setShowRegisterModal(false)}
      >
        <form onSubmit={handleRegister} className="space-y-4 text-sm">
          {formError && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-300">
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-300">Ship Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. MV Aurora Carrier"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">IMO Number *</label>
              <input
                type="text"
                required
                value={imo}
                onChange={(e) => setImo(e.target.value)}
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">ETA</label>
              <input
                type="datetime-local"
                value={eta}
                onChange={(e) => setEta(e.target.value)}
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Container Count (TEU)</label>
              <input
                type="number"
                min={1}
                value={containerCount}
                onChange={(e) => setContainerCount(Number(e.target.value))}
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white focus:border-teal-400 focus:outline-none"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Flag Code</label>
              <input
                type="text"
                maxLength={3}
                value={flag}
                onChange={(e) => setFlag(e.target.value)}
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Length (m)</label>
              <input
                type="number"
                min={50}
                max={420}
                value={lengthMeters}
                onChange={(e) => setLengthMeters(Number(e.target.value))}
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Draft (m)</label>
              <input
                type="number"
                step="0.1"
                min={5}
                max={18}
                value={draftMeters}
                onChange={(e) => setDraftMeters(Number(e.target.value))}
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-300">Cargo Manifest Summary</label>
            <input
              type="text"
              value={cargoType}
              onChange={(e) => setCargoType(e.target.value)}
              className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-white focus:border-teal-400 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowRegisterModal(false)}
              className="rounded-lg border border-navy-700 px-4 py-2 text-xs text-slate-300 hover:bg-navy-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-400 px-4 py-2 text-xs font-bold text-navy-950 hover:bg-teal-300"
            >
              <ShipIcon className="h-3.5 w-3.5" /> Register &amp; Recommend Berth
            </button>
          </div>
        </form>
      </Modal>

      {/* Berth Allocation Modal */}
      <Modal
        open={Boolean(selectedShipForBerth)}
        title={`Berth Allocation — ${selectedShipForBerth?.name || ''}`}
        onClose={() => setSelectedShipForBerth(null)}
        maxWidthClass="max-w-xl"
      >
        {selectedShipForBerth && (
          <div className="space-y-4">
            <div className="rounded-lg border border-navy-700 bg-navy-950 p-3 text-xs text-slate-300">
              Vessel Specs: <strong>{selectedShipForBerth.lengthMeters}m</strong> length ·{' '}
              <strong>{selectedShipForBerth.draftMeters}m</strong> draft · Priority{' '}
              <strong className="uppercase text-teal-300">{selectedShipForBerth.priority}</strong>
            </div>

            <div className="space-y-2.5">
              {berthRecommendations.map((rec, idx) => (
                <div
                  key={rec.berth.id}
                  className={`rounded-xl border p-3.5 ${
                    idx === 0
                      ? 'border-teal-400/50 bg-teal-500/10'
                      : 'border-navy-700 bg-navy-950/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Anchor className="h-4 w-4 text-teal-400" />
                      <span className="font-display font-bold text-white">{rec.berth.name}</span>
                      {idx === 0 && (
                        <span className="rounded-full bg-teal-400 px-2 py-0.5 text-[10px] font-bold text-navy-950">
                          RECOMMENDED
                        </span>
                      )}
                    </div>
                    <span className="font-display text-sm font-bold text-teal-300">
                      Score: {rec.score}/100
                    </span>
                  </div>
                  <ul className="mt-2 space-y-0.5 text-xs text-slate-300">
                    {rec.reasons.map((r) => (
                      <li key={r}>• {r}</li>
                    ))}
                  </ul>
                  <div className="mt-3 flex justify-end">
                    <button
                      onClick={() => {
                        assignShipToBerth(selectedShipForBerth.id, rec.berth.id);
                        setSelectedShipForBerth(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal-400 px-3 py-1.5 text-xs font-bold text-navy-950 hover:bg-teal-300"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {idx === 0 ? 'Approve Recommended Berth' : 'Manual Override to This Berth'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
