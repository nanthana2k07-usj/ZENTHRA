import React from 'react';
import { useApp } from '../../context/AppContext';
import { MetricCard } from './MetricCard';
import { StageTracker } from './StageTracker';
import { TrayMonitor } from './TrayMonitor';
import { LiveCharts } from './LiveCharts';
import { MachineControlPanel } from './MachineControlPanel';
import { AlertBanner } from '../layout/AlertBanner';
import {
  Thermometer,
  Droplets,
  Scale,
  Clock,
  Flame,
  Sun,
  Sparkles,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

export const LiveDryingView: React.FC = () => {
  const { machineState, t, setActiveTab } = useApp();

  const isComplete = machineState.dryingProgress >= 100 || machineState.dryingStage === 'COMPLETE';

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Top Banner Alert System */}
      <AlertBanner />

      {/* Completion Banner */}
      {isComplete && (
        <div className="bg-emerald-600 text-white p-4 rounded-xl shadow-md flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-sm flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-200" />
              <span>{t('dryingCompleteTitle')}</span>
            </h3>
            <p className="text-xs text-emerald-100 mt-0.5">{t('dryingCompleteDesc')}</p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('history')}
              className="bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-bold px-4 py-2 rounded-lg transition-colors shadow-sm"
            >
              {t('viewReportBtn')}
            </button>
            <button
              onClick={() => setActiveTab('packaging')}
              className="bg-slate-900 hover:bg-black text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors shadow-sm flex items-center space-x-1"
            >
              <span>{t('proceedPackagingBtn')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* App Hero Status Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 bg-slate-100 text-slate-800 rounded border border-slate-200">
                BATCH: {machineState.activeBatchId || 'ZN-001'}
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200 uppercase">
                {machineState.dryingStage}
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900 mt-1">
              {machineState.agarbattiType || 'Sandalwood'} Drying Cycle
            </h2>
          </div>

          <div className="text-right">
            <span className="text-xs font-semibold text-slate-400 uppercase block">{t('timeLeft')}</span>
            <span className="text-2xl font-black font-mono text-slate-900">
              {machineState.estimatedTimeRemaining} <span className="text-xs text-slate-500 font-bold">{t('minutesShort')}</span>
            </span>
          </div>
        </div>

        {/* Big Clean Progress Bar */}
        <div>
          <div className="flex justify-between items-center text-xs font-bold mb-1.5">
            <span className="text-slate-600">{t('progress')}</span>
            <span className="text-emerald-600 font-mono text-sm">{machineState.dryingProgress}%</span>
          </div>
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all duration-500"
              style={{ width: `${machineState.dryingProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* 4 Essential Core Metric Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title={t('temperature')}
          value={machineState.temperature.toFixed(1)}
          unit="°C"
          subtext="Chamber Temp"
          icon={Thermometer}
          variant="heat"
        />

        <MetricCard
          title={t('humidity')}
          value={machineState.humidity.toFixed(1)}
          unit="%"
          subtext="Target: 25%"
          icon={Droplets}
          variant="sensor"
        />

        <MetricCard
          title={t('currentWeight')}
          value={machineState.currentWeight.toFixed(2)}
          unit="kg"
          subtext={`Initial: ${machineState.initialWeight.toFixed(2)}kg`}
          icon={Scale}
          variant="primary"
        />

        <MetricCard
          title={t('solarPower')}
          value={machineState.solarPower}
          unit="W"
          subtext={`Battery: ${machineState.batteryLevel}%`}
          icon={Sun}
          variant="heat"
        />
      </div>

      {/* Control Action Bar */}
      <MachineControlPanel />

      {/* Stage Tracker Pipeline */}
      <StageTracker />

      {/* Main Grid: Multi-Tray Monitor & Real-Time Sensor Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-1">
          <TrayMonitor />
        </div>
        <div className="lg:col-span-2">
          <LiveCharts />
        </div>
      </div>

      {/* Simple Artisan Insight Box */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('intelligenceTitle')}</h4>
            <p className="text-sm font-semibold text-emerald-300 mt-0.5">
              "{t('statusNormalProgress')}"
            </p>
          </div>
        </div>
        <div className="hidden sm:block text-right">
          <span className="text-xs text-slate-400 block font-mono">Sensors Balanced</span>
          <span className="text-xs font-bold text-white">Uniformity Verified ✓</span>
        </div>
      </div>
    </div>
  );
};
