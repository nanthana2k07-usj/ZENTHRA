import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { machineSecurityService } from '../../services/machineSecurityService';
import { Cpu, ShieldCheck, Edit3, Trash2, CheckCircle2, User, RefreshCw } from 'lucide-react';

export const MyMachineView: React.FC = () => {
  const { machine, user, setActiveTab, t } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState(machine?.machineName || 'ZENTHRA Dryer 01');

  if (!machine || !user) {
    return (
      <div className="p-8 text-center bg-white rounded-xl border border-industrial-200">
        <Cpu className="w-12 h-12 text-industrial-400 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-industrial-900">No Machine Connected</h2>
        <p className="text-xs text-industrial-500 mt-1 mb-4">Please register a ZENTHRA hardware unit serial number.</p>
        <button
          onClick={() => setActiveTab('machine-registration')}
          className="px-4 py-2 bg-emerald-600 text-white font-bold text-xs rounded-md"
        >
          {t('connectMachineBtn')}
        </button>
      </div>
    );
  }

  const handleSaveRename = () => {
    machineSecurityService.renameMachine(machine.id, nameInput);
    setIsEditing(false);
  };

  const handleDisconnect = () => {
    if (confirm('Are you sure you want to disconnect this machine from your account?')) {
      machineSecurityService.disconnectMachine(machine.id);
      setActiveTab('machine-registration');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Title Header */}
      <div className="bg-white border border-industrial-200 rounded-xl p-6 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-industrial-900 text-emerald-400 rounded-lg">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-industrial-900">{t('myMachineTitle')}</h2>
            <p className="text-xs text-industrial-500">Hardware Serial Binding & Ownership Management</p>
          </div>
        </div>

        <span className="flex items-center space-x-1.5 px-3 py-1 rounded bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>{t('statusOnline')}</span>
        </span>
      </div>

      {/* Security Verification Box */}
      <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl flex items-start space-x-3">
        <ShieldCheck className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="font-bold text-xs text-emerald-900 uppercase">{t('securityVerified')}</h3>
          <p className="text-xs text-emerald-800 mt-0.5">{t('securityDesc')}</p>
        </div>
      </div>

      {/* Details Grid */}
      <div className="bg-white border border-industrial-200 rounded-xl p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-industrial-100">
          <div>
            <span className="text-[10px] text-industrial-400 font-semibold uppercase block mb-1">
              {t('machineNumberLabel')}
            </span>
            <span className="text-base font-mono font-extrabold text-industrial-900 bg-industrial-100 px-3 py-1.5 rounded border border-industrial-300 inline-block">
              {machine.machineNumber}
            </span>
          </div>

          <div>
            <span className="text-[10px] text-industrial-400 font-semibold uppercase block mb-1">
              {t('machineNameLabel')}
            </span>
            {isEditing ? (
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  className="px-2.5 py-1 border border-industrial-300 rounded text-xs font-bold focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  onClick={handleSaveRename}
                  className="px-3 py-1 bg-emerald-600 text-white font-bold text-xs rounded"
                >
                  Save
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold text-industrial-900">{machine.machineName}</span>
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-1 text-industrial-400 hover:text-industrial-800"
                  title={t('renameMachineBtn')}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-[10px] text-industrial-400 font-semibold uppercase block">{t('ownerLabel')}</span>
            <span className="font-semibold text-industrial-900 flex items-center space-x-1 mt-0.5">
              <User className="w-3.5 h-3.5 text-brand-primary" />
              <span>{user.name}</span>
            </span>
          </div>

          <div>
            <span className="text-[10px] text-industrial-400 font-semibold uppercase block">{t('firmwareLabel')}</span>
            <span className="font-mono text-industrial-700 mt-0.5 block">{machine.firmwareVersion}</span>
          </div>

          <div>
            <span className="text-[10px] text-industrial-400 font-semibold uppercase block">{t('lastUpdated')}</span>
            <span className="font-mono text-industrial-700 mt-0.5 block">2 seconds ago</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-industrial-100 flex items-center justify-between">
          <button
            onClick={handleDisconnect}
            className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs rounded-md transition-colors flex items-center space-x-1.5"
          >
            <Trash2 className="w-4 h-4 text-red-600" />
            <span>{t('disconnectMachineBtn')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
