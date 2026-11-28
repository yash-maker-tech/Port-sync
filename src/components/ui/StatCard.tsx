import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: React.ReactNode;
  tone?: 'teal' | 'green' | 'yellow' | 'red' | 'blue';
}

const toneClasses: Record<NonNullable<StatCardProps['tone']>, string> = {
  teal: 'border-teal-500/30 bg-teal-500/10 text-teal-400',
  green: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  yellow: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  red: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
  blue: 'border-sky-500/30 bg-sky-500/10 text-sky-400',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  icon,
  tone = 'teal',
}) => {
  return (
    <div className="rounded-xl border border-navy-700/80 bg-navy-900/90 p-4 shadow-md transition hover:border-navy-600">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-white">{value}</p>
          {subtext && <p className="mt-1 text-xs text-slate-400">{subtext}</p>}
        </div>
        <div className={`rounded-lg border p-2.5 ${toneClasses[tone]}`}>{icon}</div>
      </div>
    </div>
  );
};
