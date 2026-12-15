'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
import {
  Heart,
  ShieldCheck,
  Lock,
  Phone,
  CheckCircle2,
  MapPin,
  Briefcase,
  GraduationCap,
  Sparkles,
  Users,
  Clock,
  AlertCircle,
  Flag,
  Share2,
  Calendar,
  EyeOff,
  User,
  ArrowLeft,
  Crown,
} from 'lucide-react';

export default function ProfileDetailsPage() {
  const params = useParams();
  const rawId = (params?.id as string) || '';
  const router = useRouter();
  const { user, openLoginModal } = useAuth();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any | null>(null);
  const [contactStatus, setContactStatus] = useState<any | null>(null);
  const [social, setSocial] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [gateType, setGateType] = useState<'AUTH' | 'PROFILE' | 'MEMBERSHIP' | null>(null);

  // Interaction feedback states
  const [isShortlisted, setIsShortlisted] = useState(false);
  const [interestStatus, setInterestStatus] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [unlockLoading, setUnlockLoading] = useState(false);

  // Report Modal
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Inappropriate content');
  const [reportDetails, setReportDetails] = useState('');

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    setGateType(null);
    try {
      const res = await fetch(`/api/search/by-id?id=${encodeURIComponent(rawId)}`);
      const data = await res.json();

      if (!res.ok || !data.success || !data.profile) {
        setError(data.message || 'No matching profile found. Please check the Matrimony ID and try again.');
        if (data.requiresAuth) setGateType('AUTH');
        else if (data.requiresProfile) setGateType('PROFILE');
        else if (data.requiresMembership) setGateType('MEMBERSHIP');
      } else {
        setProfile(data.profile);
        setContactStatus(data.contactStatus);
        setSocial(data.social);
        setIsShortlisted(data.social?.isShortlisted || false);
        setInterestStatus(data.social?.interestStatus || null);
      }
    } catch (err) {
      setError('No matching profile found. Please check the Matrimony ID and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (rawId) {
      fetchProfile();
    }
  }, [rawId, user]);

  const handleShortlistToggle = async () => {
    if (!user) {
      openLoginModal();
      return;
    }
    try {
      const res = await fetch('/api/interactions/shortlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetProfileId: profile.id,
          action: isShortlisted ? 'remove' : 'add',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setIsShortlisted(!isShortlisted);
        setActionMessage(data.message);
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendInterest = async () => {
    if (!user) {
      openLoginModal();
      return;
    }
    try {
      const res = await fetch('/api/interactions/interest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetProfileId: profile.id,
          action: 'send',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setInterestStatus('PENDING');
        setActionMessage('Expression of Interest sent successfully!');
        setTimeout(() => setActionMessage(null), 3000);
      } else {
        setActionMessage(data.message || 'Could not send interest.');
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUnlockContact = async () => {
    if (!user) {
      openLoginModal();
      return;
    }

    if (!user.activeMembership) {
      router.push('/membership');
      return;
    }

    setUnlockLoading(true);
    try {
      // 1. Only paid Extended membership (never FREE_PROMO_REG) gives 100% FREE instant unlock
      const isExtendedFree =
        contactStatus?.requiresPayment === false &&
        user.activeMembership.planId === 'extended' &&
        user.activeMembership.paymentId !== 'FREE_PROMO_REG';

      if (isExtendedFree) {
        const res = await fetch('/api/contact/unlock', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetProfileId: profile.id }),
        });
        const data = await res.json();
        if (data.success) {
          setActionMessage(data.message);
          fetchProfile(); // reload unlocked status
        } else {
          setActionMessage(data.message || 'Failed to unlock contact.');
        }
      } else {
        // 2. Paid Basic / Premium / Free Registration: recharge contact unlock via payment gateway
        const orderRes = await fetch('/api/payment/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            paymentType: 'CONTACT_UNLOCK',
            targetProfileId: profile.id,
          }),
        });
        const orderData = await orderRes.json();

        if (!orderRes.ok || !orderData.success) {
          setActionMessage(orderData.message || 'Error initiating contact unlock payment.');
          return;
        }

        // Redirect directly to payment option checkout
        router.push(
          `/payment/checkout?orderId=${encodeURIComponent(orderData.orderId)}&type=CONTACT_UNLOCK&targetProfileId=${encodeURIComponent(profile.id)}&amount=${orderData.amount}&keyId=${encodeURIComponent(orderData.keyId || '')}&sandbox=${orderData.isSandboxMode ? '1' : '0'}`
        );
      }
    } catch (err) {
      console.error(err);
      setActionMessage('Failed to initiate contact unlock.');
    } finally {
      setUnlockLoading(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openLoginModal();
      return;
    }
    try {
      const res = await fetch('/api/interactions/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetProfileId: profile.id,
          reason: reportReason,
          details: reportDetails,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setReportModalOpen(false);
        setActionMessage('Report submitted. Our moderation team will investigate.');
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-maroon-800 border-t-gold-500 rounded-full animate-spin mx-auto" />
        <p className="text-base font-serif font-bold text-maroon-950">
          Loading verified matrimonial profile...
        </p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-red-50 border border-red-200 text-red-700 flex items-center justify-center mx-auto">
          {gateType ? <Lock className="w-8 h-8 text-maroon-800" /> : <AlertCircle className="w-8 h-8" />}
        </div>
        <h2 className="text-xl font-bold font-serif text-maroon-950">
          {error || 'Profile Unavailable'}
        </h2>
        <p className="text-xs text-gray-600 leading-relaxed">
          {gateType
            ? 'Full profile views and Matrimony ID lookups follow our privacy and active membership rules.'
            : 'The requested Matrimony ID could not be retrieved. Please check the spelling or return to the search page.'}
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          {gateType === 'AUTH' && (
            <button
              onClick={() => openLoginModal(`/profile/${rawId}`)}
              className="px-5 py-2.5 bg-maroon-800 text-white rounded-xl text-xs font-bold shadow hover:bg-maroon-700 transition"
            >
              Sign In with Mobile OTP
            </button>
          )}
          {gateType === 'PROFILE' && (
            <Link
              href="/register/profile"
              className="px-5 py-2.5 bg-maroon-800 text-white rounded-xl text-xs font-bold shadow hover:bg-maroon-700 transition"
            >
              Complete Registration Form
            </Link>
          )}
          {gateType === 'MEMBERSHIP' && (
            <Link
              href="/membership"
              className="px-5 py-2.5 bg-gradient-to-r from-purple-700 via-pink-600 to-orange-500 text-white rounded-xl text-xs font-black shadow hover:brightness-110 transition flex items-center gap-1.5"
            >
              <Crown className="w-4 h-4" />
              <span>Pay for Membership Registration →</span>
            </Link>
          )}
          <Link
            href="/search/id"
            className="px-5 py-2.5 bg-cream-200 text-gray-800 rounded-xl text-xs font-semibold hover:bg-cream-300 transition"
          >
            Search by Matrimony ID
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button and quick actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-maroon-800 hover:text-maroon-600 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Matches</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setReportModalOpen(true)}
            className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-red-700 transition"
            title="Report this profile"
          >
            <Flag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Report Profile</span>
          </button>
        </div>
      </div>

      {/* Floating feedback toast */}
      {actionMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-maroon-900 text-gold-200 px-4 py-3 rounded-xl shadow-xl border border-gold-400 text-xs font-semibold animate-in fade-in">
          ✓ {actionMessage}
        </div>
      )}

      {/* Main Profile Header Card */}
      <div className="bg-white rounded-3xl border-2 border-gold-300 shadow-xl overflow-hidden">
        {/* Top Maroon Ribbon */}
        <div className="bg-gradient-to-r from-maroon-900 via-maroon-800 to-maroon-950 p-6 sm:p-8 text-white relative">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-gold-500/20 text-gold-300 border border-gold-400/40 tracking-wider">
                  {profile.matrimonyId}
                </span>
                {profile.isVerified && (
                  <span className="bg-green-700 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Verified Profile</span>
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-black text-cream-50 mt-2">
                {profile.fullName}
              </h1>
              <p className="text-xs sm:text-sm text-cream-200 mt-1">
                {profile.gender} • {profile.age} Years • {profile.height} • {profile.maritalStatus}
              </p>
            </div>

            {/* Quick Connect Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={handleShortlistToggle}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm ${
                  isShortlisted
                    ? 'bg-gold-500 text-maroon-950'
                    : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                }`}
              >
                <Heart className={`w-4 h-4 ${isShortlisted ? 'fill-maroon-950' : ''}`} />
                <span>{isShortlisted ? 'Shortlisted' : 'Add to Shortlist'}</span>
              </button>

              <button
                onClick={handleSendInterest}
                disabled={interestStatus === 'PENDING' || interestStatus === 'ACCEPTED'}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-gold-500 via-gold-600 to-gold-700 text-maroon-950 text-xs font-black hover:from-gold-400 hover:to-gold-600 transition shadow-gold-glow disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {interestStatus === 'ACCEPTED'
                    ? 'Interest Accepted'
                    : interestStatus === 'PENDING'
                    ? 'Interest Sent'
                    : 'Express Interest'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Profile Content Body */}
        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Photos Gallery */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-cream-100 border-2 border-gold-300 shadow-md">
              {profile.photos?.[0]?.photoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={profile.photos[0].photoUrl}
                  alt={profile.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-maroon-800">
                  <User className="w-20 h-20 stroke-1" />
                  <span className="text-xs font-semibold mt-2">Protected Photograph</span>
                </div>
              )}
            </div>

            {/* Additional Photo Thumbnails */}
            {profile.photos && profile.photos.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {profile.photos.map((p: any, idx: number) => (
                  <div
                    key={p.id || idx}
                    className="w-16 h-16 rounded-xl overflow-hidden border border-gold-300 shrink-0 cursor-pointer shadow-sm"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.photoUrl} alt="Thumbnail" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}

            {/* MANDATORY CONTACT PRIVACY CARD */}
            <div id="contact" className="p-5 rounded-2xl bg-cream-100 border-2 border-gold-400 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-maroon-900 font-mono">
                  Contact Authorization
                </span>
                <Lock className="w-4 h-4 text-maroon-800" />
              </div>

              {contactStatus?.isUnlocked ? (
                <div className="p-4 rounded-xl bg-green-50 border border-green-300 space-y-2">
                  <div className="flex items-center gap-2 text-green-900 font-bold text-sm">
                    <Phone className="w-4 h-4 text-green-700" />
                    <span>Authorized Contact Number</span>
                  </div>
                  <div className="text-xl font-bold font-mono text-green-950 tracking-wider">
                    {contactStatus.phoneNumber}
                  </div>
                  {contactStatus.entitlement && (
                    <div className="text-[11px] text-green-800 pt-1 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        Valid for {contactStatus.entitlement.daysRemaining} more days (
                        {contactStatus.entitlement.accessType === 'EXTENDED_FREE_BENEFIT'
                          ? '12-Month Extended Free Benefit'
                          : 'Active Days Contact Pass'}
                        )
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-white border border-gold-200 text-xs text-maroon-950 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-maroon-900">
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Contact Number Hidden by Default</span>
                    </div>
                    <p className="text-gray-600 text-[11px] leading-relaxed">
                      To protect member privacy, phone numbers are shared only under authenticated, authorized membership rules.
                    </p>
                  </div>

                  {contactStatus?.canUnlock ? (
                    <div className="space-y-2">
                      {contactStatus.requiresPayment && (
                        <div className="p-2.5 rounded-xl bg-purple-50 border border-pink-200 text-center text-xs font-bold text-purple-900">
                          Contact Unlock Pass: ₹{contactStatus.unlockFee} ({contactStatus.unlockValidityDays || 30} Days • Not Per Profile)
                        </div>
                      )}
                      <button
                        onClick={handleUnlockContact}
                        disabled={unlockLoading}
                        className="w-full py-3 bg-gradient-to-r from-purple-700 via-pink-600 to-orange-500 hover:brightness-110 text-white font-black rounded-xl text-xs shadow-gold-glow flex items-center justify-center gap-2 transition disabled:opacity-50"
                      >
                        {unlockLoading ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Phone className="w-4 h-4" />
                        )}
                        <span>
                          {contactStatus.requiresPayment
                            ? `Recharge to Unlock Contact — ₹${contactStatus.unlockFee}`
                            : 'Unlock Contact Details (FREE with Extended)'}
                        </span>
                      </button>
                      <p className="text-[10px] text-gray-500 text-center">
                        {contactStatus.requiresPayment
                          ? `Click Recharge above to go to payment options (UPI / Card / Netbanking). Valid for ${contactStatus.unlockValidityDays || 30} days across eligible contacts.`
                          : `Included 100% free with your 12-Month Extended Membership.`}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-xs text-amber-800 font-semibold text-center">
                        {contactStatus?.reason || 'Membership Registration payment required to unlock contact details.'}
                      </p>
                      <Link
                        href="/membership"
                        className="block w-full py-2.5 bg-gradient-to-r from-purple-700 to-pink-600 hover:brightness-110 text-white font-bold rounded-xl text-center text-xs shadow transition"
                      >
                        Pay Membership Registration →
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Detailed Categorized Profile Sections */}
          <div className="lg:col-span-7 space-y-8">
            {/* Biography */}
            {profile.bio && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-maroon-900 font-serif border-b border-gold-200 pb-1">
                  About {profile.fullName}
                </h3>
                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed italic bg-cream-50 p-4 rounded-xl border border-gold-100">
                  &ldquo;{profile.bio}&rdquo;
                </p>
              </div>
            )}

            {/* 1. Basic & Personal Details */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-maroon-900 font-serif border-b border-gold-200 pb-1">
                Personal Details
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-4 text-xs">
                <div>
                  <span className="text-gray-500 block text-[11px]">Age / DOB</span>
                  <span className="font-semibold text-gray-900">{profile.age} Years</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">Height</span>
                  <span className="font-semibold text-gray-900">{profile.height}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">Marital Status</span>
                  <span className="font-semibold text-gray-900">{profile.maritalStatus}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">Mother Tongue</span>
                  <span className="font-semibold text-gray-900">{profile.motherTongue}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">Religion</span>
                  <span className="font-semibold text-gray-900">{profile.religion}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">Caste / Sub-Caste</span>
                  <span className="font-semibold text-gray-900">
                    {profile.caste || 'Disclosed to serious matches'} {profile.subCaste ? `(${profile.subCaste})` : ''}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">Location</span>
                  <span className="font-semibold text-gray-900">{profile.city}, {profile.state}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">Dietary Preference</span>
                  <span className="font-semibold text-gray-900">{profile.dietaryPreference || 'Not specified'}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">Profile Created By</span>
                  <span className="font-semibold text-gray-900">{profile.profileCreatedBy || 'Self'}</span>
                </div>
              </div>
            </div>

            {/* 2. Education & Profession */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-maroon-900 font-serif border-b border-gold-200 pb-1">
                Education & Career
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-4 text-xs">
                <div className="col-span-2 sm:col-span-1">
                  <span className="text-gray-500 block text-[11px]">Highest Qualification</span>
                  <span className="font-semibold text-gray-900">{profile.highestQualification}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-gray-500 block text-[11px]">Degree / College</span>
                  <span className="font-semibold text-gray-900">{profile.degreeDetails || profile.college || 'Disclosed on request'}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">Profession</span>
                  <span className="font-semibold text-maroon-900">{profile.profession}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">Job Title</span>
                  <span className="font-semibold text-gray-900">{profile.jobTitle || 'Executive'}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">Annual Income</span>
                  <span className="font-semibold text-gray-900">{profile.annualIncomeRange}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">Work Location</span>
                  <span className="font-semibold text-gray-900">{profile.workLocation || profile.city}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">Employer</span>
                  <span className="font-semibold text-gray-900">{profile.employer || 'Private Sector'}</span>
                </div>
              </div>
            </div>

            {/* 3. Family Background */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-maroon-900 font-serif border-b border-gold-200 pb-1">
                Family Background
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-4 text-xs">
                <div>
                  <span className="text-gray-500 block text-[11px]">Family Type</span>
                  <span className="font-semibold text-gray-900">{profile.familyType} Family</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">Family Values</span>
                  <span className="font-semibold text-gray-900">{profile.familyValues}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">Brothers & Sisters</span>
                  <span className="font-semibold text-gray-900">
                    {profile.brothersCount || 0} Brother(s), {profile.sistersCount || 0} Sister(s)
                  </span>
                </div>
                {profile.familyBackground && (
                  <div className="col-span-2 sm:col-span-3">
                    <span className="text-gray-500 block text-[11px]">Family Overview</span>
                    <p className="font-medium text-gray-800 text-xs mt-0.5">
                      {profile.familyBackground}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* 4. Partner Preferences */}
            {profile.partnerPreferences && (
              <div className="space-y-3 bg-cream-50 p-5 rounded-2xl border border-gold-200">
                <h3 className="text-sm font-bold uppercase tracking-wider text-maroon-900 font-serif border-b border-gold-200 pb-1 flex items-center gap-2">
                  <Heart className="w-4 h-4 text-maroon-800" />
                  <span>Partner Expectations</span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-4 text-xs">
                  <div>
                    <span className="text-gray-500 block text-[11px]">Preferred Age</span>
                    <span className="font-semibold text-gray-900">
                      {profile.partnerPreferences.minAge} - {profile.partnerPreferences.maxAge} Years
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[11px]">Preferred Marital Status</span>
                    <span className="font-semibold text-gray-900">{profile.partnerPreferences.maritalStatus || 'Any'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[11px]">Preferred Education</span>
                    <span className="font-semibold text-gray-900">{profile.partnerPreferences.education || 'Graduate & Above'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[11px]">Preferred Profession</span>
                    <span className="font-semibold text-gray-900">{profile.partnerPreferences.profession || 'Any Respected Profession'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[11px]">Preferred Religion</span>
                    <span className="font-semibold text-gray-900">{profile.partnerPreferences.religion || 'Any'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[11px]">Preferred Location</span>
                    <span className="font-semibold text-gray-900">{profile.partnerPreferences.preferredState || 'India / Any'}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-gold-300 shadow-2xl">
            <h3 className="text-base font-bold font-serif text-maroon-950 flex items-center gap-2">
              <Flag className="w-4 h-4 text-red-600" />
              <span>Report Profile {profile.matrimonyId}</span>
            </h3>
            <p className="text-xs text-gray-600">
              Our safety and moderation team strictly investigates misrepresentation or inappropriate conduct.
            </p>

            <form onSubmit={handleReportSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Reason for Report</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium"
                >
                  <option value="Fake or misleading details">Fake or misleading details</option>
                  <option value="Inappropriate photograph">Inappropriate photograph</option>
                  <option value="Commercial solicitation / fraud">Commercial solicitation / fraud</option>
                  <option value="Harassment or abusive behavior">Harassment or abusive behavior</option>
                  <option value="Underage member suspicion">Underage member suspicion</option>
                  <option value="Other concern">Other concern</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Additional Details</label>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Provide any context that will help our moderation team..."
                  className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-700 hover:bg-red-800 text-white font-bold rounded-xl shadow"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
