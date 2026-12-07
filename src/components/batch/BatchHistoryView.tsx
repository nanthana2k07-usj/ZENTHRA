import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { batchService } from '../../services/batchService';
import { Batch, AgarbattiType } from '../../types';
import { BatchReportView } from './BatchReportView';
import { Search, Filter, FileText, CheckCircle2, Clock } from 'lucide-react';

export const BatchHistoryView: React.FC = () => {
  const { machine, t } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);

  const batches = machine ? batchService.getBatchesForMachine(machine.id) : [];

  const filteredBatches = batches.filter(b => {
    const matchesSearch =
      b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.fragrance.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.agarbattiType.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = typeFilter === 'ALL' || b.agarbattiType === typeFilter;

    return matchesSearch && matchesType;
  });

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  };

  return (
    <div className="space-y-5">
      {/* Search & Filter Header */}
      <div className="bg-white border border-industrial-200 rounded-lg p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-industrial-900">{t('historyTitle')}</h2>
            <p className="text-xs text-industrial-500">
              Complete archival records for machine {machine?.machineNumber}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-industrial-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="pl-9 pr-3 py-1.5 border border-industrial-300 rounded-md text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none w-56"
              />
            </div>

            {/* Agarbatti Type Filter */}
            <div className="flex items-center space-x-1.5 border border-industrial-300 rounded-md px-2 py-1 bg-industrial-50">
              <Filter className="w-3.5 h-3.5 text-industrial-500" />
              <select
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value)}
                className="bg-transparent text-xs font-semibold text-industrial-800 focus:outline-none cursor-pointer"
              >
                <option value="ALL">{t('filterAll')}</option>
                <option value="Sandal">{t('typeSandal')}</option>
                <option value="Rose">{t('typeRose')}</option>
                <option value="Jasmine">{t('typeJasmine')}</option>
                <option value="Floral">{t('typeFloral')}</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white border border-industrial-200 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-industrial-100 border-b border-industrial-200 text-industrial-600 font-bold uppercase tracking-wider">
                <th className="p-3">{t('tableBatchId')}</th>
                <th className="p-3">{t('tableDate')}</th>
                <th className="p-3">{t('tableType')}</th>
                <th className="p-3">{t('tableInitialWeight')}</th>
                <th className="p-3">{t('tableFinalWeight')}</th>
                <th className="p-3">{t('tableWeightLoss')}</th>
                <th className="p-3">{t('tableDuration')}</th>
                <th className="p-3">{t('tableFinalHumidity')}</th>
                <th className="p-3">{t('tableStatus')}</th>
                <th className="p-3 text-right">{t('tableActions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-industrial-100">
              {filteredBatches.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-industrial-400 italic">
                    No batch history records found.
                  </td>
                </tr>
              ) : (
                filteredBatches.map(b => (
                  <tr key={b.id} className="hover:bg-industrial-50 transition-colors">
                    <td className="p-3 font-mono font-bold text-industrial-900">{b.id}</td>
                    <td className="p-3 text-industrial-500 font-mono">
                      {new Date(b.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-3 font-bold text-emerald-800">{b.agarbattiType}</td>
                    <td className="p-3 font-mono text-industrial-700">{b.initialWeight.toFixed(2)} kg</td>
                    <td className="p-3 font-mono text-industrial-900 font-bold">
                      {(b.finalWeight || b.currentWeight).toFixed(2)} kg
                    </td>
                    <td className="p-3 font-mono font-bold text-emerald-700">
                      {b.weightLossPercentage || 14.2}%
                    </td>
                    <td className="p-3 font-mono text-industrial-600">
                      {formatDuration(b.durationSeconds)}
                    </td>
                    <td className="p-3 font-mono text-industrial-700">
                      {b.finalHumidity || 24}%
                    </td>
                    <td className="p-3">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                          b.status === 'COMPLETED'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : 'bg-amber-50 text-amber-800 border-amber-300'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => setSelectedBatch(b)}
                        className="px-2.5 py-1 bg-industrial-100 hover:bg-emerald-50 text-industrial-800 hover:text-emerald-800 border border-industrial-200 hover:border-emerald-300 rounded font-semibold text-[11px] inline-flex items-center space-x-1 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Report</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Report Modal */}
      {selectedBatch && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="w-full max-w-3xl my-8">
            <BatchReportView batch={selectedBatch} onClose={() => setSelectedBatch(null)} />
          </div>
        </div>
      )}
    </div>
  );
};
