import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  subtext?: string;
  icon: LucideIcon;
  variant?: 'primary' | 'sensor' | 'heat' | 'alert' | 'neutral';
  statusBadge?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  subtext,
  icon: Icon,
  variant = 'neutral',
  statusBadge,
}) => {
  const iconBg = {
    primary: 'bg-emerald-50 text-emerald-600',
    sensor: 'bg-sky-50 text-sky-600',
    heat: 'bg-amber-50 text-amber-600',
    alert: 'bg-red-50 text-red-600',
    neutral: 'bg-slate-100 text-slate-700',
  }[variant];

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{title}</span>
        <div className={`p-2 rounded-lg ${iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-3">
        <div className="flex items-baseline space-x-1">
          <span className="text-2xl font-black font-mono tracking-tight text-slate-900">{value}</span>
          {unit && <span className="text-xs font-bold text-slate-400 font-mono">{unit}</span>}
        </div>
        {subtext && <p className="text-[11px] text-slate-500 mt-1 font-medium truncate">{subtext}</p>}
      </div>

      {statusBadge && (
        <div className="mt-2.5 pt-2 border-t border-slate-100 flex justify-end">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 uppercase">
            {statusBadge}
          </span>
        </div>
      )}
    </div>
  );
};
