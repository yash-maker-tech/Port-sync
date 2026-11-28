import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Anchor,
  Boxes,
  Compass,
  Cpu,
  GitBranch,
  LayoutDashboard,
  Leaf,
  PlayCircle,
  Settings,
  Truck,
  Warehouse,
  X,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const navGroups = [
  {
    label: 'Command Center',
    items: [
      { to: '/overview', label: 'Overview Dashboard', icon: LayoutDashboard },
      { to: '/digital-twin', label: 'Digital Twin & What-If', icon: Compass },
      { to: '/workflow', label: 'End-to-End Workflow', icon: GitBranch },
    ],
  },
  {
    label: 'Port Operations',
    items: [
      { to: '/ships', label: 'Ship & Dock Mgmt', icon: Anchor },
      { to: '/allocation', label: 'Smart Allocation', icon: Cpu },
      { to: '/fleet', label: 'Fleet & Equipment', icon: Truck },
      { to: '/containers', label: 'Container Lifecycle', icon: Boxes },
      { to: '/warehouse', label: 'Warehouse & Dispatch', icon: Warehouse },
    ],
  },
  {
    label: 'Intelligence & ESG',
    items: [
      { to: '/alerts', label: 'Alerts & Analytics', icon: AlertTriangle },
      { to: '/sustainability', label: 'Sustainability & Maint.', icon: Leaf },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/demo', label: 'Hackathon Demo Mode', icon: PlayCircle },
      { to: '/settings', label: 'Settings & API', icon: Settings },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-navy-800 bg-navy-900 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-navy-800 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/15 text-teal-400 ring-1 ring-teal-400/40">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-lg font-bold tracking-tight text-white">
                PortSync
              </span>
              <p className="text-[10px] font-medium uppercase tracking-widest text-teal-400">
                GOES Port Twin
              </p>
            </div>
          </div>
          <button
            onClick={onCloseMobile}
            className="rounded-md p-1 text-slate-400 hover:bg-navy-800 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onCloseMobile}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                          isActive
                            ? 'bg-teal-500/15 text-teal-300 ring-1 ring-teal-500/30'
                            : 'text-slate-300 hover:bg-navy-800/70 hover:text-white'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-navy-800 p-3">
          <div className="rounded-lg bg-navy-950/80 px-3 py-2.5 text-xs">
            <div className="flex items-center justify-between text-slate-300">
              <span className="font-medium">Prototype Mode</span>
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Simulated telemetry · LocalStorage
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
