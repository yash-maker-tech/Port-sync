import React from 'react';

type BadgeVariant = 'operational' | 'warning' | 'critical' | 'inactive' | 'info' | 'teal';

const variantStyles: Record<BadgeVariant, string> = {
  operational: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  warning: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  critical: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  inactive: 'border-slate-500/40 bg-slate-500/15 text-slate-300',
  info: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  teal: 'border-teal-500/40 bg-teal-500/15 text-teal-300',
};

const dotColors: Record<BadgeVariant, string> = {
  operational: 'bg-emerald-400',
  warning: 'bg-amber-400',
  critical: 'bg-rose-400',
  inactive: 'bg-slate-400',
  info: 'bg-sky-400',
  teal: 'bg-teal-400',
};

export const StatusBadge: React.FC<{
  variant: BadgeVariant;
  label: string;
  showDot?: boolean;
}> = ({ variant, label, showDot = true }) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${variantStyles[variant]}`}
    >
      {showDot && <span className={`h-1.5 w-1.5 rounded-full ${dotColors[variant]}`} />}
      {label}
    </span>
  );
};
