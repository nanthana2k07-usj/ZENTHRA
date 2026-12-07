import React from 'react';
import { useApp } from '../../context/AppContext';
import { Play, Pause, Square, RotateCcw, Flame, ShieldAlert } from 'lucide-react';

export const MachineControlPanel: React.FC = () => {
  const { machineState, sendCommand, t } = useApp();

  const isRunning = machineState.dryingStage === 'PREHEAT' || machineState.dryingStage === 'ACTIVE DRYING' || machineState.dryingStage === 'FINAL DRYING';
  const isPaused = machineState.dryingStage === 'PAUSED';

  return (
    <div className="bg-white border border-industrial-200 rounded-lg p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-bold text-industrial-500 uppercase tracking-wider">
          Machine Actuator Controls
        </h3>
        <span className="text-[10px] font-mono text-industrial-500 bg-industrial-100 px-2 py-0.5 rounded">
          HEATER: <strong className={machineState.heaterStatus === 'ON' ? 'text-amber-600' : 'text-industrial-400'}>{machineState.heaterStatus}</strong> |
          FAN: <strong className={machineState.fanStatus === 'ON' ? 'text-emerald-600' : 'text-industrial-400'}>{machineState.fanStatus}</strong>
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {!isRunning && !isPaused && (
          <button
            onClick={() => sendCommand({ command: 'START' })}
            className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-md shadow-sm transition-colors"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>{t('startDrying')}</span>
          </button>
        )}

        {isRunning && (
          <button
            onClick={() => sendCommand({ command: 'PAUSE' })}
            className="flex items-center space-x-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-4 py-2 rounded-md shadow-sm transition-colors"
          >
            <Pause className="w-4 h-4 fill-white" />
            <span>{t('pauseDrying')}</span>
          </button>
        )}

        {isPaused && (
          <button
            onClick={() => sendCommand({ command: 'RESUME' })}
            className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-md shadow-sm transition-colors"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>{t('resumeDrying')}</span>
          </button>
        )}

        {(isRunning || isPaused) && (
          <button
            onClick={() => sendCommand({ command: 'STOP' })}
            className="flex items-center space-x-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-md shadow-sm transition-colors"
          >
            <Square className="w-4 h-4 fill-white" />
            <span>{t('stopDrying')}</span>
          </button>
        )}

        <button
          onClick={() => sendCommand({ command: 'RESET' })}
          className="flex items-center space-x-1.5 bg-industrial-100 hover:bg-industrial-200 text-industrial-800 text-xs font-bold px-3.5 py-2 rounded-md transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t('resetMachine')}</span>
        </button>

        {/* Demo Mode Safety Test Trigger */}
        <div className="ml-auto">
          <button
            onClick={() => sendCommand({ command: 'TRIGGER_HIGH_TEMP' })}
            className="flex items-center space-x-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-semibold px-2.5 py-1.5 rounded transition-colors"
            title="Simulate >45°C High Temperature Emergency Cutoff"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
            <span>Test Safety Cutoff</span>
          </button>
        </div>
      </div>
    </div>
  );
};
