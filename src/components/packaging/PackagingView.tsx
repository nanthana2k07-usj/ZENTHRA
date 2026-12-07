import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Package, CheckCircle2, ArrowRight, Scale, ShieldAlert, Sparkles } from 'lucide-react';

export const PackagingView: React.FC = () => {
  const { machineState, t } = useApp();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [packetSizeGrams, setPacketSizeGrams] = useState<number>(50);

  const finalWeightKg = machineState.finalWeight || machineState.currentWeight || 1.02;
  const calculatedPackets = Math.floor((finalWeightKg * 1000) / packetSizeGrams);

  const steps = [
    { num: 1, title: t('packStep1'), desc: 'Precision load-cell tare verification' },
    { num: 2, title: t('packStep2'), desc: 'Automated vibratory feeder packet filling' },
    { num: 3, title: t('packStep3'), desc: 'Thermal impulse foil pouch heat sealing' },
    { num: 4, title: t('packStep4'), desc: 'Quality barcode sticker application' },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white border border-industrial-200 rounded-xl p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-emerald-600 mb-1">
            <Package className="w-5 h-5" />
            <h2 className="text-lg font-extrabold text-industrial-900">{t('packagingTitle')}</h2>
          </div>
          <p className="text-xs text-industrial-500">
            Post-drying automated packaging line integration concept
          </p>
        </div>

        <span className="text-xs font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded">
          Packaging Module – Prototype
        </span>
      </div>

      {/* Current Active Batch & Packet Calculator */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white border border-industrial-200 rounded-lg shadow-sm">
          <span className="text-[10px] text-industrial-400 font-semibold uppercase block">{t('batchId')}</span>
          <span className="text-xl font-extrabold font-mono text-industrial-900">{machineState.activeBatchId || 'ZN-001'}</span>
          <span className="text-xs text-emerald-700 font-semibold block mt-1">Drying Verified 100%</span>
        </div>

        <div className="p-4 bg-white border border-industrial-200 rounded-lg shadow-sm">
          <span className="text-[10px] text-industrial-400 font-semibold uppercase block">{t('finalWeight')}</span>
          <span className="text-xl font-extrabold font-mono text-industrial-900">{finalWeightKg.toFixed(2)} kg</span>
          <span className="text-xs text-industrial-500 block mt-1">({(finalWeightKg * 1000).toFixed(0)} grams)</span>
        </div>

        <div className="p-4 bg-white border border-industrial-200 rounded-lg shadow-sm">
          <span className="text-[10px] text-industrial-400 font-semibold uppercase block">{t('packPacksCount')}</span>
          <span className="text-xl font-extrabold font-mono text-emerald-700">{calculatedPackets} Packs</span>
          <div className="flex items-center space-x-1 mt-1">
            <span className="text-[11px] text-industrial-500 font-medium">Unit:</span>
            <select
              value={packetSizeGrams}
              onChange={e => setPacketSizeGrams(Number(e.target.value))}
              className="text-xs font-bold font-mono bg-industrial-100 border border-industrial-300 rounded px-1 py-0.5 cursor-pointer"
            >
              <option value={20}>20g</option>
              <option value={50}>50g</option>
              <option value={100}>100g</option>
            </select>
          </div>
        </div>
      </div>

      {/* Workflow Step Cards */}
      <div className="bg-white border border-industrial-200 rounded-xl p-6 shadow-sm">
        <h3 className="text-xs font-bold text-industrial-500 uppercase tracking-wider mb-4">
          Packaging Workflow Progression
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {steps.map(st => {
            const isActive = currentStep === st.num;
            const isDone = currentStep > st.num;

            return (
              <div
                key={st.num}
                onClick={() => setCurrentStep(st.num)}
                className={`p-4 rounded-lg border cursor-pointer transition-all ${
                  isActive
                    ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200 shadow'
                    : isDone
                    ? 'bg-industrial-50 border-emerald-300 text-industrial-800'
                    : 'bg-white border-industrial-200 text-industrial-400 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="w-6 h-6 rounded-full bg-industrial-900 text-white font-bold text-xs flex items-center justify-center">
                    {st.num}
                  </span>
                  {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>

                <h4 className="font-bold text-xs text-industrial-900">{st.title}</h4>
                <p className="text-[11px] text-industrial-500 mt-1 leading-snug">{st.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Step Control Button */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={() => setCurrentStep(prev => (prev < 4 ? prev + 1 : 1))}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-md shadow transition-colors flex items-center space-x-2"
          >
            <span>{currentStep === 4 ? 'Reset Packaging Flow' : 'Advance Next Packaging Step'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
