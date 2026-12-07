import React from 'react';
import { useApp } from '../../context/AppContext';
import { ZenthraLogo } from '../common/ZenthraLogo';
import {
  LayoutDashboard,
  Flame,
  PlusCircle,
  History,
  Package,
  Cpu,
  Activity,
  Settings,
  ShieldCheck
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, machine, user, t } = useApp();

  const navItems = [
    { id: 'dashboard', label: t('navDashboard'), icon: LayoutDashboard },
    { id: 'live-drying', label: t('navLiveDrying'), icon: Flame },
    { id: 'new-batch', label: t('navNewBatch'), icon: PlusCircle },
    { id: 'history', label: t('navHistory'), icon: History },
    { id: 'packaging', label: t('navPackaging'), icon: Package },
    { id: 'machine', label: t('navMachine'), icon: Cpu },
    { id: 'diagnostics', label: t('navDiagnostics'), icon: Activity },
    { id: 'settings', label: t('navSettings'), icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col justify-between h-screen sticky top-0 border-r border-slate-800 z-40">
      {/* Top Brand Header */}
      <div>
        <div className="p-5 border-b border-slate-800">
          <ZenthraLogo size={36} showText={true} />
          <div className="mt-3 flex items-center justify-between bg-slate-800/80 rounded-lg px-2.5 py-1 text-[10px] text-slate-300">
            <span className="font-mono">{t('sihBadge')}</span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-220px)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id || (item.id === 'dashboard' && activeTab === 'live-drying');
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Footer Info */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/60">
        <div className="text-[11px] text-slate-400 space-y-1">
          <div className="flex justify-between items-center">
            <span>Machine:</span>
            <span className="font-mono text-slate-200 font-bold">{machine?.machineNumber || 'ZNT-2026-001'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Operator:</span>
            <span className="text-slate-200 font-medium truncate max-w-[100px]">{user?.name || 'Artisan'}</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
