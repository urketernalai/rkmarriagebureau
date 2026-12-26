'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Sparkles, ArrowRight, Crown, Lock, Search, MessageSquare, CheckCircle2 } from 'lucide-react';
import { useSiteConfig } from '@/components/SiteConfigContext';
import { useAuth } from '@/components/AuthContext';
import {
  buildBriefProfileWhatsAppMessage,
  buildMatrimonyIdWhatsAppUrl,
  buildMemberWhatsAppMessageUrl,
} from '@/lib/whatsapp';

function SuccessContent() {
  const searchParams = useSearchParams();
  const { config } = useSiteConfig();
  const { user } = useAuth();
  const [liveData, setLiveData] = useState<{ profile?: any; phoneNumber?: string } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/profile/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.success) {
          setLiveData({ profile: data.profile, phoneNumber: data.phoneNumber });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const profileData = liveData?.profile || user?.profile || {};
  const loginPhone = liveData?.phoneNumber || user?.phoneNumber || '';
  const matrimonyId = searchParams.get('matrimonyId') || profileData?.matrimonyId || 'MB100025';
  const isFreePromo = searchParams.get('freePromo') === '1';
  const promoPlan = searchParams.get('promoPlan') || 'Basic Registration';
  const fullName = searchParams.get('name') || profileData?.fullName || '';
  const city = searchParams.get('city') || profileData?.city || '';
  const waNumber = config.whatsappNumber || '+91 89777 18577';

  const whatsappDetails = {
    matrimonyId,
    fullName,
    phoneNumber: loginPhone,
    gender: profileData?.gender,
    age: profileData?.age,
    height: profileData?.height,
    maritalStatus: profileData?.maritalStatus,
    religion: profileData?.religion,
    motherTongue: profileData?.motherTongue,
    highestQualification: profileData?.highestQualification,
    profession: profileData?.profession,
    city,
    state: profileData?.state,
  };

  const memberWhatsappUrl = buildMemberWhatsAppMessageUrl(loginPhone, waNumber, whatsappDetails);
  const whatsappUrl = buildMatrimonyIdWhatsAppUrl(waNumber, whatsappDetails);
  const previewMessage = buildBriefProfileWhatsAppMessage(waNumber, whatsappDetails);

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
      {/* Decorative Success Icon */}
      <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-purple-700 via-pink-600 to-orange-500 text-white flex items-center justify-center mx-auto shadow-gold-glow animate-bounce">
        <Sparkles className="w-10 h-10" />
      </div>

      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-gold-700 font-mono">
          PROFILE REGISTERED SUCCESSFULLY
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-black text-maroon-950">
          Welcome to RK Marriage Bureau!
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto">
          Your matrimonial profile has been created and verified. Your unique permanent identifier is ready:
        </p>
      </div>

      {/* Prominent Matrimony ID Display Box */}
      <div className="royal-mesh-bg text-white rounded-3xl p-8 border-2 border-pink-300 shadow-xl max-w-md mx-auto space-y-2">
        <span className="text-xs text-pink-200 font-medium uppercase tracking-wider">
          Your Permanent Matrimony ID
        </span>
        <div className="text-3xl sm:text-4xl font-mono font-black text-white tracking-widest">
          {matrimonyId}
        </div>
        <p className="text-[11px] text-pink-100 pt-1">
          Share this ID with prospective families to let them find your verified profile instantly while your phone number stays protected.
        </p>
      </div>

      {/* Send Generated ID + Brief Profile Details on WhatsApp to Member Login Number / Bureau Official Number (+91 89777 18577) */}
      <div className="max-w-lg mx-auto p-5 rounded-3xl bg-green-50 border-2 border-[#25D366] text-left space-y-3 shadow-md">
        <div className="flex items-center gap-2 text-green-900 font-serif font-bold text-sm">
          <MessageSquare className="w-5 h-5 text-[#128C7E] shrink-0" />
          <span>WhatsApp Registration ID &amp; Brief Profile ({waNumber})</span>
        </div>
        <p className="text-xs text-green-900/90 leading-relaxed">
          Your newly generated Registration ID (<strong>{matrimonyId}</strong>) and brief profile summary are ready for WhatsApp from our official bureau number <strong>{waNumber}</strong>
          {loginPhone ? (
            <> to your login mobile <strong>{loginPhone}</strong></>
          ) : null}.
        </p>
        <pre className="p-3 rounded-xl bg-white/90 border border-green-200 text-[11px] text-gray-800 whitespace-pre-wrap font-sans leading-relaxed max-h-48 overflow-y-auto">
          {previewMessage}
        </pre>
        <div className="space-y-1 text-[11px] text-green-800 font-medium">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#128C7E] shrink-0" />
            <span>Step 1: Click below to send this Registration ID &amp; brief profile message on WhatsApp</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#128C7E] shrink-0" />
            <span>Step 2: Save your ID ({matrimonyId}) in WhatsApp for instant login &amp; match updates</span>
          </div>
        </div>
        <div className="space-y-2 pt-1">
          {loginPhone && (
            <a
              href={memberWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-4 bg-[#25D366] hover:bg-[#1EBE5B] text-white font-black rounded-xl text-xs shadow-md flex items-center justify-center gap-2 transition"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Send ID ({matrimonyId}) &amp; Brief Details to My WhatsApp ({loginPhone}) →</span>
            </a>
          )}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`w-full py-3 px-4 font-black rounded-xl text-xs flex items-center justify-center gap-2 transition ${
              loginPhone
                ? 'bg-white hover:bg-green-100 text-green-900 border border-[#25D366]'
                : 'bg-[#25D366] hover:bg-[#1EBE5B] text-white shadow-md'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Message Official Desk ({waNumber}) with ID ({matrimonyId}) →</span>
          </a>
        </div>
      </div>

      {/* Free Profile Registration Activation Notice */}
      {isFreePromo && (
        <div className="max-w-md mx-auto p-5 rounded-2xl bg-gradient-to-r from-purple-50 via-pink-50 to-orange-50 border-2 border-pink-300 text-left space-y-2 shadow-sm">
          <div className="flex items-center gap-2 text-purple-900 font-serif font-bold text-sm">
            <Crown className="w-4 h-4 text-orange-500 shrink-0" />
            <span>Free Profile Registration Activated (₹0)</span>
          </div>
          <p className="text-xs text-gray-700 leading-relaxed">
            Your <strong>{promoPlan}</strong> search access has been activated free of cost! You can now browse profiles, search matches, and view consented contacts right away.
          </p>
        </div>
      )}

      {/* Next Step Options */}
      <div className="pt-2 max-w-md mx-auto space-y-3">
        {isFreePromo ? (
          <Link
            href="/search"
            className="w-full py-4 bg-gradient-to-r from-purple-700 via-pink-600 to-orange-500 text-white font-black rounded-xl shadow-gold-glow hover:brightness-110 flex items-center justify-center gap-2 text-sm transition"
          >
            <Search className="w-5 h-5" />
            <span>Start Searching Matches Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        ) : (
          <Link
            href="/membership"
            className="w-full py-4 bg-gradient-to-r from-purple-700 via-pink-600 to-orange-500 text-white font-black rounded-xl shadow-gold-glow hover:brightness-110 flex items-center justify-center gap-2 text-sm transition"
          >
            <Crown className="w-5 h-5" />
            <span>Select a Membership Plan to Connect</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}

        <Link
          href="/dashboard"
          className="block w-full py-3 bg-white border border-gold-300 text-maroon-900 font-bold rounded-xl text-xs hover:bg-cream-50 transition"
        >
          Go to Member Dashboard
        </Link>
      </div>
    </div>
  );
}

export default function RegistrationSuccessPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-maroon-800">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
