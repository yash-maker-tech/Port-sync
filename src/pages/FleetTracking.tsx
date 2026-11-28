import React, { useState } from 'react';
import { Cpu, Fuel, Truck, Wrench } from 'lucide-react';
import { usePortStore } from '../store/usePortStore';
import { Vehicle } from '../models/types';
import { Card } from '../components/ui/Card';
import { DataTable, Column } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/StatusBadge';

export const FleetTracking: React.FC = () => {
  const { cranes, vehicles, updateVehicleStatus, updateCraneStatus } = usePortStore();
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [tab, setTab] = useState<'vehicles' | 'cranes'>('vehicles');

  const filteredVehicles = vehicles.filter((v) =>
    typeFilter === 'all' ? true : v.type === typeFilter
  );

  const vehicleColumns: Column<Vehicle>[] = [
    {
      key: 'code',
      header: 'Vehicle ID',
      render: (v) => (
        <div>
          <p className="font-semibold text-white">{v.code}</p>
          <p className="text-xs text-slate-400">{v.type}</p>
        </div>
      ),
    },
    {
      key: 'zone',
      header: 'Current Location',
      render: (v) => <span className="text-xs text-slate-200">{v.currentZone}</span>,
    },
    {
      key: 'fuel',
      header: 'Fuel %',
      render: (v) => (
        <div className="flex items-center gap-2 text-xs">
          <Fuel className={`h-3.5 w-3.5 ${v.fuelLevel <= 25 ? 'text-amber-400' : 'text-teal-400'}`} />
          <span className={v.fuelLevel <= 25 ? 'font-bold text-amber-300' : 'text-slate-200'}>
            {v.fuelLevel}%
          </span>
        </div>
      ),
    },
    {
      key: 'health',
      header: 'Health',
      render: (v) => <span className="text-xs font-semibold text-white">{v.health}%</span>,
    },
    {
      key: 'status',
      header: 'Availability',
      render: (v) => (
        <StatusBadge
          variant={v.status}
          label={v.isAvailable ? 'Available' : v.status === 'critical' ? 'Offline' : 'Assigned'}
        />
      ),
    },
    {
      key: 'task',
      header: 'Assigned Task',
      render: (v) => (
        <span className="text-xs text-slate-300">{v.assignedTask || 'Standby'}</span>
      ),
    },
    {
      key: 'maint',
      header: 'Maintenance',
      render: (v) => (
        <StatusBadge
          variant={
            v.maintenanceStatus === 'Required'
              ? 'critical'
              : v.maintenanceStatus === 'Due Soon'
              ? 'warning'
              : 'operational'
          }
          label={v.maintenanceStatus}
          showDot={false}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Controls',
      render: (v) => (
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() =>
              updateVehicleStatus(v.id, {
                isAvailable: !v.isAvailable,
                assignedTask: !v.isAvailable ? undefined : 'Assigned: Yard Haul',
              })
            }
            className="rounded border border-navy-600 bg-navy-950 px-2 py-1 text-[11px] text-slate-200 hover:border-teal-400"
          >
            {v.isAvailable ? 'Assign' : 'Release'}
          </button>
          {v.fuelLevel < 50 && (
            <button
              onClick={() =>
                updateVehicleStatus(v.id, { fuelLevel: 95, status: 'operational' })
              }
              className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[11px] text-amber-300 hover:bg-amber-500/20"
            >
              Refuel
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
          <h1 className="font-display text-2xl font-bold text-white">
            Fleet &amp; Equipment Tracking
          </h1>
          <p className="text-sm text-slate-400">
            Simulated GPS/IoT telemetry across 8 quay cranes and 20 port vehicles.
          </p>
        </div>
        <div className="flex rounded-lg border border-navy-700 bg-navy-900 p-1 text-xs">
          <button
            onClick={() => setTab('vehicles')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold ${
              tab === 'vehicles' ? 'bg-teal-400 text-navy-950' : 'text-slate-300'
            }`}
          >
            <Truck className="h-3.5 w-3.5" /> Vehicles ({vehicles.length})
          </button>
          <button
            onClick={() => setTab('cranes')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold ${
              tab === 'cranes' ? 'bg-teal-400 text-navy-950' : 'text-slate-300'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" /> Cranes ({cranes.length})
          </button>
        </div>
      </div>

      {/* Visual Equipment Position Mini-Layout */}
      <Card title="Simulated Equipment Location Map" subtitle="Live zone distribution">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {[
            'Berth 1 Quay',
            'Berth 2 Quay',
            'Yard Block A',
            'Yard Block B',
            'Yard Block C2',
            'Warehouse Lane',
            'Rail Siding',
          ].map((zone) => {
            const zoneVehicles = vehicles.filter((v) => v.currentZone === zone);
            return (
              <div
                key={zone}
                className="rounded-xl border border-navy-700/80 bg-navy-950/80 p-3 text-xs"
              >
                <p className="font-semibold text-teal-300">{zone}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {zoneVehicles.length} vehicle(s)
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {zoneVehicles.map((v) => (
                    <span
                      key={v.id}
                      title={`${v.code} · Fuel ${v.fuelLevel}% · Health ${v.health}%`}
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        v.status === 'critical'
                          ? 'bg-rose-500/20 text-rose-300'
                          : v.status === 'warning'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {v.code}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {tab === 'vehicles' ? (
        <Card title="Port Fleet Roster">
          <DataTable
            data={filteredVehicles}
            columns={vehicleColumns}
            keyExtractor={(v) => v.id}
            searchPlaceholder="Search vehicle ID, zone, or task..."
            searchFilter={(v, q) =>
              v.code.toLowerCase().includes(q) ||
              v.currentZone.toLowerCase().includes(q) ||
              (v.assignedTask || '').toLowerCase().includes(q)
            }
            filterSlot={
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="rounded-lg border border-navy-700 bg-navy-950 px-3 py-1.5 text-xs text-slate-200 focus:border-teal-400 focus:outline-none"
              >
                <option value="all">All Vehicle Types</option>
                <option value="Terminal Truck">Terminal Truck</option>
                <option value="Forklift">Forklift</option>
                <option value="Reach Stacker">Reach Stacker</option>
                <option value="AGV Carrier">AGV Carrier</option>
              </select>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {cranes.map((c) => (
            <Card
              key={c.id}
              title={`${c.code} — ${c.name}`}
              action={<StatusBadge variant={c.status} label={c.status} />}
            >
              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Type</span>
                  <span>{c.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Health</span>
                  <span className="font-semibold text-white">{c.health}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Rate</span>
                  <span>{c.liftsPerHour} lifts/hr</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Operating Hours</span>
                  <span>{c.totalOperatingHours} hrs</span>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() =>
                      updateCraneStatus(c.id, {
                        isAvailable: !c.isAvailable,
                        status: !c.isAvailable ? 'operational' : 'inactive',
                      })
                    }
                    className="flex-1 rounded-lg border border-navy-600 bg-navy-950 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-teal-400"
                  >
                    {c.isAvailable ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    onClick={() =>
                      updateCraneStatus(c.id, { health: 98, status: 'operational', isAvailable: true })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-500/20 px-2.5 py-1.5 text-xs font-medium text-teal-300 hover:bg-teal-500/30"
                  >
                    <Wrench className="h-3 w-3" /> Service
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
