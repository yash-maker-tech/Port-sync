import React from 'react';
import { AlertTriangle, CheckCircle2, Fuel, Leaf, Wrench } from 'lucide-react';
import { usePortStore } from '../store/usePortStore';
import { analyticsService } from '../services/analyticsService';
import { StatCard } from '../components/ui/StatCard';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';

export const SustainabilityMaintenance: React.FC = () => {
  const state = usePortStore();
  const kpis = analyticsService.computeKPIs(state);
  const predictiveFlags = analyticsService.getPredictiveMaintenanceFlags(state.cranes, state.vehicles);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">
          Sustainability &amp; Predictive Maintenance
        </h1>
        <p className="text-sm text-slate-400">
          Simulated fuel &amp; carbon emissions per move, equipment service schedules, and rule-based health warnings.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Fleet Fuel"
          value={`${kpis.totalFuelLiters} L`}
          subtext="Simulated shift consumption"
          icon={<Fuel className="h-5 w-5" />}
          tone="yellow"
        />
        <StatCard
          label="Estimated CO₂ Emissions"
          value={`${kpis.totalCo2Kg} kg`}
          subtext="2.68 kg CO₂ / liter diesel"
          icon={<Leaf className="h-5 w-5" />}
          tone="green"
        />
        <StatCard
          label="Emissions / Container"
          value={`${kpis.co2PerContainerKg} kg`}
          subtext={`Across ${state.containers.length} tracked containers`}
          icon={<Leaf className="h-5 w-5" />}
          tone="teal"
        />
        <StatCard
          label="Predictive Flags"
          value={predictiveFlags.length}
          subtext="Rule-based health & hours threshold"
          icon={<Wrench className="h-5 w-5" />}
          tone={predictiveFlags.length > 0 ? 'red' : 'green'}
        />
      </div>

      <Card
        title="Rule-Based Predictive Maintenance Alerts"
        subtitle="Triggered when asset health < 78% or operating hours exceed 2,200h"
      >
        {predictiveFlags.length === 0 ? (
          <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 p-4 text-sm text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
            All cranes and fleet vehicles are within healthy operating thresholds.
          </div>
        ) : (
          <div className="space-y-2.5">
            {predictiveFlags.map((flag) => (
              <div
                key={flag.assetId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-navy-800 bg-navy-950/80 p-3.5 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <AlertTriangle
                      className={`h-4 w-4 ${
                        flag.risk === 'Critical' ? 'text-rose-400' : 'text-amber-400'
                      }`}
                    />
                    <span className="font-semibold text-white">
                      {flag.code} — {flag.name} ({flag.category})
                    </span>
                    <StatusBadge
                      variant={flag.risk === 'Critical' ? 'critical' : 'warning'}
                      label={`Health ${flag.health}%`}
                    />
                  </div>
                  <p className="text-slate-300">{flag.ruleReason}</p>
                  <p className="text-slate-500">Service Due: {flag.nextDue}</p>
                </div>

                <button
                  onClick={() => {
                    if (flag.category === 'Crane') {
                      state.updateCraneStatus(flag.assetId, {
                        health: 96,
                        status: 'operational',
                        isAvailable: true,
                      });
                    } else {
                      state.updateVehicleStatus(flag.assetId, {
                        health: 95,
                        maintenanceStatus: 'OK',
                        status: 'operational',
                        isAvailable: true,
                      });
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-400 px-3 py-1.5 font-bold text-navy-950 hover:bg-teal-300"
                >
                  <Wrench className="h-3.5 w-3.5" /> Complete Service
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="Crane Service History &amp; Power Profile">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          {state.cranes.map((c) => (
            <div key={c.id} className="rounded-xl border border-navy-800 bg-navy-950/70 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">{c.name}</span>
                <StatusBadge variant={c.status} label={`${c.health}%`} />
              </div>
              <p className="mt-1 text-slate-400">
                {c.fuelOrPowerType} · {c.energyUsageKwh} kWh
              </p>
              <p className="mt-1 text-slate-400">Last: {c.lastServiceDate}</p>
              <p className="text-teal-300">Next Due: {c.nextServiceDue}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
