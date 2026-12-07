import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Settings, Save, ShieldAlert, Volume2, Globe, Cpu } from 'lucide-react';
import { Language } from '../../types';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    language,
    setLanguage,
    voiceEnabled,
    setVoiceEnabled,
    demoMode,
    setDemoMode,
    t,
  } = useApp();

  const [targetTemp, setTargetTemp] = useState(settings.targetTemperature);
  const [maxSafeTemp, setMaxSafeTemp] = useState(settings.maxSafeTemperature);
  const [targetHumidity, setTargetHumidity] = useState(settings.targetHumidity);
  const [maxTrayDiff, setMaxTrayDiff] = useState(settings.maxTrayDifference);
  const [maxTime, setMaxTime] = useState(settings.maxDryingTimeMinutes);
  const [fanMode, setFanMode] = useState(settings.fanMode);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      targetTemperature: targetTemp,
      maxSafeTemperature: maxSafeTemp,
      targetHumidity,
      maxTrayDifference: maxTrayDiff,
      maxDryingTimeMinutes: maxTime,
      fanMode,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white border border-industrial-200 rounded-xl p-6 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-industrial-100 text-industrial-800 rounded-lg">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-industrial-900">{t('settingsTitle')}</h2>
            <p className="text-xs text-industrial-500">System thresholds & artisan interaction preferences</p>
          </div>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold rounded-lg text-center">
          ✓ System settings updated & saved successfully.
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white border border-industrial-200 rounded-xl p-6 shadow-sm space-y-5">
        <h3 className="text-xs font-bold text-industrial-500 uppercase tracking-wider border-b border-industrial-100 pb-2">
          Safety & Operational Thresholds
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              Target Temperature (°C)
            </label>
            <input
              type="number"
              step="0.5"
              value={targetTemp}
              onChange={e => setTargetTemp(Number(e.target.value))}
              className="w-full px-3 py-2 border border-industrial-300 rounded-md text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              {t('maxSafeTempLabel')}
            </label>
            <input
              type="number"
              step="0.5"
              value={maxSafeTemp}
              onChange={e => setMaxSafeTemp(Number(e.target.value))}
              className="w-full px-3 py-2 border border-industrial-300 rounded-md text-xs font-mono font-bold text-red-700 focus:ring-2 focus:ring-red-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              Target Humidity (%)
            </label>
            <input
              type="number"
              step="1"
              value={targetHumidity}
              onChange={e => setTargetHumidity(Number(e.target.value))}
              className="w-full px-3 py-2 border border-industrial-300 rounded-md text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              {t('maxTrayDiffLabel')}
            </label>
            <input
              type="number"
              step="0.1"
              value={maxTrayDiff}
              onChange={e => setMaxTrayDiff(Number(e.target.value))}
              className="w-full px-3 py-2 border border-industrial-300 rounded-md text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              {t('maxDryingTimeLabel')}
            </label>
            <input
              type="number"
              value={maxTime}
              onChange={e => setMaxTime(Number(e.target.value))}
              className="w-full px-3 py-2 border border-industrial-300 rounded-md text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              {t('fanModeLabel')}
            </label>
            <select
              value={fanMode}
              onChange={e => setFanMode(e.target.value as any)}
              className="w-full px-3 py-2 border border-industrial-300 rounded-md text-xs font-bold focus:ring-2 focus:ring-emerald-500"
            >
              <option value="AUTO">AUTO (Speed scales with humidity)</option>
              <option value="CONTINUOUS">CONTINUOUS (Full 100% speed)</option>
              <option value="PULSED">PULSED (Intermittent eco-cycle)</option>
            </select>
          </div>
        </div>

        <h3 className="text-xs font-bold text-industrial-500 uppercase tracking-wider border-b border-industrial-100 pb-2 pt-2">
          Language, Voice & Demo Controls
        </h3>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-industrial-50 rounded-lg border border-industrial-200">
            <div className="flex items-center space-x-2">
              <Globe className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold text-industrial-800">Application Language</span>
            </div>
            <select
              value={language}
              onChange={e => setLanguage(e.target.value as Language)}
              className="px-2.5 py-1 text-xs font-bold border border-industrial-300 rounded"
            >
              <option value="en">English (EN)</option>
              <option value="ta">Tamil (தமிழ்)</option>
              <option value="hi">Hindi (हिन्दी)</option>
            </select>
          </div>

          <div className="flex items-center justify-between p-3 bg-industrial-50 rounded-lg border border-industrial-200">
            <div className="flex items-center space-x-2">
              <Volume2 className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold text-industrial-800">Browser Voice Guide</span>
            </div>
            <button
              type="button"
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              className={`px-3 py-1 text-xs font-bold rounded ${
                voiceEnabled ? 'bg-emerald-600 text-white' : 'bg-industrial-200 text-industrial-700'
              }`}
            >
              {voiceEnabled ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>

          <div className="flex items-center justify-between p-3 bg-industrial-50 rounded-lg border border-industrial-200">
            <div className="flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-amber-600" />
              <span className="text-xs font-bold text-industrial-800">SIH Hackathon Demo Mode</span>
            </div>
            <button
              type="button"
              onClick={() => setDemoMode(!demoMode)}
              className={`px-3 py-1 text-xs font-bold rounded ${
                demoMode ? 'bg-amber-500 text-white' : 'bg-industrial-200 text-industrial-700'
              }`}
            >
              {demoMode ? 'SIMULATED DATA ON' : 'OFF'}
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-industrial-100 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-md shadow transition-colors flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>{t('saveSettingsBtn')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
