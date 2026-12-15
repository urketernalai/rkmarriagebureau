'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Phone,
  Lock,
  Crown,
  X,
  Clock,
  CreditCard,
  ShieldCheck,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from './AuthContext';

interface ContactActionButtonProps {
  profileId: string;
  matrimonyId: string;
  fullName: string;
  className?: string;
  label?: string;
}

export default function ContactActionButton({
  profileId,
  matrimonyId,
  fullName,
  className = '',
  label = 'Contact',
}: ContactActionButtonProps) {
  const router = useRouter();
  const { user, openLoginModal } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recharging, setRecharging] = useState(false);
  const [status, setStatus] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleOpenContact = async () => {
    if (!user) {
      openLoginModal(`/profile/${matrimonyId}`);
      return;
    }

    setOpen(true);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/contact/check?profileId=${encodeURIComponent(profileId)}`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || 'Unable to verify contact access.');
      } else {
        setStatus(data);
        // If Extended free benefit applies and not unlocked yet, unlock immediately to display phone number
        if (!data.isUnlocked && data.canUnlock && !data.requiresPayment) {
          const unlockRes = await fetch('/api/contact/unlock', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ targetProfileId: profileId }),
          });
          const unlockData = await unlockRes.json();
          if (unlockData.success && unlockData.phoneNumber) {
            setStatus({
              ...data,
              isUnlocked: true,
              phoneNumber: unlockData.phoneNumber,
            });
          }
        }
      }
    } catch {
      setError('Network error checking contact access.');
    } finally {
      setLoading(false);
    }
  };

  const handleRechargeForContact = async () => {
    setRecharging(true);
    setError(null);
    try {
      const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentType: 'CONTACT_UNLOCK',
          targetProfileId: profileId,
        }),
      });
      const orderData = await res.json();
      if (!res.ok || !orderData.success) {
        setError(orderData.message || 'Unable to initiate contact recharge payment.');
        return;
      }

      if (orderData.isFreeUnlock) {
        await handleOpenContact();
        return;
      }

      router.push(
        `/payment/checkout?orderId=${encodeURIComponent(orderData.orderId)}&type=CONTACT_UNLOCK&targetProfileId=${encodeURIComponent(profileId)}&amount=${orderData.amount}&keyId=${encodeURIComponent(orderData.keyId || '')}&sandbox=${orderData.isSandboxMode ? '1' : '0'}`
      );
    } catch {
      setError('Network error initiating recharge payment.');
    } finally {
      setRecharging(false);
    }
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
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 border-2 border-pink-300 shadow-2xl space-y-4 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold text-purple-800 uppercase tracking-wider">
                  {matrimonyId} • Contact Authorization
                </span>
                <h3 className="text-lg font-serif font-bold text-maroon-950">{fullName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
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
                <p>Checking membership &amp; contact authorization...</p>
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
                {status.entitlement && (
                  <p className="text-[11px] text-green-800 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Valid for {status.entitlement.daysRemaining} more days</span>
                  </p>
                )}
              </div>
            ) : status?.canUnlock ? (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-purple-50 border border-pink-200 space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-purple-950">
                    <ShieldCheck className="w-4 h-4 text-green-700" />
                    <span>Membership Registration Active</span>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    Phone number is hidden until unlocked. Mandatory Contact Unlock Pass applies as per your membership tier (not per profile):
                  </p>
                  <div className="text-lg font-black text-purple-900 font-mono pt-1">
                    Contact Unlock Fee: ₹{status.unlockFee}{' '}
                    <span className="text-xs font-normal text-gray-600">
                      (Valid for {status.unlockValidityDays || 30} Days)
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={recharging}
                  onClick={handleRechargeForContact}
                  className="w-full py-3.5 bg-gradient-to-r from-purple-700 via-pink-600 to-orange-500 hover:brightness-110 text-white font-black rounded-xl text-xs shadow-gold-glow flex items-center justify-center gap-2 transition disabled:opacity-50"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>
                    {recharging
                      ? 'Opening Payment Options...'
                      : `Recharge to Unlock Contact — ₹${status.unlockFee}`}
                  </span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-amber-950">
                    <Lock className="w-4 h-4 text-amber-700" />
                    <span>Membership Registration Payment Required</span>
                  </div>
                  <p className="text-amber-900 leading-relaxed">
                    {status?.reason ||
                      'Contact number is hidden. Please complete your Membership Registration payment to unlock verified phone numbers.'}
                  </p>
                </div>

                <Link
                  href="/membership"
                  onClick={() => setOpen(false)}
                  className="w-full py-3.5 bg-gradient-to-r from-purple-700 via-pink-600 to-orange-500 hover:brightness-110 text-white font-black rounded-xl text-xs shadow-md flex items-center justify-center gap-2 transition"
                >
                  <Crown className="w-4 h-4" />
                  <span>Pay for Membership Registration →</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
