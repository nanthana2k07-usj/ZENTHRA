import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { batchService } from '../../services/batchService';
import { AgarbattiType } from '../../types';
import { PlusCircle, Flame, RotateCcw } from 'lucide-react';

export const NewBatchModal: React.FC = () => {
  const { machine, user, sendCommand, setActiveTab, t } = useApp();

  const [agarbattiType, setAgarbattiType] = useState<AgarbattiType>('Sandal');
  const [fragrance, setFragrance] = useState('Royal Mysore Sandal');
  const [trayCount, setTrayCount] = useState(3);
  const [initialWeight, setInitialWeight] = useState(1.20);
  const [targetTemp, setTargetTemp] = useState(38.0);
  const [targetHumidity, setTargetHumidity] = useState(25.0);
  const [condition, setCondition] = useState<'Normal' | 'High Humidity' | 'Uneven Drying'>('Normal');

  const generatedBatchId = batchService.generateNextBatchId();

  const handleStartBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!machine || !user) return;

    const newBatch = batchService.createBatch({
      id: generatedBatchId,
      machineId: machine.id,
      ownerId: user.id,
      agarbattiType,
      fragrance,
      trayCount,
      initialWeight,
      targetTemp,
      targetHumidity,
      condition,
    });

    // Update shared machine state via actuator command
    sendCommand({
      command: 'START',
      payload: {
        batchId: newBatch.id,
        agarbattiType,
        initialWeight,
      },
    });

    setActiveTab('live-drying');
  };

  const handleReset = () => {
    setAgarbattiType('Sandal');
    setFragrance('Royal Mysore Sandal');
    setTrayCount(3);
    setInitialWeight(1.20);
    setTargetTemp(38.0);
    setTargetHumidity(25.0);
    setCondition('Normal');
  };

  return (
    <div className="max-w-2xl mx-auto bg-white border border-industrial-200 rounded-xl shadow-md p-6">
      <div className="flex items-center space-x-2 border-b border-industrial-100 pb-4 mb-6">
        <PlusCircle className="w-5 h-5 text-brand-primary" />
        <div>
          <h2 className="text-lg font-bold text-industrial-900">{t('newBatchTitle')}</h2>
          <p className="text-xs text-industrial-500">
            {t('machineLabel')}: {machine?.machineNumber}
          </p>
        </div>
      </div>

      <form onSubmit={handleStartBatch} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              {t('batchId')} (Auto)
            </label>
            <input
              type="text"
              readOnly
              value={generatedBatchId}
              className="w-full px-3 py-2 bg-industrial-100 border border-industrial-300 rounded-md text-xs font-mono font-bold text-industrial-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              {t('agarbattiType')}
            </label>
            <select
              value={agarbattiType}
              onChange={e => setAgarbattiType(e.target.value as AgarbattiType)}
              className="w-full px-3 py-2 border border-industrial-300 rounded-md text-xs font-semibold text-industrial-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="Sandal">{t('typeSandal')}</option>
              <option value="Rose">{t('typeRose')}</option>
              <option value="Jasmine">{t('typeJasmine')}</option>
              <option value="Floral">{t('typeFloral')}</option>
              <option value="Other">{t('typeOther')}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              {t('fragrance')}
            </label>
            <input
              type="text"
              required
              value={fragrance}
              onChange={e => setFragrance(e.target.value)}
              className="w-full px-3 py-2 border border-industrial-300 rounded-md text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              placeholder="e.g. Royal Mysore Sandal"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              {t('trayCount')}
            </label>
            <input
              type="number"
              min="1"
              max="5"
              value={trayCount}
              onChange={e => setTrayCount(Number(e.target.value))}
              className="w-full px-3 py-2 border border-industrial-300 rounded-md text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              {t('initialBatchWeight')}
            </label>
            <input
              type="number"
              step="0.05"
              min="0.1"
              value={initialWeight}
              onChange={e => setInitialWeight(Number(e.target.value))}
              className="w-full px-3 py-2 border border-industrial-300 rounded-md text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              {t('targetTemperature')}
            </label>
            <input
              type="number"
              step="0.5"
              value={targetTemp}
              onChange={e => setTargetTemp(Number(e.target.value))}
              className="w-full px-3 py-2 border border-industrial-300 rounded-md text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              {t('targetHumidity')}
            </label>
            <input
              type="number"
              step="1"
              value={targetHumidity}
              onChange={e => setTargetHumidity(Number(e.target.value))}
              className="w-full px-3 py-2 border border-industrial-300 rounded-md text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-industrial-700 mb-1">
            {t('dryingCondition')}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['Normal', 'High Humidity', 'Uneven Drying'] as const).map(c => (
              <button
                type="button"
                key={c}
                onClick={() => setCondition(c)}
                className={`py-2 px-3 rounded text-xs font-semibold border text-center transition-colors ${
                  condition === c
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                    : 'bg-white border-industrial-200 text-industrial-600 hover:bg-industrial-50'
                }`}
              >
                {c === 'Normal' ? t('condNormal') : c === 'High Humidity' ? t('condHighHumidity') : t('condUneven')}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-industrial-100 flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 bg-industrial-100 hover:bg-industrial-200 text-industrial-700 font-bold text-xs rounded-md transition-colors flex items-center space-x-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t('resetFormBtn')}</span>
          </button>

          <button
            type="submit"
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-md shadow transition-colors flex items-center space-x-2"
          >
            <Flame className="w-4 h-4" />
            <span>{t('startBatchBtn')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
