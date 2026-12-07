import React from 'react';
import { useApp } from '../../context/AppContext';
import { AlertTriangle, ShieldAlert, X } from 'lucide-react';

export const AlertBanner: React.FC = () => {
  const { machineState, dismissAlert, t } = useApp();

  const activeAlerts = machineState.alerts.filter(a => !a.dismissed);

  if (activeAlerts.length === 0) return null;

  return (
    <div className="space-y-2 mb-4">
      {activeAlerts.map(alert => {
        const isCritical = alert.severity === 'CRITICAL';
        return (
          <div
            key={alert.id}
            className={`p-3.5 rounded-lg border flex items-start justify-between shadow-sm transition-all ${
              isCritical
                ? 'bg-red-50 border-red-300 text-red-900 animate-pulse-subtle'
                : 'bg-amber-50 border-amber-300 text-amber-900'
            }`}
          >
            <div className="flex items-start space-x-3">
              {isCritical ? (
                <ShieldAlert className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
              )}
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-xs uppercase tracking-wider">{alert.title}</span>
                  <span className="text-[10px] opacity-75 font-mono">[{alert.timestamp}]</span>
                </div>
                <p className="text-xs mt-0.5 leading-relaxed">{alert.description}</p>
              </div>
            </div>

            <button
              onClick={() => dismissAlert(alert.id)}
              className="text-industrial-500 hover:text-industrial-800 p-1 rounded-md transition-colors"
              title={t('dismissAlert')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
