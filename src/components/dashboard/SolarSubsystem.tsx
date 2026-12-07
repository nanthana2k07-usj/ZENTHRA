import React from 'react';
import { useApp } from '../../context/AppContext';
import { Sun, Battery, Zap, Clock } from 'lucide-react';

export const SolarSubsystem: React.FC = () => {
  const { machineState, t } = useApp();

  const estRuntimeHours = (machineState.batteryLevel * 0.08).toFixed(1);

  return (
    <div className="bg-white border border-industrial-200 rounded-lg p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Sun className="w-4 h-4 text-amber-500" />
          <h3 className="text-xs font-bold text-industrial-500 uppercase tracking-wider">
            {t('solarTitle')}
          </h3>
        </div>

        <span className="text-[10px] font-mono bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded font-bold">
          {machineState.powerMode}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Solar Power */}
        <div className="p-3 bg-industrial-50 border border-industrial-200 rounded-md">
          <div className="flex items-center space-x-1.5 text-amber-600 mb-1">
            <Sun className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase">{t('solarPower')}</span>
          </div>
          <span className="text-lg font-extrabold font-mono text-industrial-900">
            {machineState.solarPower} <span className="text-xs text-industrial-500 font-semibold">W</span>
          </span>
        </div>

        {/* Battery Level */}
        <div className="p-3 bg-industrial-50 border border-industrial-200 rounded-md">
          <div className="flex items-center space-x-1.5 text-emerald-600 mb-1">
            <Battery className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase">{t('battery')}</span>
          </div>
          <span className="text-lg font-extrabold font-mono text-industrial-900">
            {machineState.batteryLevel}%
          </span>
        </div>

        {/* Power Consumption */}
        <div className="p-3 bg-industrial-50 border border-industrial-200 rounded-md">
          <div className="flex items-center space-x-1.5 text-sky-600 mb-1">
            <Zap className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase">{t('powerConsumption')}</span>
          </div>
          <span className="text-lg font-extrabold font-mono text-industrial-900">
            {machineState.powerConsumption} <span className="text-xs text-industrial-500 font-semibold">W</span>
          </span>
        </div>

        {/* Est. Runtime */}
        <div className="p-3 bg-industrial-50 border border-industrial-200 rounded-md">
          <div className="flex items-center space-x-1.5 text-industrial-600 mb-1">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-[10px] font-bold uppercase">{t('estimatedRuntime')}</span>
          </div>
          <span className="text-lg font-extrabold font-mono text-industrial-900">
            {estRuntimeHours} <span className="text-xs text-industrial-500 font-semibold">{t('hoursShort')}</span>
          </span>
        </div>
      </div>

      <div className="mt-3 text-[10px] text-industrial-400 font-mono text-right italic">
        Solar subsystem – Prototype simulation
      </div>
    </div>
  );
};
