import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Cpu, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';

export const RegisterMachineView: React.FC = () => {
  const { registerMachine, setActiveTab, t } = useApp();

  const [machineNumber, setMachineNumber] = useState('ZNT-2026-001');
  const [machineName, setMachineName] = useState('ZENTHRA Dryer 01');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!machineNumber) {
      setError('Machine Number is required.');
      return;
    }

    try {
      registerMachine(machineNumber, machineName);
      setSuccess(true);
      setTimeout(() => {
        setActiveTab('dashboard');
      }, 1200);
    } catch (err: any) {
      setError(err.message || 'Failed to connect machine.');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4">
      <div className="max-w-md w-full bg-white border border-industrial-200 rounded-xl shadow-md p-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-industrial-900 text-emerald-400 font-bold text-xl mb-3 shadow-md">
            <Cpu className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold text-industrial-900 tracking-tight">
            {t('registerMachineTitle')}
          </h2>
          <p className="text-xs text-industrial-500 mt-1">
            {t('registerMachineSub')}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md font-medium">
            {error}
          </div>
        )}

        {success ? (
          <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-lg text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto animate-bounce" />
            <h3 className="font-extrabold text-emerald-900 text-sm">{t('connectedSuccess')}</h3>
            <div className="text-xs font-mono text-emerald-800">
              Machine: <strong>{machineNumber.toUpperCase()}</strong>
            </div>
            <div className="text-xs font-bold text-emerald-700 flex items-center justify-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Status: ONLINE</span>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-industrial-700 mb-1">
                {t('machineNumberLabel')}
              </label>
              <input
                type="text"
                required
                value={machineNumber}
                onChange={e => setMachineNumber(e.target.value)}
                className="w-full px-3 py-2 border border-industrial-300 rounded-md text-xs font-mono font-bold uppercase focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="ZNT-2026-001"
              />
              <p className="text-[10px] text-industrial-400 mt-1">
                Format: ZNT-YYYY-XXX (Found on physical machine side panel)
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-industrial-700 mb-1">
                {t('machineNameLabel')}
              </label>
              <input
                type="text"
                value={machineName}
                onChange={e => setMachineName(e.target.value)}
                className="w-full px-3 py-2 border border-industrial-300 rounded-md text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="ZENTHRA Dryer 01"
              />
            </div>

            <div className="p-3 bg-industrial-50 rounded border border-industrial-200 text-[11px] text-industrial-600 space-y-1">
              <div className="flex items-center space-x-1 font-bold text-industrial-800">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Security Rule</span>
              </div>
              <p>One physical machine belongs exclusively to one authorized owner account.</p>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-md shadow transition-colors flex items-center justify-center space-x-2"
            >
              <span>{t('connectMachineBtn')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
