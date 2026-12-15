'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useRouter } from 'next/navigation';
import { Phone, Lock, ArrowRight, RefreshCw, X, ShieldCheck } from 'lucide-react';
import { RoyalCrestMark } from './BrandLogo';

export default function OtpModal() {
  const { isLoginModalOpen, closeLoginModal, refreshUser, loginRedirect } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    let timer: any;
    if (cooldown > 0) {
      timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  if (!isLoginModalOpen) return null;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: phone }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || 'Failed to send OTP. Please check the mobile number.');
      } else {
        setStep('OTP');
        setSuccessMsg(data.message);
        if (data.devOtp) {
          setDevOtp(data.devOtp);
          // auto fill in dev test mode for seamless testing
          setOtp(data.devOtp);
        }
        setCooldown(data.cooldownSeconds || 60);
      }
    } catch (err: any) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: phone, otpCode: otp }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || 'Verification failed. Please check the OTP.');
      } else {
        await refreshUser();
        closeLoginModal();

        // Redirect logic based on profile completion status
        if (!data.user.isCompleted) {
          router.push('/register/profile');
        } else if (loginRedirect) {
          router.push(loginRedirect);
        } else {
          router.push('/dashboard');
        }
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gold-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Top Royal Burgundy Mesh Banner */}
        <div className="royal-mesh-bg p-6 text-white text-center relative">
          <button
            onClick={closeLoginModal}
            className="absolute top-4 right-4 text-white/80 hover:text-white p-1.5 rounded-full hover:bg-white/15 transition"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex justify-center mb-2">
            <RoyalCrestMark size="md" variant="dark" />
          </div>
          <h3 className="text-xl font-bold font-serif text-[#FCE7F3] tracking-tight">
            {step === 'PHONE' ? 'Sign In / Register' : 'Verify Mobile OTP'}
          </h3>
          <p className="text-xs text-[#FDF7FA]/85 mt-1">
            {step === 'PHONE'
              ? 'Enter your Indian mobile number to get started'
              : `Enter the 6-digit verification code sent to ${phone}`}
          </p>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-medium">
              {error}
            </div>
          )}

          {successMsg && step === 'OTP' && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 rounded-lg text-xs">
              {successMsg}
            </div>
          )}

          {devOtp && step === 'OTP' && (
            <div className="mb-4 p-3 bg-gold-50 border border-gold-300 rounded-lg text-xs text-gold-900">
              <span className="font-semibold text-gold-800">Verification Code:</span>{' '}
              <span className="font-mono font-bold text-sm bg-white px-2 py-0.5 rounded border border-gold-400">
                {devOtp}
              </span>
              <p className="text-[11px] text-gray-500 mt-1">
                (Click Verify or type the code to proceed)
              </p>
            </div>
          )}

          {step === 'PHONE' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5">
                  Mobile Number (India)
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3 flex items-center gap-1.5 text-gray-600 font-medium text-sm border-r border-gray-300 pr-2">
                    <span className="text-base">🇮🇳</span>
                    <span>+91</span>
                  </div>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    className="w-full pl-20 pr-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-maroon-700 focus:border-transparent text-gray-900 font-medium text-base tracking-wider"
                  />
                </div>
                <p className="text-[11px] text-gray-500 mt-1.5 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-gold-600" />
                  Your phone number will remain 100% private and protected.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || phone.length < 10}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-maroon-800 to-maroon-900 text-white font-semibold flex items-center justify-center gap-2 hover:from-maroon-700 hover:to-maroon-800 transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Send Verification Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="pt-2 text-center">
                <p className="text-xs text-gray-500">
                  By continuing, you confirm you are 18+ and agree to our{' '}
                  <a href="/terms" className="text-maroon-800 underline">Terms</a> &{' '}
                  <a href="/privacy-policy" className="text-maroon-800 underline">Privacy Policy</a>.
                </p>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5">
                  Enter 6-Digit OTP
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-center tracking-[0.5em] text-2xl font-bold font-mono py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-maroon-700 focus:border-transparent text-maroon-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setStep('PHONE')}
                  className="text-gray-500 hover:text-maroon-800 underline"
                >
                  Change mobile number
                </button>
                <button
                  type="button"
                  disabled={cooldown > 0 || loading}
                  onClick={handleSendOtp}
                  className="text-maroon-800 font-semibold hover:underline disabled:text-gray-400 disabled:no-underline"
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length < 6}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#6B21A8] via-[#DB2777] to-[#F97316] text-white font-bold flex items-center justify-center gap-2 hover:brightness-110 transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Verify & Continue</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
