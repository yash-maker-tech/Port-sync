import React, { useState } from 'react';
import { AlertTriangle, Check, CheckCircle2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePortStore } from '../store/usePortStore';
import { analyticsService } from '../services/analyticsService';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';

export const AlertsAnalytics: React.FC = () => {
  const { alerts, warehouses, acknowledgeAlert, resolveAlert } = usePortStore();
  const [filter, setFilter] = useState<'all' | 'active' | 'acknowledged' | 'resolved'>('all');

  const activity = analyticsService.getHourlyActivitySeries();
  const turnaroundSeries = [
    { day: 'Mon', hours: 14.2 },
    { day: 'Tue', hours: 13.8 },
    { day: 'Wed', hours: 12.9 },
    { day: 'Thu', hours: 13.4 },
    { day: 'Fri', hours: 12.1 },
    { day: 'Sat', hours: 11.8 },
  ];
  const fuelSeries = [
    { day: 'Mon', liters: 1420 },
    { day: 'Tue', liters: 1380 },
    { day: 'Wed', liters: 1290 },
    { day: 'Thu', liters: 1340 },
    { day: 'Fri', liters: 1210 },
    { day: 'Sat', liters: 1160 },
  ];
  const whSeries = warehouses.map((w) => ({
    name: w.code,
    utilization: Math.round((w.occupied / w.capacity) * 100),
  }));

  const filteredAlerts = alerts.filter((a) => (filter === 'all' ? true : a.status === filter));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">
          Operational Alert Center &amp; Analytics
        </h1>
        <p className="text-sm text-slate-400">
          Acknowledge and resolve live port alerts, and review simulated operational metrics.
        </p>
      </div>

      {/* Alert Center */}
      <Card
        title={`Operational Alerts (${filteredAlerts.length})`}
        action={
          <div className="flex gap-1.5 text-xs">
            {(['all', 'active', 'acknowledged', 'resolved'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-lg px-2.5 py-1 capitalize ${
                  filter === f
                    ? 'bg-teal-400 font-bold text-navy-950'
                    : 'border border-navy-700 bg-navy-950 text-slate-300'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        }
      >
        <div className="space-y-2.5">
          {filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-navy-800 bg-navy-950/70 p-3.5 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <AlertTriangle
                    className={`h-4 w-4 ${
                      alert.severity === 'critical'
                        ? 'text-rose-400'
                        : alert.severity === 'warning'
                        ? 'text-amber-400'
                        : 'text-sky-400'
                    }`}
                  />
                  <span className="font-semibold text-white">{alert.title}</span>
                  <StatusBadge
                    variant={
                      alert.severity === 'critical'
                        ? 'critical'
                        : alert.severity === 'warning'
                        ? 'warning'
                        : 'info'
                    }
                    label={alert.category.replace('_', ' ')}
                    showDot={false}
                  />
                </div>
                <p className="text-slate-300">{alert.message}</p>
                <p className="text-[11px] text-slate-500">
                  {new Date(alert.timestamp).toLocaleTimeString()} · Asset: {alert.assetName || 'Port'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <StatusBadge
                  variant={
                    alert.status === 'resolved'
                      ? 'operational'
                      : alert.status === 'acknowledged'
                      ? 'info'
                      : 'warning'
                  }
                  label={alert.status}
                />
                {alert.status === 'active' && (
                  <button
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1.5 font-medium text-sky-300 hover:bg-sky-500/25"
                  >
                    <Check className="h-3.5 w-3.5" /> Acknowledge
                  </button>
                )}
                {alert.status !== 'resolved' && (
                  <button
                    onClick={() => resolveAlert(alert.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 font-bold text-navy-950 hover:bg-emerald-400"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Analytics Charts Grid (Simulated Metrics) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card title="Ship Turnaround Time (Simulated)" subtitle="Average berth-in to departure hours">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={turnaroundSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#13335A" />
                <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0A1C33', borderColor: '#1B4575' }} />
                <Line type="monotone" dataKey="hours" stroke="#2DD4BF" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Equipment Utilization &amp; Throughput (Simulated)" subtitle="Hourly lifts & crane %">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#13335A" />
                <XAxis dataKey="hour" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0A1C33', borderColor: '#1B4575' }} />
                <Bar dataKey="containersMoved" name="Containers" fill="#2DD4BF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="craneUtil" name="Crane Util %" fill="#38BDF8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Fleet Fuel Consumption (Simulated)" subtitle="Daily liters across yard fleet">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={fuelSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#13335A" />
                <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0A1C33', borderColor: '#1B4575' }} />
                <Line type="monotone" dataKey="liters" stroke="#FF8A3D" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Warehouse Utilization (Live State)" subtitle="Current % occupancy by facility">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={whSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#13335A" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0A1C33', borderColor: '#1B4575' }} />
                <Bar dataKey="utilization" name="Occupancy %" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};
