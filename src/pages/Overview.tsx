import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Anchor,
  ArrowRight,
  Boxes,
  Clock,
  Cpu,
  Send,
  Ship as ShipIcon,
  Truck,
  Warehouse,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePortStore } from '../store/usePortStore';
import { analyticsService } from '../services/analyticsService';
import { StatCard } from '../components/ui/StatCard';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';

export const Overview: React.FC = () => {
  const navigate = useNavigate();
  const state = usePortStore();
  const kpis = analyticsService.computeKPIs(state);
  const insights = analyticsService.generateOperationalInsights(state);
  const activitySeries = analyticsService.getHourlyActivitySeries();

  const utilizationData = [
    { name: 'Berths', pct: Math.round((kpis.activeBerths / Math.max(1, kpis.totalBerths)) * 100) },
    {
      name: 'Cranes',
      pct: Math.round(
        (state.cranes.filter((c) => c.assignedShipId).length / Math.max(1, kpis.totalCranes)) * 100
      ),
    },
    {
      name: 'Fleet',
      pct: Math.round(
        (state.vehicles.filter((v) => !v.isAvailable).length / Math.max(1, kpis.totalVehicles)) * 100
      ),
    },
    { name: 'Warehouse', pct: kpis.warehouseUtilizationPct },
  ];

  const activeAlerts = state.alerts.filter((a) => a.status !== 'resolved').slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            GOES Port Operational Overview
          </h1>
          <p className="text-sm text-slate-400">
            Unified real-time state across berths, quay cranes, fleet, yard, warehouses &amp; dispatch.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate('/digital-twin')}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-400 px-4 py-2 text-xs font-bold text-navy-950 transition hover:bg-teal-300"
          >
            Open Live Digital Twin <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => navigate('/demo')}
            className="inline-flex items-center gap-2 rounded-lg border border-navy-700 bg-navy-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-teal-400"
          >
            Guided Demo Mode
          </button>
        </div>
      </div>

      {/* 8 Core KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Ships in Port"
          value={kpis.shipsInPort}
          subtext={`${kpis.approachingShips} approaching channel`}
          icon={<ShipIcon className="h-5 w-5" />}
          tone="blue"
        />
        <StatCard
          label="Active Berths"
          value={`${kpis.activeBerths} / ${kpis.totalBerths}`}
          subtext="5–7 min berth window target"
          icon={<Anchor className="h-5 w-5" />}
          tone="teal"
        />
        <StatCard
          label="Available Cranes"
          value={`${kpis.availableCranes} / ${kpis.totalCranes}`}
          subtext="STS & Mobile Harbor cranes"
          icon={<Cpu className="h-5 w-5" />}
          tone={kpis.availableCranes >= 6 ? 'green' : 'yellow'}
        />
        <StatCard
          label="Active Vehicles"
          value={`${kpis.activeVehicles} / ${kpis.totalVehicles}`}
          subtext="Trucks, forklifts & AGVs"
          icon={<Truck className="h-5 w-5" />}
          tone="teal"
        />
        <StatCard
          label="Containers in Yard"
          value={kpis.containersInYard}
          subtext={`${state.containers.length} tracked in pipeline`}
          icon={<Boxes className="h-5 w-5" />}
          tone="blue"
        />
        <StatCard
          label="Warehouse Utilization"
          value={`${kpis.warehouseUtilizationPct}%`}
          subtext={`${state.warehouses.length} active facilities`}
          icon={<Warehouse className="h-5 w-5" />}
          tone={kpis.warehouseUtilizationPct >= 85 ? 'yellow' : 'green'}
        />
        <StatCard
          label="Pending Dispatches"
          value={kpis.pendingDispatches}
          subtext="Rail & road schedule queue"
          icon={<Send className="h-5 w-5" />}
          tone="yellow"
        />
        <StatCard
          label="Port Health Score"
          value={`${kpis.portHealthScore} / 100`}
          subtext="Composite asset & flow index"
          icon={<Activity className="h-5 w-5" />}
          tone={kpis.portHealthScore >= 80 ? 'green' : 'yellow'}
        />
      </div>

      {/* Charts + Health Gauge Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card
          title="Operational Activity (Simulated Throughput)"
          subtitle="Hourly container moves & crane utilization"
          className="lg:col-span-6"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activitySeries}>
                <defs>
                  <linearGradient id="tealGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2DD4BF" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2DD4BF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#13335A" />
                <XAxis dataKey="hour" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A1C33',
                    borderColor: '#1B4575',
                    borderRadius: '8px',
                    color: '#F1F5F9',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="containersMoved"
                  name="Containers Moved"
                  stroke="#2DD4BF"
                  strokeWidth={2}
                  fill="url(#tealGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Resource Utilization"
          subtitle="Live capacity share across port subsystems"
          className="lg:col-span-3"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={utilizationData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#13335A" />
                <XAxis type="number" domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                <YAxis type="category" dataKey="name" stroke="#CBD5E1" fontSize={11} width={75} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A1C33',
                    borderColor: '#1B4575',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="pct" name="Utilization %" fill="#38BDF8" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Port Health & Status" subtitle="Live composite score" className="lg:col-span-3">
          <div className="flex flex-col items-center justify-center py-3">
            <svg viewBox="0 0 180 110" className="w-48">
              <path
                d="M 20 95 A 70 70 0 0 1 160 95"
                fill="none"
                stroke="#13335A"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <path
                d="M 20 95 A 70 70 0 0 1 160 95"
                fill="none"
                stroke="#2DD4BF"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={`${Math.round((kpis.portHealthScore / 100) * 220)} 220`}
              />
              <text x="90" y="78" textAnchor="middle" fill="#FFFFFF" fontSize="28" fontWeight="700">
                {kpis.portHealthScore}
              </text>
              <text x="90" y="96" textAnchor="middle" fill="#94A3B8" fontSize="10">
                PORT HEALTH SCORE
              </text>
            </svg>
            <div className="mt-3 w-full space-y-1.5 text-xs">
              <div className="flex justify-between rounded-lg bg-navy-950 px-3 py-1.5">
                <span className="text-slate-400">Berths Occupied</span>
                <span className="font-semibold text-white">
                  {kpis.activeBerths} / {kpis.totalBerths}
                </span>
              </div>
              <div className="flex justify-between rounded-lg bg-navy-950 px-3 py-1.5">
                <span className="text-slate-400">Active Alerts</span>
                <span className="font-semibold text-amber-300">
                  {state.alerts.filter((a) => a.status === 'active').length}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Ship Timeline + Alerts + Insights */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card
          title="Ship Arrival & Berth Timeline"
          subtitle="Live vessel schedule"
          action={
            <button
              onClick={() => navigate('/ships')}
              className="text-xs font-semibold text-teal-400 hover:underline"
            >
              Manage Ships
            </button>
          }
          className="lg:col-span-4"
        >
          <div className="space-y-2.5">
            {state.ships.slice(0, 5).map((ship) => (
              <div
                key={ship.id}
                className="flex items-center justify-between rounded-lg border border-navy-800 bg-navy-950/70 px-3 py-2.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-white">{ship.name}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-slate-400">
                    <Clock className="h-3 w-3" />
                    {new Date(ship.eta).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ·{' '}
                    {ship.containerCount} TEU
                  </p>
                </div>
                <StatusBadge
                  variant={
                    ship.status === 'unloading' || ship.status === 'berthed'
                      ? 'operational'
                      : ship.delayMinutes > 0
                      ? 'warning'
                      : 'info'
                  }
                  label={ship.status.replace('_', ' ')}
                />
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="Recent Operational Alerts"
          subtitle="Requires operator acknowledgement"
          action={
            <button
              onClick={() => navigate('/alerts')}
              className="text-xs font-semibold text-teal-400 hover:underline"
            >
              Alert Center
            </button>
          }
          className="lg:col-span-4"
        >
          <div className="space-y-2.5">
            {activeAlerts.map((alert) => (
              <div
                key={alert.id}
                className="rounded-lg border border-navy-800 bg-navy-950/70 p-3 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-100">
                    <AlertTriangle
                      className={`h-3.5 w-3.5 shrink-0 ${
                        alert.severity === 'critical'
                          ? 'text-rose-400'
                          : alert.severity === 'warning'
                          ? 'text-amber-400'
                          : 'text-sky-400'
                      }`}
                    />
                    {alert.title}
                  </div>
                  <StatusBadge
                    variant={
                      alert.severity === 'critical'
                        ? 'critical'
                        : alert.severity === 'warning'
                        ? 'warning'
                        : 'info'
                    }
                    label={alert.status}
                  />
                </div>
                <p className="mt-1 text-slate-400">{alert.message}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="Simulated Operational Insights"
          subtitle="Rule-based recommendations from live port state"
          className="lg:col-span-4"
        >
          <div className="space-y-2.5">
            {insights.map((ins) => (
              <div
                key={ins.id}
                className="rounded-lg border border-teal-500/25 bg-teal-500/5 p-3 text-xs"
              >
                <p className="font-semibold text-teal-300">{ins.title}</p>
                <p className="mt-1 text-slate-300">{ins.action}</p>
              </div>
            ))}
            <div className="rounded-lg bg-navy-950 px-3 py-2 text-[11px] text-slate-500">
              Note: Insights are computed deterministically from simulated port telemetry.
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
