'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Phone,
  Lock,
  Crown,
  X,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from './AuthContext';

interface ContactActionButtonProps {
  profileId: string;
  matrimonyId: string;
  fullName: string;
  className?: string;
  label?: string;
  onRevealed?: (phoneNumber: string) => void;
}

export default function ContactActionButton({
  profileId,
  matrimonyId,
  fullName,
  className = '',
  label = 'Contact',
  onRevealed,
}: ContactActionButtonProps) {
  const { user, refreshUser } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleOpenContact = async () => {
    setOpen(true);
    setError(null);
    setStatus(null);
    setPassword('');

    // Admins see member contact numbers directly without member password re-verification
    if (user?.role === 'ADMIN') {
      setLoading(true);
      try {
        const res = await fetch(`/api/contact/check?profileId=${encodeURIComponent(profileId)}`);
        const data = await res.json();
        if (!res.ok || !data.success) {
          setError(data.message || 'Unable to retrieve contact number.');
        } else {
          setStatus(data);
          if (data.isUnlocked && data.phoneNumber && onRevealed) {
            onRevealed(data.phoneNumber);
          }
        }
      } catch {
        setError('Network error checking contact access.');
      } finally {
        setLoading(false);
      }
    } else {
      // Pre-fill only phone number if member is already signed in (never pre-fill password)
      if (user?.phoneNumber) {
        setPhoneNumber(user.phoneNumber.replace(/^\+91/, ''));
      }
    }
  };

  const handleVerifyAndReveal = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/contact/verify-reveal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetProfileId: profileId,
          phoneNumber,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || 'Invalid registered mobile number or password.');
        return;
      }

      setPassword('');
      setStatus(data);
      if (!user) {
        await refreshUser();
      }
      if (data.isUnlocked && data.phoneNumber && onRevealed) {
        onRevealed(data.phoneNumber);
      }
    } catch {
      setError('Network error verifying credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    setPassword('');
    setError(null);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpenContact}
        className={
          className ||
          'py-2 px-3 text-center text-xs font-bold bg-gradient-to-r from-pink-500 to-orange-500 hover:brightness-110 text-white rounded-xl shadow-sm transition flex items-center justify-center gap-1'
        }
      >
        <Phone className="w-3.5 h-3.5" />
        <span>{label}</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 border-2 border-pink-300 shadow-2xl space-y-4 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold text-purple-800 uppercase tracking-wider">
                  {matrimonyId} • Contact Verification
                </span>
                <h3 className="text-lg font-serif font-bold text-maroon-950">{fullName}</h3>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {loading ? (
              <div className="py-8 text-center text-xs text-purple-900 font-semibold space-y-2">
                <div className="w-8 h-8 border-4 border-purple-700 border-t-pink-500 rounded-full animate-spin mx-auto" />
                <p>Verifying credentials &amp; contact access...</p>
              </div>
            ) : status?.isUnlocked ? (
              <div className="p-5 rounded-2xl bg-green-50 border-2 border-green-300 space-y-2.5">
                <div className="flex items-center gap-2 text-green-900 font-bold text-sm">
                  <Phone className="w-4 h-4 text-green-700" />
                  <span>Verified Contact Number</span>
                </div>
                <a
                  href={`tel:${status.phoneNumber}`}
                  className="block text-2xl font-mono font-black text-green-950 tracking-wider underline decoration-green-400"
                >
                  {status.phoneNumber}
                </a>
                <p className="text-[11px] text-green-800">
                  Contact number verified securely for {matrimonyId}.
                </p>
              </div>
            ) : status && !status.isUnlocked ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-amber-950">
                    <Lock className="w-4 h-4 text-amber-700" />
                    <span>Membership Registration Required</span>
                  </div>
                  <p className="text-amber-900 leading-relaxed">
                    {status?.reason ||
                      'Contact number is hidden. Please complete your Membership Registration payment to view verified phone numbers.'}
                  </p>
                </div>

                <Link
                  href="/membership"
                  onClick={handleClose}
                  className="w-full py-3.5 bg-gradient-to-r from-purple-700 via-pink-600 to-orange-500 hover:brightness-110 text-white font-black rounded-xl text-xs shadow-md flex items-center justify-center gap-2 transition"
                >
                  <Crown className="w-4 h-4" />
                  <span>Pay Registration Amount →</span>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleVerifyAndReveal} className="space-y-4">
                <div className="p-3 rounded-xl bg-purple-50 border border-pink-200 text-[11px] text-purple-950 flex items-start gap-2 leading-relaxed">
                  <ShieldCheck className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
                  <span>
                    To protect member privacy, enter your registered <strong>+91 mobile number</strong> and <strong>password</strong> to view this contact number.
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-gray-700">
                    Registered Phone Number (+91)
                  </label>
                  <div className="flex items-center rounded-xl border border-gray-300 overflow-hidden focus-within:ring-2 focus-within:ring-purple-600">
                    <span className="px-3 py-2.5 bg-purple-50 text-purple-900 font-mono text-xs font-bold border-r border-gray-200">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="Enter 10-digit registered mobile"
                      className="flex-1 px-3 py-2.5 text-sm outline-none bg-white text-gray-900"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-gray-700">
                    Account Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus-within:ring-purple-600 focus:ring-purple-600 bg-white text-gray-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-[#6B21A8] via-[#DB2777] to-[#F97316] hover:brightness-110 text-white font-black rounded-xl text-xs shadow-md transition flex items-center justify-center gap-2"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Verify &amp; Display Contact Number</span>
                </button>

                {!user && (
                  <p className="text-[11px] text-center text-gray-500">
                    Not registered yet?{' '}
                    <Link
                      href="/login"
                      onClick={handleClose}
                      className="font-bold text-purple-800 hover:underline"
                    >
                      Create Account &amp; Register →
                    </Link>
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
