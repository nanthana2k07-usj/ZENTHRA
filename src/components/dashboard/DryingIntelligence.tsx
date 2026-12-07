import React from 'react';
import { useApp } from '../../context/AppContext';
import { Sparkles, CheckCircle, Clock, ShieldCheck, Cpu } from 'lucide-react';

export const DryingIntelligence: React.FC = () => {
  const { machineState, t } = useApp();

  const initialW = machineState.initialWeight || 1.20;
  const currentW = machineState.currentWeight || 1.06;
  const weightLossPct = Number((((initialW - currentW) / initialW) * 100).toFixed(1));

  const topTemp = machineState.topTrayTemperature;
  const botTemp = machineState.bottomTrayTemperature;
  const trayDiff = Math.abs(topTemp - botTemp);
  const trayUniformityText = trayDiff <= 2.0 ? t('stabilityStable') : t('uniformityImbalance');

  return (
    <div className="bg-white border border-industrial-200 rounded-lg p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3 border-b border-industrial-100 pb-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-md bg-emerald-50 text-emerald-600">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-industrial-500 uppercase tracking-wider">
              {t('intelligenceTitle')}
            </h3>
            <p className="text-xs font-bold text-emerald-700 mt-0.5">
              "{t('statusNormalProgress')}"
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono bg-industrial-100 text-industrial-600 px-2 py-1 rounded border border-industrial-200">
          PROTOTYPE ALGORITHM
        </span>
      </div>

      {/* Grid of key intelligence parameters */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-industrial-50 p-2.5 rounded border border-industrial-200">
          <span className="text-[10px] text-industrial-500 font-semibold uppercase block">{t('tableStatus')}</span>
          <span className="text-xs font-bold text-industrial-900">{machineState.dryingStage}</span>
        </div>

        <div className="bg-industrial-50 p-2.5 rounded border border-industrial-200">
          <span className="text-[10px] text-industrial-500 font-semibold uppercase block">{t('progress')}</span>
          <span className="text-xs font-mono font-extrabold text-brand-primary">{machineState.dryingProgress}%</span>
        </div>

        <div className="bg-industrial-50 p-2.5 rounded border border-industrial-200">
          <span className="text-[10px] text-industrial-500 font-semibold uppercase block">{t('weightLoss')}</span>
          <span className="text-xs font-mono font-extrabold text-industrial-900">{weightLossPct}%</span>
        </div>

        <div className="bg-industrial-50 p-2.5 rounded border border-industrial-200">
          <span className="text-[10px] text-industrial-500 font-semibold uppercase block">{t('tempStability')}</span>
          <span className="text-xs font-bold text-emerald-700">{t('stabilityStable')}</span>
        </div>

        <div className="bg-industrial-50 p-2.5 rounded border border-industrial-200">
          <span className="text-[10px] text-industrial-500 font-semibold uppercase block">{t('trayUniformityLabel')}</span>
          <span className="text-xs font-bold text-emerald-700">{trayUniformityText}</span>
        </div>

        <div className="bg-industrial-50 p-2.5 rounded border border-industrial-200">
          <span className="text-[10px] text-industrial-500 font-semibold uppercase block">{t('estimatedCompletionLabel')}</span>
          <span className="text-xs font-mono font-bold text-industrial-900">
            {machineState.estimatedTimeRemaining} {t('minutesShort')}
          </span>
        </div>
      </div>

      <div className="mt-3 text-[11px] text-industrial-400 flex items-center space-x-1.5">
        <Cpu className="w-3.5 h-3.5 text-industrial-500" />
        <span>Sense → Predict → Control → Verify concept active. Ready for future ML integration.</span>
      </div>
    </div>
  );
};
