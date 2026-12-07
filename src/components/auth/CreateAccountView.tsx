import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserPlus, User, Mail, Phone, Key, ArrowRight } from 'lucide-react';

export const CreateAccountView: React.FC = () => {
  const { createAccount, setActiveTab, t } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !phone || !password || !confirmPassword) {
      setError('All fields are required.');
      return;
    }

    if (!email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      createAccount({ name, email, phone, password });
    } catch (err: any) {
      setError(err.message || 'Failed to create account.');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4">
      <div className="max-w-md w-full bg-white border border-industrial-200 rounded-xl shadow-md p-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-600 text-white font-bold text-xl mb-3 shadow-md">
            Z
          </div>
          <h2 className="text-2xl font-extrabold text-industrial-900 tracking-tight">
            {t('createAccountTitle')}
          </h2>
          <p className="text-xs text-industrial-500 mt-1">
            ZENTHRA Smart Agarbatti Drying System
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              {t('fullName')}
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-industrial-400 absolute left-3 top-3" />
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-industrial-300 rounded-md text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="Lakshmi Devi"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              {t('email')}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-industrial-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-industrial-300 rounded-md text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="artisan@zenthra.io"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              {t('phone')}
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-industrial-400 absolute left-3 top-3" />
              <input
                type="tel"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-industrial-300 rounded-md text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="+91 98765 43210"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              {t('password')}
            </label>
            <div className="relative">
              <Key className="w-4 h-4 text-industrial-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-industrial-300 rounded-md text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-industrial-700 mb-1">
              {t('confirmPassword')}
            </label>
            <div className="relative">
              <Key className="w-4 h-4 text-industrial-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-industrial-300 rounded-md text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-md shadow transition-colors flex items-center justify-center space-x-2"
          >
            <span>{t('createAccountBtn')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-5 text-center border-t border-industrial-100 pt-4">
          <button
            onClick={() => setActiveTab('sign-in')}
            className="text-xs text-industrial-600 hover:text-emerald-700 font-semibold"
          >
            {t('alreadyAccount')}
          </button>
        </div>
      </div>
    </div>
  );
};
