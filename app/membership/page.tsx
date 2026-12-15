'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import { useSiteConfig } from '@/components/SiteConfigContext';
import {
  Crown,
  CheckCircle2,
  Lock,
  Sparkles,
  Tag,
  Clock,
} from 'lucide-react';

interface LivePlan {
  id: 'basic' | 'premium' | 'extended';
  name: string;
  price: number;
  originalPrice: number;
  finalPrice: number;
  discountPercent: number;
  savings: number;
  durationMonths: number;
  contactUnlockPrice: number;
  contactUnlockDays: number;
  isFreeContactUnlock: boolean;
  description: string;
  features: string[];
  activeOffer: {
    id: string;
    title: string;
    description: string | null;
    discountPercent: number;
    startDate: string;
    endDate: string;
  } | null;
}

const FALLBACK_PLANS: LivePlan[] = [
  {
    id: 'basic',
    name: 'Basic Membership',
    price: 4999,
    originalPrice: 4999,
    finalPrice: 4999,
    discountPercent: 0,
    savings: 0,
    durationMonths: 2,
    contactUnlockPrice: 100,
    contactUnlockDays: 30,
    isFreeContactUnlock: false,
    description: 'Designed for serious individuals and families commencing their matrimonial search.',
    features: [
      '2 Months Validity from activation',
      'Full Advanced Match Search Included',
      'Search by Matrimony ID Included',
      'Unlimited profile views & shortlists',
      'Send Expressions of Interest',
    ],
    activeOffer: null,
  },
  {
    id: 'premium',
    name: 'Premium Membership',
    price: 7999,
    originalPrice: 7999,
    finalPrice: 7999,
    discountPercent: 0,
    savings: 0,
    durationMonths: 6,
    contactUnlockPrice: 50,
    contactUnlockDays: 30,
    isFreeContactUnlock: false,
    description: 'Extended 6 months validity with a 50% discount on individual contact unlocks.',
    features: [
      '6 Months Validity from activation',
      'Full Advanced Match Search Included',
      'Search by Matrimony ID Included',
      'Unlimited profile views & shortlists',
      'Send Expressions of Interest',
      'Priority Customer Support & Profile Boost',
    ],
    activeOffer: null,
  },
  {
    id: 'extended',
    name: 'Extended Membership',
    price: 9999,
    originalPrice: 9999,
    finalPrice: 9999,
    discountPercent: 0,
    savings: 0,
    durationMonths: 12,
    contactUnlockPrice: 0,
    contactUnlockDays: 365,
    isFreeContactUnlock: true,
    description: 'Complete 1-year coverage with 100% FREE contact unlocks for all eligible profiles.',
    features: [
      '12 Months Validity (1 Full Year)',
      'Full Advanced Match Search Included',
      'Search by Matrimony ID Included',
      'Dedicated Relationship Manager Assistance',
      'Top Profile Placement & Verified Badge',
    ],
    activeOffer: null,
  },
];

export default function MembershipPlansPage() {
  const router = useRouter();
  const { user, openLoginModal, refreshUser } = useAuth();
  const { config } = useSiteConfig();
  const [plans, setPlans] = useState<LivePlan[]>(FALLBACK_PLANS);
  const [activeOffers, setActiveOffers] = useState<any[]>([]);
  const [freeRegistration, setFreeRegistration] = useState<any | null>(null);
  const [activatingFree, setActivatingFree] = useState(false);
  const [freeSuccessMsg, setFreeSuccessMsg] = useState<string | null>(null);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/membership/plans')
      .then((r) => r.json())
      .then((data) => {
        if (data.success && Array.isArray(data.plans) && data.plans.length > 0) {
          setPlans(data.plans);
          setActiveOffers(data.activeOffers || []);
          setFreeRegistration(data.freeRegistration || null);
        }
      })
      .catch(() => {});
  }, []);

  const handleActivateFree = async () => {
    if (!user) {
      openLoginModal('/register/profile');
      return;
    }
    setActivatingFree(true);
    setErrorMsg(null);
    setFreeSuccessMsg(null);
    try {
      const res = await fetch('/api/membership/activate-free', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        if (data.requiresProfile) {
          router.push('/register/profile');
          return;
        }
        setErrorMsg(data.message || 'Unable to activate free registration plan.');
      } else {
        await refreshUser();
        setFreeSuccessMsg(data.message);
      }
    } catch {
      setErrorMsg('Network error activating free plan.');
    } finally {
      setActivatingFree(false);
    }
  };

  const handleSelectPlan = async (planId: string) => {
    if (!user) {
      openLoginModal('/membership');
      return;
    }

    setLoadingPlan(planId);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentType: 'MEMBERSHIP',
          planId,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.message || 'Error initiating payment order.');
        setLoadingPlan(null);
        return;
      }

      router.push(
        `/payment/checkout?orderId=${encodeURIComponent(data.orderId)}&type=MEMBERSHIP&planId=${encodeURIComponent(planId)}&amount=${data.amount}&keyId=${encodeURIComponent(data.keyId || '')}&sandbox=${data.isSandboxMode ? '1' : '0'}`
      );
    } catch {
      setErrorMsg('Failed to connect to payment server. Please try again.');
      setLoadingPlan(null);
    }
  };

  const basic = plans.find((p) => p.id === 'basic') || FALLBACK_PLANS[0];
  const premium = plans.find((p) => p.id === 'premium') || FALLBACK_PLANS[1];
  const extended = plans.find((p) => p.id === 'extended') || FALLBACK_PLANS[2];

  const topOffer = activeOffers[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Title Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gold-100 border border-gold-300 text-gold-900 text-xs font-bold font-mono">
          <Crown className="w-3.5 h-3.5 text-gold-700" />
          <span>TRANSPARENT MEMBERSHIPS</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-serif font-black text-maroon-950">
          {config.membershipTitle || 'Official Membership Plans & Pricing'}
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
          {config.membershipSubtitle ||
            'Select an authorized membership plan to unlock advanced search filters, send direct expressions of interest, and access verified contact numbers under strict privacy rules.'}
        </p>
      </div>

      {/* Free Profile Registration Time-Bounded Banner */}
      {freeRegistration?.isActiveNow && (
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-purple-800 via-pink-600 to-orange-500 text-white rounded-3xl p-6 border-2 border-pink-200 shadow-xl flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="space-y-1.5 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/20 text-[11px] font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-orange-100" />
              <span>Free Registration Active Now</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold">
              {freeRegistration.title} — ₹0 Membership Fee!
            </h2>
            <p className="text-xs text-white/90 max-w-xl">
              Register or activate your <strong>{freeRegistration.planName}</strong> free of cost ({freeRegistration.durationMonths} months validity). Contact unlock recharge remains mandatory at{' '}
              <strong>₹{freeRegistration.contactUnlockPrice}</strong> (valid up to {freeRegistration.contactUnlockDays || 30} days, not per profile).
              {freeRegistration.endDate && (
                <> Valid until <strong>{new Date(freeRegistration.endDate).toLocaleDateString('en-IN')}</strong>.</>
              )}
            </p>
          </div>
          <button
            type="button"
            disabled={activatingFree}
            onClick={handleActivateFree}
            className="px-6 py-3.5 bg-white text-purple-900 hover:bg-pink-50 font-black rounded-2xl text-xs shadow-md transition shrink-0"
          >
            {activatingFree
              ? 'Activating...'
              : user
              ? `Activate Free (₹0) • ₹${freeRegistration.contactUnlockPrice} Unlock`
              : 'Register Free Now (₹0)'}
          </button>
        </div>
      )}

      {freeSuccessMsg && (
        <div className="max-w-2xl mx-auto p-4 bg-green-50 border border-green-300 text-green-900 rounded-xl text-xs font-bold text-center">
          {freeSuccessMsg}
        </div>
      )}

      {/* Active Promotional Offer Banner */}
      {topOffer && (
        <div className="max-w-3xl mx-auto bg-gradient-to-r from-maroon-900 via-maroon-800 to-maroon-950 text-white rounded-2xl p-5 border-2 border-gold-400 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gold-500 text-maroon-950 flex items-center justify-center font-black shrink-0">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-serif font-bold text-gold-300">
                  {topOffer.title}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-gold-400 text-maroon-950 text-[10px] font-black uppercase">
                  {topOffer.discountPercent}% OFF
                </span>
              </div>
              {topOffer.description && (
                <p className="text-xs text-cream-100 mt-0.5">{topOffer.description}</p>
              )}
            </div>
          </div>
          <div className="text-[11px] font-mono text-gold-200 flex items-center gap-1.5 shrink-0 bg-black/25 px-3 py-1.5 rounded-xl border border-gold-400/30">
            <Clock className="w-3.5 h-3.5" />
            <span>Valid till {new Date(topOffer.endDate).toLocaleDateString('en-IN')}</span>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="max-w-md mx-auto p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold text-center">
          {errorMsg}
        </div>
      )}

      {/* 3 Main Plans Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch pt-4">
        {/* 1. Basic Plan */}
        <div id="basic" className="bg-white rounded-3xl p-8 border-2 border-gold-300 shadow-lg flex flex-col justify-between relative">
          {basic.discountPercent > 0 && (
            <div className="absolute -top-3 right-5 bg-green-700 text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow">
              {basic.discountPercent}% OFF • Save ₹{basic.savings.toLocaleString('en-IN')}
            </div>
          )}
          <div className="space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-maroon-800 font-mono">
              Essential
            </div>
            <h2 className="text-2xl font-bold font-serif text-maroon-950">{basic.name}</h2>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-4xl font-black text-maroon-950">
                ₹{basic.finalPrice.toLocaleString('en-IN')}
              </span>
              {basic.discountPercent > 0 && (
                <span className="text-base font-bold text-gray-400 line-through">
                  ₹{basic.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
              <span className="text-xs text-gray-500 font-semibold">/ {basic.durationMonths} months</span>
            </div>
            {basic.activeOffer && (
              <div className="text-[11px] font-bold text-green-800 bg-green-50 border border-green-200 px-2.5 py-1 rounded-lg inline-block">
                Offer: {basic.activeOffer.title}
              </div>
            )}
            <p className="text-xs text-gray-600 leading-relaxed">{basic.description}</p>

            <div className="pt-2 border-t border-gray-100" />

            <ul className="space-y-3 text-xs text-gray-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                <span><strong>{basic.durationMonths} Months Validity</strong> from activation</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                <span>Full Advanced Match Search Included</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                <span>Search by Matrimony ID Included</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                <span>Unlimited profile views &amp; shortlists</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                <span>Send Expressions of Interest</span>
              </li>
              <li className="p-3 rounded-xl bg-cream-100 border border-gold-200 text-maroon-950 font-semibold space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <Lock className="w-3.5 h-3.5 text-maroon-800" />
                  <span>Contact Unlock Pass: ₹{basic.contactUnlockPrice} ({basic.contactUnlockDays || 30} Days)</span>
                </div>
                <div className="text-[11px] text-gray-600 font-normal">
                  Not per profile — valid for up to {basic.contactUnlockDays || 30} days across eligible contacts.
                </div>
              </li>
            </ul>
          </div>

          <div className="pt-8">
            <button
              onClick={() => handleSelectPlan('basic')}
              disabled={loadingPlan === 'basic'}
              className="w-full py-3.5 bg-maroon-800 hover:bg-maroon-700 text-white font-bold rounded-xl text-xs shadow-md transition disabled:opacity-50"
            >
              {loadingPlan === 'basic'
                ? 'Processing...'
                : `Subscribe to Basic (₹${basic.finalPrice.toLocaleString('en-IN')})`}
            </button>
          </div>
        </div>

        {/* 2. Premium Plan - Featured */}
        <div
          id="premium"
          className="bg-gradient-to-b from-maroon-900 to-maroon-950 text-white rounded-3xl p-8 border-2 border-gold-400 shadow-2xl flex flex-col justify-between relative md:-translate-y-3"
        >
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-gold-500 to-gold-600 text-maroon-950 text-[11px] font-black uppercase tracking-wider px-4 py-1 rounded-full shadow whitespace-nowrap">
            {premium.discountPercent > 0
              ? `Most Popular • ${premium.discountPercent}% OFF`
              : 'Most Popular Choice'}
          </div>

          <div className="space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-gold-300 font-mono">
              Extended Value
            </div>
            <h2 className="text-2xl font-bold font-serif text-cream-50">{premium.name}</h2>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-4xl font-black text-gold-300">
                ₹{premium.finalPrice.toLocaleString('en-IN')}
              </span>
              {premium.discountPercent > 0 && (
                <span className="text-base font-bold text-cream-200/60 line-through">
                  ₹{premium.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
              <span className="text-xs text-cream-200 font-semibold">/ {premium.durationMonths} months</span>
            </div>
            {premium.activeOffer && (
              <div className="text-[11px] font-bold text-maroon-950 bg-gold-300 px-2.5 py-1 rounded-lg inline-block">
                Offer: {premium.activeOffer.title} (Save ₹{premium.savings.toLocaleString('en-IN')})
              </div>
            )}
            <p className="text-xs text-cream-200 leading-relaxed">{premium.description}</p>

            <div className="pt-2 border-t border-white/10" />

            <ul className="space-y-3 text-xs text-cream-100">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0" />
                <span><strong>{premium.durationMonths} Months Validity</strong> from activation</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0" />
                <span>Full Advanced Match Search Included</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0" />
                <span>Search by Matrimony ID Included</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0" />
                <span>Unlimited profile views &amp; shortlists</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0" />
                <span>Send Expressions of Interest</span>
              </li>
              <li className="p-3 rounded-xl bg-gold-500/20 border border-gold-400/40 text-gold-100 font-semibold space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-gold-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>50% Discount: Contact Unlock: ₹{premium.contactUnlockPrice} ({premium.contactUnlockDays || 30} Days)</span>
                </div>
                <div className="text-[11px] text-cream-200/80 font-normal">
                  Not per profile — valid for up to {premium.contactUnlockDays || 30} days across eligible contacts.
                </div>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0" />
                <span>Priority Customer Support &amp; Profile Boost</span>
              </li>
            </ul>
          </div>

          <div className="pt-8">
            <button
              onClick={() => handleSelectPlan('premium')}
              disabled={loadingPlan === 'premium'}
              className="w-full py-3.5 bg-gradient-to-r from-pink-500 via-rose-500 to-orange-500 text-white font-black rounded-xl text-xs shadow-gold-glow hover:brightness-110 transition disabled:opacity-50"
            >
              {loadingPlan === 'premium'
                ? 'Processing...'
                : `Subscribe to Premium (₹${premium.finalPrice.toLocaleString('en-IN')})`}
            </button>
          </div>
        </div>

        {/* 3. Extended Plan - Free Contact Access */}
        <div id="extended" className="bg-white rounded-3xl p-8 border-2 border-gold-400 shadow-lg flex flex-col justify-between relative">
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-green-800 text-white text-[11px] font-black uppercase tracking-wider px-4 py-1 rounded-full shadow whitespace-nowrap">
            {extended.discountPercent > 0
              ? `Free Unlocks • ${extended.discountPercent}% OFF`
              : 'Free Contact Unlocks'}
          </div>

          <div className="space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-green-800 font-mono">
              All Inclusive
            </div>
            <h2 className="text-2xl font-bold font-serif text-maroon-950">{extended.name}</h2>
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-4xl font-black text-maroon-950">
                ₹{extended.finalPrice.toLocaleString('en-IN')}
              </span>
              {extended.discountPercent > 0 && (
                <span className="text-base font-bold text-gray-400 line-through">
                  ₹{extended.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
              <span className="text-xs text-gray-500 font-semibold">/ {extended.durationMonths} months</span>
            </div>
            {extended.activeOffer && (
              <div className="text-[11px] font-bold text-green-800 bg-green-50 border border-green-200 px-2.5 py-1 rounded-lg inline-block">
                Offer: {extended.activeOffer.title} (Save ₹{extended.savings.toLocaleString('en-IN')})
              </div>
            )}
            <p className="text-xs text-gray-600 leading-relaxed">{extended.description}</p>

            <div className="pt-2 border-t border-gray-100" />

            <ul className="space-y-3 text-xs text-gray-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                <span><strong>{extended.durationMonths} Months Validity (1 Full Year)</strong></span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                <span>Full Advanced Match Search Included</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                <span>Search by Matrimony ID Included</span>
              </li>
              <li className="p-3 rounded-xl bg-green-50 border border-green-300 text-green-950 font-bold space-y-1">
                <div className="flex items-center gap-1.5 text-green-800">
                  <Crown className="w-4 h-4" />
                  <span>Contact Unlocks: 100% FREE (₹0)</span>
                </div>
                <div className="text-[11px] text-green-700 font-normal">
                  Zero contact unlock recharge fees during active {extended.durationMonths}-month membership.
                </div>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                <span>Dedicated Relationship Manager Assistance</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                <span>Top Profile Placement &amp; Verified Badge</span>
              </li>
            </ul>
          </div>

          <div className="pt-8">
            <button
              onClick={() => handleSelectPlan('extended')}
              disabled={loadingPlan === 'extended'}
              className="w-full py-3.5 bg-maroon-800 hover:bg-maroon-700 text-white font-bold rounded-xl text-xs shadow-md transition disabled:opacity-50"
            >
              {loadingPlan === 'extended'
                ? 'Processing...'
                : `Subscribe to Extended (₹${extended.finalPrice.toLocaleString('en-IN')})`}
            </button>
          </div>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gold-200 shadow-md space-y-6">
        <div className="text-center">
          <h3 className="text-xl sm:text-2xl font-serif font-bold text-maroon-950">
            Membership Comparison Matrix
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Exact pricing, validity periods, active discounts, and contact charges before checkout.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 border-gold-300 text-maroon-950">
                <th className="py-3 px-4 font-bold uppercase text-[11px]">Feature</th>
                <th className="py-3 px-4 font-bold text-center">Basic</th>
                <th className="py-3 px-4 font-bold text-center text-maroon-800">Premium</th>
                <th className="py-3 px-4 font-bold text-center text-green-800">Extended</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              <tr>
                <td className="py-3.5 px-4 font-semibold">Membership Fee</td>
                <td className="py-3.5 px-4 text-center font-bold">
                  ₹{basic.finalPrice.toLocaleString('en-IN')}
                  {basic.discountPercent > 0 && (
                    <span className="ml-1 text-[10px] text-green-700 font-bold">({basic.discountPercent}% OFF)</span>
                  )}
                </td>
                <td className="py-3.5 px-4 text-center font-bold text-maroon-800">
                  ₹{premium.finalPrice.toLocaleString('en-IN')}
                  {premium.discountPercent > 0 && (
                    <span className="ml-1 text-[10px] text-green-700 font-bold">({premium.discountPercent}% OFF)</span>
                  )}
                </td>
                <td className="py-3.5 px-4 text-center font-bold text-green-800">
                  ₹{extended.finalPrice.toLocaleString('en-IN')}
                  {extended.discountPercent > 0 && (
                    <span className="ml-1 text-[10px] text-green-700 font-bold">({extended.discountPercent}% OFF)</span>
                  )}
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold">Validity Period</td>
                <td className="py-3.5 px-4 text-center">{basic.durationMonths} Months</td>
                <td className="py-3.5 px-4 text-center">{premium.durationMonths} Months</td>
                <td className="py-3.5 px-4 text-center font-bold">{extended.durationMonths} Months (1 Year)</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold">Match Search Access</td>
                <td className="py-3.5 px-4 text-center text-green-700">✓ Included</td>
                <td className="py-3.5 px-4 text-center text-green-700">✓ Included</td>
                <td className="py-3.5 px-4 text-center text-green-700">✓ Included</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold">Matrimony ID Search</td>
                <td className="py-3.5 px-4 text-center text-green-700">✓ Included</td>
                <td className="py-3.5 px-4 text-center text-green-700">✓ Included</td>
                <td className="py-3.5 px-4 text-center text-green-700">✓ Included</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold">Contact Unlock Fee (Not Per Profile)</td>
                <td className="py-3.5 px-4 text-center font-semibold">₹{basic.contactUnlockPrice} (Pass)</td>
                <td className="py-3.5 px-4 text-center font-semibold text-maroon-800">₹{premium.contactUnlockPrice} (Pass)</td>
                <td className="py-3.5 px-4 text-center font-bold text-green-800">FREE (₹0)</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold">Contact Unlock Validity Period</td>
                <td className="py-3.5 px-4 text-center font-semibold">{basic.contactUnlockDays || 30} Days (up to 1 month)</td>
                <td className="py-3.5 px-4 text-center font-semibold">{premium.contactUnlockDays || 30} Days (up to 1 month)</td>
                <td className="py-3.5 px-4 text-center font-semibold">Free During Active {extended.durationMonths}-Month Membership</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
