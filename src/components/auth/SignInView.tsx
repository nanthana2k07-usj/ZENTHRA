import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ZenthraLogo } from '../common/ZenthraLogo';
import { LogIn, Key, Mail, Sparkles, ShieldCheck } from 'lucide-react';

export const SignInView: React.FC = () => {
  const { signIn, demoSignIn, setActiveTab, t } = useApp();
  const [email, setEmail] = useState('artisan@zenthra.io');
  const [password, setPassword] = useState('password123');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      signIn(email, password);
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-10 px-4">
      <div className="max-w-md w-full bg-white border border-slate-200/80 rounded-2xl shadow-sm p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <ZenthraLogo size={48} showText={true} />
          <p className="text-xs text-slate-500 mt-2 font-medium">
            {t('tagline')}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t('email')}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="artisan@zenthra.io"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t('password')}
            </label>
            <div className="relative">
              <Key className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center space-x-2 text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500"
              />
              <span>{t('rememberMe')}</span>
            </label>

            <button type="button" className="text-emerald-700 hover:underline font-medium">
              {t('forgotPassword')}
            </button>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow transition-colors flex items-center justify-center space-x-2"
          >
            <LogIn className="w-4 h-4" />
            <span>{t('signInBtn')}</span>
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
          <button
            onClick={() => demoSignIn()}
            className="w-full py-2.5 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{t('demoLoginBtn')} (SIH Judge Quick Entry)</span>
          </button>

          <div className="text-center">
            <button
              onClick={() => setActiveTab('create-account')}
              className="text-xs text-slate-600 hover:text-emerald-700 font-semibold"
            >
              {t('needAccount')}
            </button>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center space-x-2 text-[10px] text-slate-400 font-mono">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>{t('sihBadge')}</span>
        </div>
      </div>
    </div>
  );
};
