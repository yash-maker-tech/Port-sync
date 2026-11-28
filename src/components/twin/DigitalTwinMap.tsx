import React, { useState } from 'react';
import { usePortStore } from '../../store/usePortStore';
import { AssetHealthStatus } from '../../models/types';
import { StatusBadge } from '../ui/StatusBadge';
import { Anchor, Boxes, Cpu, Train, Truck, Warehouse as WhIcon, Wrench } from 'lucide-react';

export type SelectedTwinAsset =
  | { kind: 'ship'; id: string }
  | { kind: 'berth'; id: string }
  | { kind: 'crane'; id: string }
  | { kind: 'vehicle'; id: string }
  | { kind: 'yard'; id: string }
  | { kind: 'warehouse'; id: string }
  | null;

const statusColor = (status: AssetHealthStatus) => {
  switch (status) {
    case 'operational':
      return '#10B981'; // Green
    case 'warning':
      return '#F59E0B'; // Yellow/Amber
    case 'critical':
      return '#EF4444'; // Red
    case 'inactive':
    default:
      return '#64748B'; // Grey
  }
};

export const DigitalTwinMap: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const {
    ships,
    berths,
    cranes,
    vehicles,
    yardBlocks,
    warehouses,
    activeSimulation,
    updateCraneStatus,
    updateVehicleStatus,
    unloadNextBatchForShip,
  } = usePortStore();

  const [selected, setSelected] = useState<SelectedTwinAsset>({ kind: 'crane', id: 'crane-3' });

  // Determine effective crane state (overlaying simulation if active)
  const getEffectiveCraneStatus = (craneId: string, baseStatus: AssetHealthStatus): AssetHealthStatus => {
    if (!activeSimulation) return baseStatus;
    if (craneId === activeSimulation.failedCrane.id) return 'critical';
    if (activeSimulation.replacementCrane?.id === craneId) return 'operational';
    return baseStatus;
  };

  const renderInspector = () => {
    if (!selected) {
      return (
        <div className="flex h-full flex-col items-center justify-center p-6 text-center text-slate-400">
          <Cpu className="mb-2 h-8 w-8 text-teal-400/70" />
          <p className="text-sm font-medium text-slate-200">Select any port asset</p>
          <p className="mt-1 text-xs">
            Click a ship, berth, crane, truck, yard block, or warehouse on the Digital Twin to inspect live telemetry.
          </p>
        </div>
      );
    }

    if (selected.kind === 'crane') {
      const crane = cranes.find((c) => c.id === selected.id);
      if (!crane) return null;
      const effStatus = getEffectiveCraneStatus(crane.id, crane.status);
      const berth = berths.find((b) => b.id === crane.berthId);
      const ship = ships.find((s) => s.id === crane.assignedShipId);

      return (
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-400">
                Quay Crane Asset
              </span>
              <h4 className="font-display text-lg font-bold text-white">{crane.name}</h4>
              <p className="text-xs text-slate-400">
                {crane.type} · {berth?.code || 'Unassigned'}
              </p>
            </div>
            <StatusBadge variant={effStatus} label={effStatus} />
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-lg bg-navy-950 p-2.5">
              <p className="text-slate-400">Health</p>
              <p className="mt-0.5 font-semibold text-white">{crane.health}%</p>
            </div>
            <div className="rounded-lg bg-navy-950 p-2.5">
              <p className="text-slate-400">Throughput</p>
              <p className="mt-0.5 font-semibold text-white">{crane.liftsPerHour} lifts/hr</p>
            </div>
            <div className="rounded-lg bg-navy-950 p-2.5">
              <p className="text-slate-400">Power</p>
              <p className="mt-0.5 font-semibold text-white">{crane.fuelOrPowerType}</p>
            </div>
            <div className="rounded-lg bg-navy-950 p-2.5">
              <p className="text-slate-400">Assigned Ship</p>
              <p className="mt-0.5 truncate font-semibold text-white">{ship?.name || 'Standby'}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() =>
                updateCraneStatus(crane.id, {
                  isAvailable: !crane.isAvailable,
                  status: !crane.isAvailable ? 'operational' : 'inactive',
                })
              }
              className="flex-1 rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-xs font-medium text-slate-200 hover:border-teal-400"
            >
              {crane.isAvailable ? 'Set Inactive' : 'Restore Operational'}
            </button>
            <button
              onClick={() =>
                updateCraneStatus(crane.id, {
                  health: 98,
                  status: 'operational',
                  isAvailable: true,
                })
              }
              className="inline-flex items-center gap-1 rounded-lg bg-teal-500/20 px-3 py-2 text-xs font-medium text-teal-300 hover:bg-teal-500/30"
            >
              <Wrench className="h-3.5 w-3.5" /> Service
            </button>
          </div>
        </div>
      );
    }

    if (selected.kind === 'ship') {
      const ship = ships.find((s) => s.id === selected.id);
      if (!ship) return null;
      const pct = Math.round((ship.unloadedCount / Math.max(1, ship.containerCount)) * 100);
      return (
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-400">
                Vessel
              </span>
              <h4 className="font-display text-lg font-bold text-white">{ship.name}</h4>
              <p className="text-xs text-slate-400">
                {ship.imo} · {ship.cargoType}
              </p>
            </div>
            <StatusBadge
              variant={ship.status === 'unloading' || ship.status === 'berthed' ? 'operational' : 'info'}
              label={ship.status.replace('_', ' ')}
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>Unloading Progress</span>
              <span>
                {ship.unloadedCount} / {ship.containerCount} ({pct}%)
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-navy-950">
              <div className="h-full bg-teal-400 transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-navy-950 p-2.5">
              <p className="text-slate-400">Priority</p>
              <p className="mt-0.5 font-semibold uppercase text-white">{ship.priority}</p>
            </div>
            <div className="rounded-lg bg-navy-950 p-2.5">
              <p className="text-slate-400">Berth Window</p>
              <p className="mt-0.5 font-semibold text-white">{ship.berthWindowMinutes} min</p>
            </div>
          </div>

          {ship.assignedBerthId && (
            <button
              onClick={() => unloadNextBatchForShip(ship.id, 30)}
              className="w-full rounded-lg bg-teal-500 px-3 py-2 text-xs font-semibold text-navy-950 hover:bg-teal-400"
            >
              Simulate Unload +30 Containers
            </button>
          )}
        </div>
      );
    }

    if (selected.kind === 'vehicle') {
      const veh = vehicles.find((v) => v.id === selected.id);
      if (!veh) return null;
      return (
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-400">
                Fleet Vehicle
              </span>
              <h4 className="font-display text-lg font-bold text-white">{veh.code}</h4>
              <p className="text-xs text-slate-400">
                {veh.name} · {veh.currentZone}
              </p>
            </div>
            <StatusBadge variant={veh.status} label={veh.status} />
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-navy-950 p-2.5">
              <p className="text-slate-400">Fuel Level</p>
              <p className="mt-0.5 font-semibold text-white">{veh.fuelLevel}%</p>
            </div>
            <div className="rounded-lg bg-navy-950 p-2.5">
              <p className="text-slate-400">Health</p>
              <p className="mt-0.5 font-semibold text-white">{veh.health}%</p>
            </div>
          </div>
          <div className="rounded-lg bg-navy-950 p-2.5 text-xs">
            <p className="text-slate-400">Assigned Task</p>
            <p className="mt-0.5 font-medium text-slate-200">{veh.assignedTask || 'Idle — Ready for dispatch'}</p>
          </div>
          <button
            onClick={() =>
              updateVehicleStatus(veh.id, {
                fuelLevel: 95,
                status: 'operational',
                isAvailable: true,
              })
            }
            className="w-full rounded-lg border border-teal-500/40 bg-teal-500/15 px-3 py-2 text-xs font-medium text-teal-300 hover:bg-teal-500/25"
          >
            Refuel & Mark Ready
          </button>
        </div>
      );
    }

    if (selected.kind === 'yard') {
      const yb = yardBlocks.find((y) => y.id === selected.id);
      if (!yb) return null;
      const pct = Math.round((yb.occupied / yb.capacity) * 100);
      return (
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                Yard Staging Block
              </span>
              <h4 className="font-display text-lg font-bold text-white">Block {yb.code}</h4>
              <p className="text-xs text-slate-400">{yb.zone}</p>
            </div>
            <StatusBadge variant={yb.status} label={`${pct}% full`} />
          </div>
          <div className="rounded-lg bg-navy-950 p-3 text-xs">
            <p className="text-slate-400">Occupancy</p>
            <p className="mt-1 text-base font-bold text-white">
              {yb.occupied} / {yb.capacity} TEU
            </p>
            {pct >= 85 && (
              <p className="mt-2 text-amber-300">
                Recommendation: Reroute incoming containers to Warehouse B to prevent truck queuing.
              </p>
            )}
          </div>
        </div>
      );
    }

    if (selected.kind === 'warehouse') {
      const wh = warehouses.find((w) => w.id === selected.id);
      if (!wh) return null;
      const pct = Math.round((wh.occupied / wh.capacity) * 100);
      return (
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-400">
                Warehouse Facility
              </span>
              <h4 className="font-display text-lg font-bold text-white">{wh.name}</h4>
              <p className="text-xs text-slate-400">{wh.specialty}</p>
            </div>
            <StatusBadge variant={wh.status} label={`${pct}%`} />
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-navy-950 p-2.5">
              <p className="text-slate-400">Occupied / Cap</p>
              <p className="mt-0.5 font-semibold text-white">
                {wh.occupied} / {wh.capacity}
              </p>
            </div>
            <div className="rounded-lg bg-navy-950 p-2.5">
              <p className="text-slate-400">In / Out Queue</p>
              <p className="mt-0.5 font-semibold text-white">
                +{wh.incomingContainers} / -{wh.outgoingContainers}
              </p>
            </div>
          </div>
        </div>
      );
    }

    if (selected.kind === 'berth') {
      const berth = berths.find((b) => b.id === selected.id);
      if (!berth) return null;
      const ship = ships.find((s) => s.id === berth.assignedShipId);
      return (
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-400">
                Berth Slot
              </span>
              <h4 className="font-display text-lg font-bold text-white">{berth.name}</h4>
              <p className="text-xs text-slate-400">
                Max {berth.maxLengthMeters}m · Draft {berth.maxDraftMeters}m
              </p>
            </div>
            <StatusBadge
              variant={berth.status === 'available' ? 'operational' : 'info'}
              label={berth.status}
            />
          </div>
          <div className="rounded-lg bg-navy-950 p-3 text-xs">
            <p className="text-slate-400">Current Vessel</p>
            <p className="mt-1 font-semibold text-white">{ship ? ship.name : 'Empty — Ready for arrival'}</p>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <div className="xl:col-span-9">
        <div className="overflow-hidden rounded-xl border border-navy-700/80 bg-[#071526] shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-800 bg-navy-900/90 px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2 font-display font-semibold text-slate-100">
              <Anchor className="h-4 w-4 text-teal-400" />
              GOES Port Live Digital Twin
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Operational
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Warning
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Critical
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-500" /> Inactive
              </span>
            </div>
          </div>

          <div className="p-2">
            <svg
              viewBox="0 0 960 520"
              className={`w-full select-none ${compact ? 'max-h-[380px]' : 'max-h-[540px]'}`}
            >
              {/* Water / Channel */}
              <rect x="0" y="0" width="960" height="145" fill="#081E38" />
              <path
                d="M0 32 Q 120 20 240 32 T 480 32 T 720 32 T 960 32"
                fill="none"
                stroke="#164E63"
                strokeWidth="2"
                opacity="0.7"
              />
              <path
                d="M0 56 Q 120 44 240 56 T 480 56 T 720 56 T 960 56"
                fill="none"
                stroke="#0D9488"
                strokeWidth="1.5"
                opacity="0.35"
              />

              {/* Quay Wall */}
              <rect x="0" y="140" width="960" height="14" fill="#1E3A5F" />
              {/* Land / Terminal Apron */}
              <rect x="0" y="154" width="960" height="366" fill="#0A1C33" />

              {/* Internal Port Road Grid */}
              <line x1="40" y1="210" x2="920" y2="210" stroke="#163254" strokeWidth="10" />
              <line x1="580" y1="210" x2="580" y2="455" stroke="#163254" strokeWidth="10" />

              {/* Berths & Ships */}
              {berths.map((berth) => {
                const ship = ships.find((s) => s.id === berth.assignedShipId);
                const approachingShip = !ship
                  ? ships.find((s) => s.status === 'approaching')
                  : undefined;

                return (
                  <g key={berth.id}>
                    {/* Berth pad */}
                    <g
                      className="cursor-pointer"
                      onClick={() => setSelected({ kind: 'berth', id: berth.id })}
                    >
                      <rect
                        x={berth.x - 110}
                        y={136}
                        width={220}
                        height={18}
                        rx={4}
                        fill={berth.status === 'available' ? '#0F766E' : '#1D4ED8'}
                        opacity={0.85}
                      />
                      <text
                        x={berth.x}
                        y={149}
                        textAnchor="middle"
                        fill="#E2E8F0"
                        fontSize="10"
                        fontWeight="700"
                      >
                        {berth.code} · {berth.status.toUpperCase()}
                      </text>
                    </g>

                    {/* Berthed Ship */}
                    {ship && (
                      <g
                        className="cursor-pointer"
                        onClick={() => setSelected({ kind: 'ship', id: ship.id })}
                      >
                        <polygon
                          points={`${berth.x - 95},126 ${berth.x + 95},126 ${berth.x + 110},96 ${berth.x - 110},96`}
                          fill="#3B82F6"
                          stroke={selected?.kind === 'ship' && selected.id === ship.id ? '#2DD4BF' : '#60A5FA'}
                          strokeWidth="2"
                        />
                        {/* Container stacks on vessel */}
                        <rect x={berth.x - 75} y={78} width={34} height={16} rx={2} fill="#2DD4BF" />
                        <rect x={berth.x - 36} y={78} width={34} height={16} rx={2} fill="#E2E8F0" />
                        <rect x={berth.x + 3} y={78} width={34} height={16} rx={2} fill="#FF8A3D" />
                        <text
                          x={berth.x}
                          y={115}
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="10"
                          fontWeight="600"
                        >
                          {ship.name}
                        </text>
                      </g>
                    )}

                    {/* Approaching Ghost Ship (matches slide 7) */}
                    {!ship && approachingShip && (
                      <g
                        className="cursor-pointer"
                        onClick={() => setSelected({ kind: 'ship', id: approachingShip.id })}
                      >
                        <polygon
                          points={`${berth.x - 90},124 ${berth.x + 90},124 ${berth.x + 104},96 ${berth.x - 104},96`}
                          fill="rgba(59,130,246,0.08)"
                          stroke="#94A3B8"
                          strokeWidth="2"
                          strokeDasharray="6 4"
                        />
                        <text
                          x={berth.x}
                          y={114}
                          textAnchor="middle"
                          fill="#94A3B8"
                          fontSize="10"
                          fontWeight="500"
                        >
                          ETA: {approachingShip.name}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* What-If Simulation Reallocation Path */}
              {activeSimulation && activeSimulation.replacementCrane && (
                <g>
                  <line
                    x1={activeSimulation.replacementCrane.x}
                    y1={activeSimulation.replacementCrane.y + 12}
                    x2={activeSimulation.failedCrane.x}
                    y2={activeSimulation.failedCrane.y + 12}
                    stroke="#2DD4BF"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                  />
                  <rect
                    x={(activeSimulation.replacementCrane.x + activeSimulation.failedCrane.x) / 2 - 58}
                    y={184}
                    width={116}
                    height={18}
                    rx={4}
                    fill="#0F766E"
                  />
                  <text
                    x={(activeSimulation.replacementCrane.x + activeSimulation.failedCrane.x) / 2}
                    y={196}
                    textAnchor="middle"
                    fill="#CCFBF1"
                    fontSize="9"
                    fontWeight="700"
                  >
                    WHAT-IF: {activeSimulation.replacementCrane.code} → {activeSimulation.failedCrane.code}
                  </text>
                </g>
              )}

              {/* 8 Quay Cranes */}
              {cranes.map((crane) => {
                const effStatus = getEffectiveCraneStatus(crane.id, crane.status);
                const color = statusColor(effStatus);
                const isSelected = selected?.kind === 'crane' && selected.id === crane.id;
                const isSimTarget =
                  activeSimulation?.failedCrane.id === crane.id ||
                  activeSimulation?.replacementCrane?.id === crane.id;

                return (
                  <g
                    key={crane.id}
                    className="cursor-pointer"
                    onClick={() => setSelected({ kind: 'crane', id: crane.id })}
                  >
                    {(effStatus === 'critical' || effStatus === 'warning' || isSimTarget) && (
                      <circle
                        cx={crane.x}
                        cy={crane.y}
                        r="16"
                        fill="none"
                        stroke={effStatus === 'critical' ? '#EF4444' : '#F59E0B'}
                        strokeWidth="2"
                        strokeDasharray="4 3"
                      />
                    )}
                    <rect
                      x={crane.x - 11}
                      y={crane.y - 11}
                      width={22}
                      height={22}
                      rx={5}
                      fill={color}
                      stroke={isSelected ? '#FFFFFF' : '#0A1C33'}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />
                    <text
                      x={crane.x}
                      y={crane.y + 3}
                      textAnchor="middle"
                      fill="#061120"
                      fontSize="9"
                      fontWeight="800"
                    >
                      {crane.code}
                    </text>
                  </g>
                );
              })}

              {/* 12 Yard Staging Blocks */}
              {yardBlocks.map((yb) => {
                const pct = Math.round((yb.occupied / yb.capacity) * 100);
                const fill =
                  pct >= 85 ? 'rgba(245,158,11,0.32)' : pct >= 65 ? 'rgba(20,184,166,0.22)' : '#112947';
                const stroke = pct >= 85 ? '#F59E0B' : '#1E4068';
                const isSelected = selected?.kind === 'yard' && selected.id === yb.id;

                return (
                  <g
                    key={yb.id}
                    className="cursor-pointer"
                    onClick={() => setSelected({ kind: 'yard', id: yb.id })}
                  >
                    <rect
                      x={yb.x}
                      y={yb.y}
                      width={110}
                      height={52}
                      rx={6}
                      fill={fill}
                      stroke={isSelected ? '#2DD4BF' : stroke}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />
                    <text x={yb.x + 10} y={yb.y + 20} fill="#E2E8F0" fontSize="11" fontWeight="700">
                      Block {yb.code}
                    </text>
                    <text x={yb.x + 10} y={yb.y + 37} fill="#94A3B8" fontSize="10">
                      {yb.occupied}/{yb.capacity} TEU ({pct}%)
                    </text>
                  </g>
                );
              })}

              {/* 4 Warehouses */}
              {warehouses.map((wh) => {
                const pct = Math.round((wh.occupied / wh.capacity) * 100);
                const stroke = pct >= 85 ? '#F59E0B' : '#2DD4BF';
                const isSelected = selected?.kind === 'warehouse' && selected.id === wh.id;

                return (
                  <g
                    key={wh.id}
                    className="cursor-pointer"
                    onClick={() => setSelected({ kind: 'warehouse', id: wh.id })}
                  >
                    <rect
                      x={wh.x}
                      y={wh.y}
                      width={145}
                      height={82}
                      rx={8}
                      fill="#0F2744"
                      stroke={isSelected ? '#FFFFFF' : stroke}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />
                    <text x={wh.x + 12} y={wh.y + 22} fill="#FFFFFF" fontSize="11" fontWeight="700">
                      {wh.code}
                    </text>
                    <text x={wh.x + 12} y={wh.y + 38} fill="#94A3B8" fontSize="9.5">
                      {wh.specialty}
                    </text>
                    {/* Capacity bar */}
                    <rect x={wh.x + 12} y={wh.y + 50} width={120} height={8} rx={4} fill="#061120" />
                    <rect
                      x={wh.x + 12}
                      y={wh.y + 50}
                      width={Math.round((120 * pct) / 100)}
                      height={8}
                      rx={4}
                      fill={pct >= 85 ? '#F59E0B' : '#2DD4BF'}
                    />
                    <text x={wh.x + 12} y={wh.y + 72} fill="#CBD5E1" fontSize="9.5">
                      {wh.occupied}/{wh.capacity} ({pct}%)
                    </text>
                  </g>
                );
              })}

              {/* Rail & Road Dispatch Corridor */}
              <g>
                <line x1="40" y1="472" x2="920" y2="472" stroke="#64748B" strokeWidth="3" />
                <line x1="40" y1="482" x2="920" y2="482" stroke="#64748B" strokeWidth="3" />
                <rect x="650" y="463" width="84" height="28" rx={5} fill="#FF8A3D" />
                <text x="692" y="481" textAnchor="middle" fill="#061120" fontSize="10" fontWeight="800">
                  RAIL DISPATCH
                </text>
                <rect x="110" y="463" width="110" height="28" rx={5} fill="#1E3A5F" stroke="#2DD4BF" />
                <text x="165" y="481" textAnchor="middle" fill="#CCFBF1" fontSize="10" fontWeight="700">
                  ROAD GATE B
                </text>
              </g>

              {/* Moving Fleet Vehicles */}
              {vehicles.map((v) => {
                const color = statusColor(v.status);
                const isSelected = selected?.kind === 'vehicle' && selected.id === v.id;
                return (
                  <g
                    key={v.id}
                    className="cursor-pointer transition-all duration-700"
                    onClick={() => setSelected({ kind: 'vehicle', id: v.id })}
                  >
                    <circle
                      cx={v.x}
                      cy={v.y}
                      r={isSelected ? 9 : 6.5}
                      fill={color}
                      stroke="#061120"
                      strokeWidth="2"
                    />
                    {isSelected && (
                      <text
                        x={v.x}
                        y={v.y - 12}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="9"
                        fontWeight="700"
                      >
                        {v.code}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Side Inspector Panel */}
      <div className="xl:col-span-3">
        <div className="h-full rounded-xl border border-navy-700/80 bg-navy-900/90 p-4 shadow-lg">
          <div className="mb-3 flex items-center justify-between border-b border-navy-800 pb-2.5">
            <span className="font-display text-xs font-semibold uppercase tracking-wider text-slate-300">
              Asset Inspector
            </span>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Boxes className="h-3.5 w-3.5" />
              <Truck className="h-3.5 w-3.5" />
              <WhIcon className="h-3.5 w-3.5" />
              <Train className="h-3.5 w-3.5" />
            </div>
          </div>
          {renderInspector()}
        </div>
      </div>
    </div>
  );
};
