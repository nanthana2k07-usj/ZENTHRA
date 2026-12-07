import React from 'react';
import { useApp } from '../../context/AppContext';
import { DryingStage } from '../../types';
import { CheckCircle2, PlayCircle, Clock, Check, AlertCircle } from 'lucide-react';

export const StageTracker: React.FC = () => {
  const { machineState, t } = useApp();

  const stages: { key: DryingStage; label: string; explanationKey: string }[] = [
    { key: 'INITIAL', label: t('stageINITIAL'), explanationKey: 'expINITIAL' },
    { key: 'PREHEAT', label: t('stagePREHEAT'), explanationKey: 'expPREHEAT' },
    { key: 'ACTIVE DRYING', label: t('stageACTIVE'), explanationKey: 'expACTIVE' },
    { key: 'FINAL DRYING', label: t('stageFINAL'), explanationKey: 'expFINAL' },
    { key: 'COMPLETE', label: t('stageCOMPLETE'), explanationKey: 'expCOMPLETE' },
  ];

  const currentStage = machineState.dryingStage;

  const getStageIndex = (stage: DryingStage): number => {
    switch (stage) {
      case 'INITIAL': return 0;
      case 'PREHEAT': return 1;
      case 'ACTIVE DRYING': return 2;
      case 'FINAL DRYING': return 3;
      case 'COMPLETE': return 4;
      case 'PAUSED': return 2;
      case 'STOPPED': return 0;
      default: return 0;
    }
  };

  const currentIndex = getStageIndex(currentStage);

  return (
    <div className="bg-white border border-industrial-200 rounded-lg p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xs font-bold text-industrial-500 uppercase tracking-wider">
            {t('navLiveDrying')} - {t('stageTitle') || 'Drying Process Pipeline'}
          </h3>
          <p className="text-sm font-bold text-industrial-900 mt-0.5">
            {currentStage === 'PAUSED' ? `${t('stagePAUSED')} ⏸` : currentStage}
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-industrial-100 px-3 py-1 rounded text-xs font-mono font-bold text-industrial-800">
          <span>{t('progress')}:</span>
          <span className="text-brand-primary">{machineState.dryingProgress}%</span>
        </div>
      </div>

      {/* Pipeline Steps */}
      <div className="grid grid-cols-5 gap-2 relative">
        {stages.map((st, idx) => {
          const isPassed = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const isUpcoming = idx > currentIndex;

          return (
            <div key={st.key} className="flex flex-col items-center text-center group">
              {/* Node Circle */}
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs border-2 transition-all ${
                  isPassed
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : isCurrent
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-700 shadow-md ring-2 ring-emerald-200 animate-pulse'
                    : 'bg-industrial-100 border-industrial-300 text-industrial-400'
                }`}
              >
                {isPassed ? (
                  <Check className="w-5 h-5" />
                ) : isCurrent ? (
                  <PlayCircle className="w-5 h-5 text-emerald-600" />
                ) : (
                  <span>{idx + 1}</span>
                )}
              </div>

              {/* Stage Title */}
              <span
                className={`text-[11px] font-bold mt-2 truncate w-full ${
                  isCurrent
                    ? 'text-emerald-800 font-extrabold'
                    : isPassed
                    ? 'text-industrial-900'
                    : 'text-industrial-400'
                }`}
              >
                {st.label}
              </span>

              {/* Progress Line connecting to next */}
              {idx < stages.length - 1 && (
                <div
                  className={`hidden sm:block absolute h-0.5 top-4.5 -z-10 transition-all ${
                    isPassed ? 'bg-emerald-600' : 'bg-industrial-200'
                  }`}
                  style={{
                    left: `${(idx * 20) + 10}%`,
                    width: '20%',
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Stage Explanation Footer */}
      <div className="mt-4 pt-3 border-t border-industrial-100 flex items-center space-x-2 text-xs text-industrial-600 bg-industrial-50 p-2.5 rounded">
        <Clock className="w-4 h-4 text-emerald-600 flex-shrink-0" />
        <p className="italic">
          {t(stages[currentIndex]?.explanationKey || 'expINITIAL')}
        </p>
      </div>
    </div>
  );
};
