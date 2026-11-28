import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, Pause, Play, Radio, RotateCcw } from 'lucide-react';
import { usePortStore } from '../../store/usePortStore';
import { analyticsService } from '../../services/analyticsService';

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileMenu }) => {
  const navigate = useNavigate();
  const state = usePortStore();
  const kpis = analyticsService.computeKPIs(state);
  const activeAlertsCount = state.alerts.filter((a) => a.status === 'active').length;

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-navy-800 bg-navy-900/95 px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-slate-300 hover:bg-navy-800 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden items-center gap-2 sm:flex">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-300">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            GOES Port Live Twin
          </span>
          <span className="rounded-full border border-navy-700 bg-navy-950 px-3 py-1 text-xs text-slate-300">
            Health Score:{' '}
            <strong
              className={
                kpis.portHealthScore >= 80
                  ? 'text-emerald-400'
                  : kpis.portHealthScore >= 65
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }
            >
              {kpis.portHealthScore}/100
            </strong>
          </span>
          {state.activeSimulation && (
            <button
              onClick={() => navigate('/digital-twin')}
              className="rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-300 hover:bg-amber-500/25"
            >
              What-If Active: {state.activeSimulation.scenario.title}
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={() => state.setLiveTelemetryEnabled(!state.liveTelemetryEnabled)}
          title="Toggle simulated live vehicle movement"
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
            state.liveTelemetryEnabled
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : 'border-navy-700 bg-navy-950 text-slate-400'
          }`}
        >
          {state.liveTelemetryEnabled ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Telemetry On</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Telemetry Paused</span>
            </>
          )}
        </button>

        <button
          onClick={() => navigate('/alerts')}
          className="relative rounded-lg border border-navy-700 bg-navy-950 p-2 text-slate-300 transition hover:border-teal-400/50 hover:text-white"
          title="View operational alerts"
        >
          <Bell className="h-4 w-4" />
          {activeAlertsCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
              {activeAlertsCount}
            </span>
          )}
        </button>

        <button
          onClick={() => state.resetAllData()}
          title="Reset simulated port data"
          className="hidden items-center gap-1.5 rounded-lg border border-navy-700 bg-navy-950 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-teal-400/50 hover:text-white sm:inline-flex"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>

        <div className="hidden border-l border-navy-700 pl-3 text-right md:block">
          <p className="text-xs font-semibold text-white">
            {state.currentUser?.name || 'Demo Operator'}
          </p>
          <p className="text-[11px] text-slate-400">
            {state.currentUser?.role || 'Port Controller'}
          </p>
        </div>

        <button
          onClick={() => state.logout()}
          title="Sign out"
          className="rounded-lg border border-navy-700 bg-navy-950 p-2 text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};
