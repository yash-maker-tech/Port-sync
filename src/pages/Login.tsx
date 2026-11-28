import React, { useState } from 'react';
import { Activity, ArrowRight, Lock, ShieldCheck, User } from 'lucide-react';
import { usePortStore } from '../store/usePortStore';
import { OperatorUser } from '../models/types';

export const Login: React.FC = () => {
  const { login, loginDemo } = usePortStore();
  const [email, setEmail] = useState('controller@portsync.goes-port.io');
  const [name, setName] = useState('Capt. Arjun Verma');
  const [role, setRole] = useState<OperatorUser['role']>('Senior Port Controller');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !name.trim()) return;
    login({
      id: `op-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      role,
      shift: 'Day Shift A (06:00 - 18:00)',
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-950 p-4">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl border border-navy-700/80 bg-navy-900 shadow-2xl md:grid-cols-2">
        {/* Left Brand Panel */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 p-8">
          <div>
            <div className="inline-flex items-center gap-2.5 rounded-xl bg-teal-500/10 px-3 py-2 text-teal-400 ring-1 ring-teal-500/30">
              <Activity className="h-5 w-5" />
              <span className="font-display text-sm font-bold tracking-wider uppercase">
                GOES Port Platform
              </span>
            </div>
            <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-white">
              PortSync
            </h1>
            <p className="mt-2 text-base text-teal-300">One Platform. Smarter Ports.</p>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              Smart Digital Twin and Intelligent Resource Platform. Coordinate vessels, berths,
              cranes, fleet, yard blocks, warehouses, and rail/road dispatch from one live source
              of truth.
            </p>
          </div>

          <div className="mt-8 space-y-2.5 rounded-xl border border-navy-700/70 bg-navy-950/70 p-4 text-xs text-slate-300">
            <div className="flex items-center gap-2 font-semibold text-teal-300">
              <ShieldCheck className="h-4 w-4" />
              Prototype Environment Notice
            </div>
            <p className="text-slate-400">
              Uses deterministic simulated telemetry and rule-based decision scoring persisted in
              LocalStorage. Ready for REST, WebSocket, IoT &amp; ML integration.
            </p>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="flex flex-col justify-center p-8">
          <h2 className="font-display text-xl font-bold text-white">Operator Sign In</h2>
          <p className="mt-1 text-xs text-slate-400">
            Access the GOES Port Command Center or launch the Hackathon Demo Account.
          </p>

          <button
            type="button"
            onClick={loginDemo}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-400 px-4 py-3 text-sm font-bold text-navy-950 shadow-lg transition hover:bg-teal-300"
          >
            Launch Demo Operator Account
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
            <div className="h-px flex-1 bg-navy-700" />
            <span>OR CUSTOM OPERATOR</span>
            <div className="h-px flex-1 bg-navy-700" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Operator Name</label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 py-2 pl-9 pr-3 text-sm text-white focus:border-teal-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Work Email</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-navy-700 bg-navy-950 py-2 pl-9 pr-3 text-sm text-white focus:border-teal-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Console Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as OperatorUser['role'])}
                className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
              >
                <option value="Senior Port Controller">Senior Port Controller</option>
                <option value="Berth Planner">Berth Planner</option>
                <option value="Fleet Supervisor">Fleet Supervisor</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg border border-navy-600 bg-navy-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-teal-400 hover:bg-navy-700"
            >
              Sign In to Command Center
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
