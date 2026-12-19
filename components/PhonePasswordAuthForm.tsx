'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, ArrowRight, Eye, EyeOff, UserPlus, LogIn } from 'lucide-react';
import { useAuth } from './AuthContext';

interface PhonePasswordAuthFormProps {
  defaultTab?: 'LOGIN' | 'REGISTER';
  initialPhone?: string;
  redirectAfterSuccess?: string;
  onSuccess?: () => void;
}

export default function PhonePasswordAuthForm({
  defaultTab = 'LOGIN',
  initialPhone = '',
  redirectAfterSuccess,
  onSuccess,
}: PhonePasswordAuthFormProps) {
  const router = useRouter();
  const { refreshUser, closeLoginModal, loginRedirect } = useAuth();

  const [authTab, setAuthTab] = useState<'LOGIN' | 'REGISTER'>(defaultTab);
  const [phone, setPhone] = useState(initialPhone);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cleanTenDigits = phone.replace(/\D/g, '').slice(-10);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^[6-9]\d{9}$/.test(cleanTenDigits)) {
      setError('Please enter a valid 10-digit Indian mobile number starting with 6-9.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (authTab === 'REGISTER' && password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = authTab === 'REGISTER' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        authTab === 'REGISTER'
          ? { phoneNumber: cleanTenDigits, password, confirmPassword }
          : { phoneNumber: cleanTenDigits, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || 'Authentication failed. Please check your details.');
        return;
      }

      await refreshUser();
      closeLoginModal();

      if (onSuccess) {
        onSuccess();
        return;
      }

      const targetRedirect = redirectAfterSuccess || loginRedirect;
      if (!data.user?.hasProfile && data.user?.role !== 'ADMIN') {
        router.push('/register/profile');
      } else if (targetRedirect) {
        router.push(targetRedirect);
      } else {
        router.push(data.redirectTo || '/dashboard');
      }
    } catch {
      setError('Network error while signing in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Mode Switch Tabs */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-purple-50 border border-pink-200 text-xs font-bold">
        <button
          type="button"
          onClick={() => {
            setAuthTab('LOGIN');
            setError(null);
          }}
          className={`py-2.5 px-3 rounded-lg flex items-center justify-center gap-1.5 transition ${
            authTab === 'LOGIN'
              ? 'bg-gradient-to-r from-[#6B21A8] to-[#DB2777] text-white shadow-sm'
              : 'text-purple-900 hover:bg-white'
          }`}
        >
          <LogIn className="w-3.5 h-3.5" />
          <span>Sign In</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setAuthTab('REGISTER');
            setError(null);
          }}
          className={`py-2.5 px-3 rounded-lg flex items-center justify-center gap-1.5 transition ${
            authTab === 'REGISTER'
              ? 'bg-gradient-to-r from-[#DB2777] to-[#F97316] text-white shadow-sm'
              : 'text-purple-900 hover:bg-white'
          }`}
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>New Registration</span>
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1.5">
            {authTab === 'REGISTER' ? 'Mobile Number (+91) *' : 'Registered Mobile Number (+91) *'}
          </label>
          <div className="flex rounded-xl border border-gray-300 overflow-hidden focus-within:ring-2 focus-within:ring-purple-700 focus-within:border-purple-700">
            <span className="bg-purple-50 px-3.5 py-2.5 text-sm font-semibold text-purple-900 border-r border-gray-200 flex items-center select-none">
              🇮🇳 +91
            </span>
            <input
              type="tel"
              required
              maxLength={10}
              placeholder="Enter 10-digit mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              autoComplete="tel-national"
              className="w-full px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none"
            />
          </div>
          {authTab === 'REGISTER' && (
            <p className="text-[11px] text-purple-800 mt-1">
              This phone number will automatically appear as your Profile Contact Phone Number and cannot be changed later.
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 mb-1.5">
            {authTab === 'REGISTER' ? 'Create Password (min 6 characters) *' : 'Password *'}
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              placeholder={authTab === 'REGISTER' ? 'Type your password' : 'Enter your password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={authTab === 'REGISTER' ? 'new-password' : 'current-password'}
              className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-gray-300 text-sm text-gray-900 focus:ring-2 focus:ring-purple-700 focus:border-purple-700 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {authTab === 'REGISTER' && (
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1.5">
              Confirm Password *
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="Re-type password to confirm"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-gray-300 text-sm text-gray-900 focus:ring-2 focus:ring-purple-700 focus:border-purple-700 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#6B21A8] via-[#DB2777] to-[#F97316] text-white font-bold text-sm hover:brightness-110 transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <span>
            {loading
              ? authTab === 'REGISTER'
                ? 'Creating Account...'
                : 'Signing In...'
              : authTab === 'REGISTER'
              ? 'Register & Create Profile'
              : 'Sign In to My Profile'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-2 text-[11px] text-gray-500 pt-1">
          <Lock className="w-3.5 h-3.5 text-purple-800 shrink-0 mt-0.5" />
          <span>
            {authTab === 'REGISTER'
              ? 'Every subsequent login uses your mobile number & password directly. You can change your password anytime after login (phone number stays locked).'
              : 'Phone numbers remain hidden by default across public pages and are shared only under authorized rules and consent.'}
          </span>
        </div>
      </form>
    </div>
  );
}
