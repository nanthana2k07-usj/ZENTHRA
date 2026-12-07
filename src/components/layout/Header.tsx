import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Language } from '../../types';
import { voiceGuide } from '../../services/voiceService';
import { Volume2, VolumeX, Globe, Cpu, User, LogOut, ChevronDown, Play, Download } from 'lucide-react';

export const Header: React.FC = () => {
  const {
    machine,
    machineState,
    language,
    setLanguage,
    voiceEnabled,
    setVoiceEnabled,
    demoMode,
    user,
    signOut,
    t,
  } = useApp();

  const [secondsAgo, setSecondsAgo] = useState(2);
  const [profileOpen, setProfileOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsAgo(prev => (prev >= 5 ? 1 : prev + 1));
    }, 1000);

    const handleBeforeInstall = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    return () => {
      clearInterval(timer);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallApp = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(() => setDeferredPrompt(null));
    } else {
      alert('To install ZENTHRA as an app, use your browser menu and click "Add to Home Screen" or "Install App".');
    }
  };

  const languageOptions: { code: Language; label: string; native: string }[] = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  ];

  return (
    <header className="bg-white border-b border-slate-200/80 px-4 lg:px-6 py-3 sticky top-0 z-30 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Machine Badge & Online Status */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg">
            <Cpu className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">{t('machineLabel')}:</span>
            <span className="text-xs font-mono font-bold text-slate-900">
              {machine?.machineNumber || machineState.machineNumber}
            </span>
            <span className="flex items-center space-x-1 pl-2 border-l border-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[11px] font-semibold text-emerald-700">{t('statusOnline')}</span>
            </span>
          </div>

          <span className="hidden sm:inline-block text-xs text-slate-400 font-mono">
            {t('lastUpdated')}: {secondsAgo}{t('secondsAgo')}
          </span>
        </div>

        {/* Center: SIH Badge & Demo Mode */}
        {demoMode && (
          <div className="hidden md:flex items-center space-x-2 bg-amber-50 border border-amber-200 text-amber-800 text-xs px-3 py-1 rounded-lg font-medium">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span>{t('demoModeBadge')}</span>
          </div>
        )}

        {/* Right: Language, Voice, Install App & Profile */}
        <div className="flex items-center space-x-2">
          {/* Install Standalone App Button */}
          <button
            onClick={handleInstallApp}
            className="hidden sm:flex items-center space-x-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold px-2.5 py-1.5 rounded-lg transition-colors"
            title="Install ZENTHRA as a Standalone App"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            <span>Install App</span>
          </button>

          {/* Language Selector */}
          <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-lg p-1">
            <Globe className="w-4 h-4 text-slate-500 ml-1.5 mr-1" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-transparent text-xs font-bold text-slate-800 cursor-pointer focus:outline-none pr-1"
              aria-label="Language selector"
            >
              {languageOptions.map(opt => (
                <option key={opt.code} value={opt.code}>
                  {opt.native} ({opt.code.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          {/* Voice Guide Toggle & Test Speaker */}
          <div className="flex items-center space-x-1 bg-slate-50 border border-slate-200 rounded-lg p-1">
            <button
              onClick={() => {
                setVoiceEnabled(!voiceEnabled);
                if (!voiceEnabled) {
                  setTimeout(() => voiceGuide.testVoice(), 100);
                }
              }}
              className={`flex items-center space-x-1.5 text-xs font-medium px-2.5 py-1 rounded-md transition-colors ${
                voiceEnabled
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-200 text-slate-600'
              }`}
              title={voiceEnabled ? t('voiceGuideOn') : t('voiceGuideOff')}
            >
              {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{t('voiceGuideToggle')}</span>
            </button>

            {voiceEnabled && (
              <button
                onClick={() => voiceGuide.testVoice()}
                className="p-1.5 text-emerald-700 hover:text-emerald-900 hover:bg-emerald-50 rounded transition-colors"
                title="Test Voice Speech Output"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
              </button>
            )}
          </div>

          {/* User Profile */}
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center space-x-2 bg-slate-100 border border-slate-200 hover:bg-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-800 transition-colors"
            >
              <User className="w-4 h-4 text-emerald-600" />
              <span className="hidden lg:inline">{user?.name || 'Artisan User'}</span>
              <ChevronDown className="w-3 h-3 text-slate-500" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-50">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-900">{user?.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                </div>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    signOut();
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center space-x-2 font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
