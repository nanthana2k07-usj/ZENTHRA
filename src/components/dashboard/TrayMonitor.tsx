import React from 'react';
import { useApp } from '../../context/AppContext';
import { Thermometer, CheckCircle2, AlertCircle, Layers } from 'lucide-react';

export const TrayMonitor: React.FC = () => {
  const { machineState, t } = useApp();

  const topTemp = machineState.topTrayTemperature;
  const midTemp = machineState.middleTrayTemperature;
  const botTemp = machineState.bottomTrayTemperature;

  const maxTemp = Math.max(topTemp, midTemp, botTemp);
  const minTemp = Math.min(topTemp, midTemp, botTemp);
  const diff = Number((maxTemp - minTemp).toFixed(1));

  const isUniform = diff <= 2.0;

  return (
    <div className="bg-white border border-industrial-200 rounded-lg p-5 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-brand-sensor" />
            <h3 className="text-xs font-bold text-industrial-500 uppercase tracking-wider">
              {t('trayMonitoringTitle')}
            </h3>
          </div>

          <span
            className={`text-xs font-bold px-2.5 py-1 rounded border flex items-center space-x-1 ${
              isUniform
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-amber-50 border-amber-300 text-amber-800'
            }`}
          >
            {isUniform ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertCircle className="w-3.5 h-3.5 text-amber-600" />}
            <span>{isUniform ? t('uniformityGood') : t('uniformityImbalance')}</span>
          </span>
        </div>

        {/* 3 Trays Display */}
        <div className="space-y-3">
          {/* Top Tray */}
          <div className="flex items-center justify-between p-3 rounded-md bg-industrial-50 border border-industrial-200">
            <div className="flex items-center space-x-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-sky-500"></div>
              <span className="text-xs font-bold text-industrial-800">{t('topTray')}</span>
            </div>
            <div className="flex items-center space-x-1 font-mono">
              <Thermometer className="w-4 h-4 text-amber-600" />
              <span className="text-base font-extrabold text-industrial-900">{topTemp.toFixed(1)}</span>
              <span className="text-xs text-industrial-500 font-semibold">°C</span>
            </div>
          </div>

          {/* Middle Tray */}
          <div className="flex items-center justify-between p-3 rounded-md bg-industrial-50 border border-industrial-200">
            <div className="flex items-center space-x-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
              <span className="text-xs font-bold text-industrial-800">{t('middleTray')}</span>
            </div>
            <div className="flex items-center space-x-1 font-mono">
              <Thermometer className="w-4 h-4 text-amber-600" />
              <span className="text-base font-extrabold text-industrial-900">{midTemp.toFixed(1)}</span>
              <span className="text-xs text-industrial-500 font-semibold">°C</span>
            </div>
          </div>

          {/* Bottom Tray */}
          <div className="flex items-center justify-between p-3 rounded-md bg-industrial-50 border border-industrial-200">
            <div className="flex items-center space-x-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
              <span className="text-xs font-bold text-industrial-800">{t('bottomTray')}</span>
            </div>
            <div className="flex items-center space-x-1 font-mono">
              <Thermometer className="w-4 h-4 text-amber-600" />
              <span className="text-base font-extrabold text-industrial-900">{botTemp.toFixed(1)}</span>
              <span className="text-xs text-industrial-500 font-semibold">°C</span>
            </div>
          </div>
        </div>
      </div>

      {/* Difference & Explanation */}
      <div className="mt-4 pt-3 border-t border-industrial-100">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-semibold text-industrial-600">{t('trayDifference')}:</span>
          <span className="font-mono font-bold text-industrial-900">{diff}°C</span>
        </div>
        <p className="text-[11px] text-industrial-500 leading-normal bg-industrial-100/60 p-2 rounded">
          {isUniform ? t('uniformityDescGood') : t('uniformityDescImbalance')}
        </p>
      </div>
    </div>
  );
};
