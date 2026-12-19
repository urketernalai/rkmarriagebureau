'use client';

import React, { useState, useEffect, useRef, useId } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, ArrowRight, RefreshCw, ShieldCheck, Smartphone } from 'lucide-react';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';
import { getFirebaseAuth } from '@/lib/firebaseClient';
import { useAuth } from './AuthContext';

interface PhoneOtpAuthFormProps {
  mode?: 'member' | 'admin';
  initialPhone?: string;
  redirectAfterSuccess?: string;
  onSuccess?: () => void;
}

export default function PhoneOtpAuthForm({
  mode = 'member',
  initialPhone = '',
  redirectAfterSuccess,
  onSuccess,
}: PhoneOtpAuthFormProps) {
  const router = useRouter();
  const { refreshUser, closeLoginModal, loginRedirect } = useAuth();
  const rawId = useId().replace(/:/g, '');
  const recaptchaId = `rk-recaptcha-${mode}-${rawId}`;

  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phone, setPhone] = useState(initialPhone);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [provider, setProvider] = useState<string>('MOCK');

  const confirmationRef = useRef<ConfirmationResult | null>(null);
  const verifierRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    fetch('/api/auth/otp-config')
      .then((r) => r.json())
      .then((d) => {
        if (d?.provider) setProvider(d.provider);
      })
      .catch(() => {});

    return () => {
      if (verifierRef.current) {
        try {
          verifierRef.current.clear();
        } catch {}
        verifierRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const cleanTenDigits = phone.replace(/\D/g, '').slice(-10);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setDevOtp(null);

    if (!/^[6-9]\d{9}$/.test(cleanTenDigits)) {
      setError('Please enter a valid 10-digit Indian mobile number starting with 6-9.');
      return;
    }

    setLoading(true);
    try {
      if (provider === 'FIREBASE') {
        const fbAuth = getFirebaseAuth();
        if (!fbAuth) {
          throw new Error('Firebase authentication is not initialized in the browser.');
        }

        if (verifierRef.current) {
          try {
            verifierRef.current.clear();
          } catch {}
          verifierRef.current = null;
        }

        verifierRef.current = new RecaptchaVerifier(fbAuth, recaptchaId, {
          size: 'invisible',
        });

        const formattedPhone = `+91${cleanTenDigits}`;
        const confirmation = await signInWithPhoneNumber(fbAuth, formattedPhone, verifierRef.current);
        confirmationRef.current = confirmation;
        setStep('OTP');
        setSuccessMsg(`Real SMS OTP sent via Firebase to +91 ${cleanTenDigits}.`);
        setCooldown(60);
        return;
      }

      // Server-side SMS Gateway (FAST2SMS / MSG91 / TWILIO) or MOCK mode
      const endpoint = mode === 'admin' ? '/api/auth/admin-otp' : '/api/auth/send-otp';
      const payload =
        mode === 'admin'
          ? { action: 'send', phoneNumber: cleanTenDigits }
          : { phoneNumber: cleanTenDigits };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || 'Failed to send OTP. Please check your mobile number.');
      } else {
        setStep('OTP');
        setSuccessMsg(data.message || 'Verification code sent.');
        if (data.devOtp) {
          setDevOtp(data.devOtp);
          setOtp(data.devOtp);
        }
        setCooldown(data.cooldownSeconds || 60);
      }
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setError(
          'Firebase Phone Sign-In is disabled in Firebase Console. Enable Phone authentication in Firebase Console or switch OTP provider in Admin Portal.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setError(
          'Current domain is not authorized in Firebase Authentication Settings. Add this domain/localhost in Firebase Console → Authorized domains.'
        );
      } else if (code === 'auth/too-many-requests') {
        setError('Too many SMS OTP requests. Please wait a few minutes before retrying.');
      } else {
        setError(err?.message || 'Failed to send OTP. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (provider === 'FIREBASE' && confirmationRef.current) {
        const cred = await confirmationRef.current.confirm(otp.trim());
        const firebaseIdToken = await cred.user.getIdToken();

        const endpoint = mode === 'admin' ? '/api/auth/admin-otp' : '/api/auth/verify-otp';
        const payload =
          mode === 'admin'
            ? { action: 'verify-firebase', firebaseIdToken }
            : { firebaseIdToken };

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
          setError(data.message || 'Verification failed.');
          return;
        }

        await refreshUser();
        if (onSuccess) {
          onSuccess();
        } else {
          closeLoginModal();
          if (mode === 'admin') {
            window.location.reload();
          } else if (!data.user?.isCompleted) {
            router.push('/register/profile');
          } else {
            router.push(redirectAfterSuccess || loginRedirect || '/dashboard');
          }
        }
        return;
      }

      // Server SMS / MOCK verification
      const endpoint = mode === 'admin' ? '/api/auth/admin-otp' : '/api/auth/verify-otp';
      const payload =
        mode === 'admin'
          ? { action: 'verify', phoneNumber: cleanTenDigits, otp: otp.trim() }
          : { phoneNumber: cleanTenDigits, otpCode: otp.trim() };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || 'Verification failed. Please check the OTP.');
      } else {
        await refreshUser();
        if (onSuccess) {
          onSuccess();
        } else {
          closeLoginModal();
          if (mode === 'admin') {
            window.location.reload();
          } else if (!data.user?.isCompleted) {
            router.push('/register/profile');
          } else {
            router.push(redirectAfterSuccess || loginRedirect || '/dashboard');
          }
        }
      }
    } catch (err: any) {
      if (err?.code === 'auth/invalid-verification-code') {
        setError('Invalid SMS OTP code. Please check the 6-digit code and try again.');
      } else if (err?.code === 'auth/code-expired') {
        setError('SMS OTP has expired. Please request a new verification code.');
      } else {
        setError(err?.message || 'Network error while verifying OTP.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Invisible reCAPTCHA mount point for Firebase Phone OTP */}
      <div id={recaptchaId} />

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
          <span className="font-semibold text-gold-800">Test Mode OTP Code:</span>{' '}
          <span className="font-mono font-bold text-sm bg-white px-2 py-0.5 rounded border border-gold-400">
            {devOtp}
          </span>
          <p className="text-[11px] text-gray-500 mt-1">
            (Sandbox OTP mode active — click Verify or configure Live SMS/Firebase in Admin Portal → Phone OTP Setup)
          </p>
        </div>
      )}

      <div className="mb-3 flex items-center justify-between text-[11px] text-purple-900 bg-purple-50 border border-pink-200 px-3 py-1.5 rounded-lg">
        <span className="flex items-center gap-1.5 font-semibold">
          <Smartphone className="w-3.5 h-3.5 text-pink-600" />
          <span>Phone OTP Mode:</span>
        </span>
        <span className="font-mono font-bold text-purple-950">
          {provider === 'FIREBASE'
            ? 'Firebase Live SMS'
            : provider === 'MOCK'
            ? 'Test OTP Mode'
            : `${provider} Live SMS`}
        </span>
      </div>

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
              <ShieldCheck className="w-3.5 h-3.5 text-gold-600 shrink-0" />
              Your phone number will remain 100% private and protected.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || cleanTenDigits.length < 10}
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#6B21A8] via-[#DB2777] to-[#F97316] text-white font-bold flex items-center justify-center gap-2 hover:brightness-110 transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Send Verification OTP</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {mode === 'member' && (
            <div className="pt-2 text-center">
              <p className="text-xs text-gray-500">
                By continuing, you confirm you are 18+ and agree to our{' '}
                <a href="/terms" className="text-maroon-800 underline">
                  Terms
                </a>{' '}
                &amp;{' '}
                <a href="/privacy-policy" className="text-maroon-800 underline">
                  Privacy Policy
                </a>
                .
              </p>
            </div>
          )}
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5">
              Enter 6-Digit OTP
            </label>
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

          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                setStep('PHONE');
                setOtp('');
                setError(null);
                setSuccessMsg(null);
              }}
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
                <span>Verify &amp; Continue</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
