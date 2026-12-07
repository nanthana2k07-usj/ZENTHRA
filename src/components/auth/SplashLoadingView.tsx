import React, { useState, useEffect } from 'react';
import { ZenthraLogo } from '../common/ZenthraLogo';
import { ShieldCheck, ArrowRight } from 'lucide-react';

interface SplashLoadingViewProps {
  onComplete: () => void;
}

export const SplashLoadingView: React.FC<SplashLoadingViewProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Initializing ZENTHRA IoT Engine...');

  useEffect(() => {
    const steps = [
      { at: 20, text: 'Connecting to Machine Serial ZNT-2026-001...' },
      { at: 45, text: 'Verifying Multi-Tray Temperature Sensors...' },
      { at: 70, text: 'Calibrating Load Cell Weight Telemetry...' },
      { at: 90, text: 'Security Handshake Verified. Opening System...' },
      { at: 100, text: 'ZENTHRA Ready.' },
    ];

    const timer = setInterval(() => {
      setProgress(prev => {
        const next = Math.min(100, prev + 10);
        const matched = steps.find(s => s.at <= next);
        if (matched) {
          setStatusText(matched.text);
        }

        if (next >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            onComplete();
          }, 200);
          return 100;
        }
        return next;
      });
    }, 60);

    // Guaranteed safety timeout (1.5 seconds max)
    const fallbackTimer = setTimeout(() => {
      onComplete();
    }, 1500);

    return () => {
      clearInterval(timer);
      clearTimeout(fallbackTimer);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-slate-900 text-white flex flex-col items-center justify-center p-6 z-50">
      {/* Central Pulsing Logo */}
      <div className="flex flex-col items-center space-y-4">
        <ZenthraLogo size={72} showText={false} />
        <div className="text-center">
          <h1 className="text-3xl font-black font-mono tracking-wider text-white">
            ZENTHRA
          </h1>
          <p className="text-xs font-semibold text-emerald-400 uppercase tracking-widest mt-1">
            Smart Agarbatti Drying System
          </p>
        </div>
      </div>

      {/* Progress & Boot Status */}
      <div className="w-full max-w-sm mt-10 space-y-3">
        <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex justify-between items-center text-[11px] font-mono text-slate-400">
          <span className="truncate pr-2">{statusText}</span>
          <span className="font-bold text-emerald-400">{progress}%</span>
        </div>
      </div>

      {/* Skip Button */}
      <button
        onClick={onComplete}
        className="mt-8 px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg flex items-center space-x-1.5 transition-colors border border-slate-700"
      >
        <span>Open App Directly</span>
        <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
      </button>

      {/* Footer Badge */}
      <div className="absolute bottom-6 flex items-center space-x-2 text-[10px] text-slate-500 font-mono">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
        <span>Smart India Hackathon Hardware Project</span>
      </div>
    </div>
  );
};
