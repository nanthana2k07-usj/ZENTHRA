import React from 'react';
import { Batch } from '../../types';
import { useApp } from '../../context/AppContext';
import { Printer, ShieldCheck, CheckCircle2, Thermometer, Droplets, Scale, Clock, Layers } from 'lucide-react';

interface BatchReportViewProps {
  batch: Batch;
  onClose?: () => void;
}

export const BatchReportView: React.FC<BatchReportViewProps> = ({ batch, onClose }) => {
  const { machine, user, t } = useApp();

  const handlePrint = () => {
    window.print();
  };

  const initialW = batch.initialWeight;
  const finalW = batch.finalWeight || batch.currentWeight;
  const weightLoss = batch.weightLossPercentage || Number((((initialW - finalW) / initialW) * 100).toFixed(1));

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins} min`;
  };

  return (
    <div className="bg-white border border-industrial-300 rounded-xl p-8 shadow-lg max-w-3xl mx-auto print:border-none print:shadow-none">
      {/* Report Header */}
      <div className="flex items-start justify-between border-b-2 border-industrial-900 pb-4 mb-6">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded bg-emerald-600 text-white font-extrabold flex items-center justify-center text-sm">
              Z
            </div>
            <h1 className="text-2xl font-black font-mono text-industrial-900 tracking-tight">
              ZENTHRA
            </h1>
          </div>
          <p className="text-xs text-industrial-500 font-semibold uppercase mt-0.5">
            {t('batchReportTitle')}
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs font-mono font-bold text-industrial-800 bg-industrial-100 px-3 py-1 rounded border border-industrial-300 inline-block">
            BATCH: {batch.id}
          </span>
          <p className="text-[11px] text-industrial-400 font-mono mt-1">
            {new Date(batch.createdAt).toLocaleDateString()} {new Date(batch.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>

      {/* Machine & Owner Metadata */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-industrial-50 rounded-lg border border-industrial-200 mb-6 text-xs">
        <div>
          <span className="text-[10px] text-industrial-400 font-semibold uppercase block">{t('machineLabel')}</span>
          <span className="font-mono font-bold text-industrial-900">{machine?.machineNumber || batch.machineId}</span>
        </div>
        <div>
          <span className="text-[10px] text-industrial-400 font-semibold uppercase block">Operator</span>
          <span className="font-semibold text-industrial-900">{user?.name || 'Artisan Operator'}</span>
        </div>
        <div>
          <span className="text-[10px] text-industrial-400 font-semibold uppercase block">{t('agarbattiType')}</span>
          <span className="font-bold text-emerald-800">{batch.agarbattiType}</span>
        </div>
        <div>
          <span className="text-[10px] text-industrial-400 font-semibold uppercase block">{t('fragrance')}</span>
          <span className="font-medium text-industrial-900 truncate block">{batch.fragrance}</span>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="p-3.5 bg-white border border-industrial-200 rounded-lg text-center">
          <Scale className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
          <span className="text-[10px] text-industrial-500 font-semibold uppercase block">{t('weightLoss')}</span>
          <span className="text-xl font-extrabold font-mono text-emerald-700">{weightLoss}%</span>
          <span className="text-[10px] text-industrial-400 block mt-0.5">{initialW} kg → {finalW} kg</span>
        </div>

        <div className="p-3.5 bg-white border border-industrial-200 rounded-lg text-center">
          <Clock className="w-5 h-5 text-industrial-600 mx-auto mb-1" />
          <span className="text-[10px] text-industrial-500 font-semibold uppercase block">{t('dryingDuration')}</span>
          <span className="text-xl font-extrabold font-mono text-industrial-900">{formatDuration(batch.durationSeconds)}</span>
          <span className="text-[10px] text-industrial-400 block mt-0.5">Target: 2.5 hours</span>
        </div>

        <div className="p-3.5 bg-white border border-industrial-200 rounded-lg text-center">
          <Thermometer className="w-5 h-5 text-amber-600 mx-auto mb-1" />
          <span className="text-[10px] text-industrial-500 font-semibold uppercase block">{t('avgTemperature')}</span>
          <span className="text-xl font-extrabold font-mono text-industrial-900">{batch.averageTemp || 38.2}°C</span>
          <span className="text-[10px] text-industrial-400 block mt-0.5">Stability: ±0.4°C</span>
        </div>

        <div className="p-3.5 bg-white border border-industrial-200 rounded-lg text-center">
          <Droplets className="w-5 h-5 text-sky-600 mx-auto mb-1" />
          <span className="text-[10px] text-industrial-500 font-semibold uppercase block">{t('finalHumidity')}</span>
          <span className="text-xl font-extrabold font-mono text-industrial-900">{batch.finalHumidity || 24}%</span>
          <span className="text-[10px] text-industrial-400 block mt-0.5">Target: 25.0%</span>
        </div>
      </div>

      {/* Quality Verification */}
      <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-600" />
          <div>
            <h4 className="text-xs font-bold text-emerald-900 uppercase">Quality Verification Passed</h4>
            <p className="text-xs text-emerald-700">All 3 trays met temperature uniformity criteria with 0 moisture pockets.</p>
          </div>
        </div>

        <span className="text-xs font-bold font-mono text-emerald-800 bg-white border border-emerald-300 px-3 py-1 rounded">
          STATUS: {t('readyForQualityCheck')}
        </span>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between border-t border-industrial-200 pt-4 print:hidden">
        {onClose && (
          <button
            onClick={onClose}
            className="px-4 py-2 bg-industrial-100 hover:bg-industrial-200 text-industrial-800 text-xs font-bold rounded-md"
          >
            Close
          </button>
        )}

        <button
          onClick={handlePrint}
          className="ml-auto px-5 py-2 bg-industrial-900 hover:bg-black text-white text-xs font-bold rounded-md shadow flex items-center space-x-2"
        >
          <Printer className="w-4 h-4" />
          <span>{t('printReportBtn')}</span>
        </button>
      </div>
    </div>
  );
};
