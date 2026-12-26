'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import { useSiteConfig } from '@/components/SiteConfigContext';
import { buildMatrimonyIdWhatsAppUrl, buildMemberWhatsAppMessageUrl } from '@/lib/whatsapp';
import MatrimonyIdSearchBar from '@/components/MatrimonyIdSearchBar';
import ProfilePhotoSlider from '@/components/ProfilePhotoSlider';
import MemberPasswordCard from '@/components/MemberPasswordCard';
import {
  Heart,
  Crown,
  Search,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Phone,
  Lock,
  User,
  Settings,
  Bell,
  ArrowRight,
  Eye,
  CreditCard,
  FileText,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';

export default function MemberDashboard() {
  const router = useRouter();
  const { user, loading: authLoading, openLoginModal, logout } = useAuth();
  const { config } = useSiteConfig();

  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState<any | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);
  const [unlockedContacts, setUnlockedContacts] = useState<any[]>([]);
  const [shortlistsCount, setShortlistsCount] = useState(0);
  const [interestsCount, setInterestsCount] = useState(0);

  useEffect(() => {
    if (!authLoading && !user) {
      openLoginModal('/dashboard');
      return;
    }

    if (user) {
      fetchDashboardData();
    }
  }, [user, authLoading]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [profileRes, historyRes, shortlistsRes, interestsRes] = await Promise.all([
        fetch('/api/profile/me'),
        fetch('/api/payment/history'),
        fetch('/api/interactions/shortlists'),
        fetch('/api/interactions/interests'),
      ]);

      const [pData, hData, sData, iData] = await Promise.all([
        profileRes.json(),
        historyRes.json(),
        shortlistsRes.json(),
        interestsRes.json(),
      ]);

      if (pData.success) setProfileData(pData);
      if (hData.success) {
        setPaymentHistory(hData.payments || []);
        setUnlockedContacts(hData.contactEntitlements || []);
      }
      if (sData.success) setShortlistsCount(sData.count || 0);
      if (iData.success) setInterestsCount((iData.received?.length || 0) + (iData.sent?.length || 0));
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-maroon-800 border-t-gold-500 rounded-full animate-spin mx-auto" />
        <p className="text-base font-serif font-bold text-maroon-950">
          Loading Member Dashboard...
        </p>
      </div>
    );
  }

  const profile = profileData?.profile || user?.profile;
  const activeMembership = profileData?.activeMembership || user?.activeMembership;
  const latestMembership = profileData?.latestMembership || user?.latestMembership || activeMembership;
  const registrationDate = profileData?.registrationDate || profile?.createdAt || user?.createdAt;
  const primaryPhoto = profile?.photos?.[0]?.photoUrl || null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Header Profile Banner Card */}
      <div className="bg-gradient-to-r from-maroon-900 via-maroon-800 to-maroon-950 text-white rounded-3xl p-6 sm:p-8 border-2 border-gold-400 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 relative z-10">
          {/* Photo */}
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden bg-cream-100 border-2 border-gold-400 shadow-md shrink-0">
            <ProfilePhotoSlider
              photos={profile?.photos || []}
              alt={profile?.fullName || 'My Profile'}
              aspectClass="w-full h-full aspect-square"
              showCounter={false}
              emptyLabel="Add Photo"
            />
            {profile?.isVerified && (
              <span className="absolute top-1.5 right-1.5 z-10 bg-green-700 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow">
                ✓ Verified
              </span>
            )}
          </div>

          {/* Details */}
          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-gold-500 text-maroon-950 shadow tracking-wider">
                {profile?.matrimonyId || 'ID Pending'}
              </span>
              <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-white/15 text-cream-100 border border-white/25">
                Login Phone: {user?.phoneNumber}
              </span>
              <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-white/15 text-gold-200 border border-gold-400/35">
                Profile Phone: {profileData?.phoneNumber || user?.phoneNumber}
              </span>
              {registrationDate && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-cream-100 border border-white/20">
                  Registration Date:{' '}
                  {new Date(registrationDate).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              )}
              {latestMembership?.endDate && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-gold-200 border border-gold-400/30">
                  Expiry Date:{' '}
                  {new Date(latestMembership.endDate).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-serif font-black text-cream-50">
              {profile?.fullName || 'Welcome, Member'}
            </h1>

            <p className="text-xs text-cream-200">
              {profile ? (
                <>
                  {profile.gender} • {profile.age} Years • {profile.profession} • {profile.city}, {profile.state}
                </>
              ) : (
                'Please complete your registration to activate match search.'
              )}
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-3">
              <Link
                href="/dashboard/profile/edit"
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold border border-white/20 transition"
              >
                Edit My Profile
              </Link>
              <Link
                href="/dashboard/preferences"
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold border border-white/20 transition"
              >
                Partner Preferences
              </Link>
              <Link
                href={`/profile/${profile?.matrimonyId}`}
                className="px-4 py-2 bg-gold-500 hover:bg-gold-600 text-white rounded-xl text-xs font-bold transition shadow-sm"
              >
                View Public Profile
              </Link>
              {profile?.matrimonyId && (
                <>
                  <a
                    href={buildMemberWhatsAppMessageUrl(
                      user?.phoneNumber,
                      config.whatsappNumber || '+91 89777 18577',
                      {
                        matrimonyId: profile.matrimonyId,
                        fullName: profile.fullName,
                        phoneNumber: user?.phoneNumber,
                        gender: profile.gender,
                        age: profile.age,
                        height: profile.height,
                        maritalStatus: profile.maritalStatus,
                        religion: profile.religion,
                        motherTongue: profile.motherTongue,
                        highestQualification: profile.highestQualification,
                        profession: profile.profession,
                        city: profile.city,
                        state: profile.state,
                      }
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-[#25D366] hover:bg-[#1EBE5B] text-white rounded-xl text-xs font-bold transition shadow-sm"
                  >
                    💬 Send ID &amp; Brief to My WhatsApp
                  </a>
                  <a
                    href={buildMatrimonyIdWhatsAppUrl(config.whatsappNumber || '+91 89777 18577', {
                      matrimonyId: profile.matrimonyId,
                      fullName: profile.fullName,
                      phoneNumber: user?.phoneNumber,
                      gender: profile.gender,
                      age: profile.age,
                      height: profile.height,
                      maritalStatus: profile.maritalStatus,
                      religion: profile.religion,
                      motherTongue: profile.motherTongue,
                      highestQualification: profile.highestQualification,
                      profession: profile.profession,
                      city: profile.city,
                      state: profile.state,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold transition shadow-sm"
                  >
                    WhatsApp Desk (+91 89777 18577)
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Membership Status Badge */}
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-gold-400/40 text-center min-w-[200px] shrink-0">
            <div className="text-[11px] uppercase tracking-wider text-gold-300 font-bold font-mono">
              Membership Status
            </div>
            {activeMembership ? (
              <div className="space-y-1 mt-1">
                <div className="text-lg font-serif font-black text-gold-300">
                  {activeMembership.plan.name}
                </div>
                <div className="text-xs text-green-300 font-semibold flex items-center justify-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {activeMembership.daysRemaining} Days Left ({activeMembership.plan.durationMonths || 3} Mo from Reg. Date)
                  </span>
                </div>
                {registrationDate && (
                  <div className="text-[11px] text-cream-200">
                    Registration Date:{' '}
                    {new Date(registrationDate).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </div>
                )}
                <div className="text-[11px] font-bold text-gold-200">
                  Expiry Date:{' '}
                  {new Date(activeMembership.endDate).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </div>
                <Link
                  href="/membership"
                  className="inline-block mt-2 text-[11px] font-bold text-gold-300 hover:underline"
                >
                  Renew / Upgrade Plan →
                </Link>
              </div>
            ) : (
              <div className="space-y-2 mt-2">
                <span className="text-xs text-amber-200 font-semibold block">
                  {latestMembership ? 'Membership Expired' : 'No Active Membership'}
                </span>
                {registrationDate && (
                  <div className="text-[11px] text-cream-200">
                    Registration Date:{' '}
                    {new Date(registrationDate).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </div>
                )}
                {latestMembership?.endDate && (
                  <div className="text-[11px] text-red-200 font-semibold">
                    Expired On:{' '}
                    {new Date(latestMembership.endDate).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </div>
                )}
                <Link
                  href="/membership"
                  className="block px-3 py-1.5 bg-gold-500 text-maroon-950 font-black rounded-xl text-xs shadow hover:bg-gold-400 transition"
                >
                  {latestMembership ? 'Renew Membership' : 'Activate Membership'}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Mandatory Search by Matrimony ID Bar in Member Dashboard */}
      <MatrimonyIdSearchBar showInlineResults={true} />

      {/* 3. Quick Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          href="/dashboard/shortlists"
          className="bg-white p-5 rounded-2xl border border-gold-200 shadow-sm hover:shadow-md transition text-center space-y-1"
        >
          <div className="text-2xl font-black text-maroon-950 font-serif">
            {shortlistsCount}
          </div>
          <div className="text-xs text-gray-500 font-medium">Shortlisted Profiles</div>
        </Link>

        <Link
          href="/dashboard/interests"
          className="bg-white p-5 rounded-2xl border border-gold-200 shadow-sm hover:shadow-md transition text-center space-y-1"
        >
          <div className="text-2xl font-black text-maroon-950 font-serif">
            {interestsCount}
          </div>
          <div className="text-xs text-gray-500 font-medium">Expressions of Interest</div>
        </Link>

        <Link
          href="/dashboard/contacts"
          className="bg-white p-5 rounded-2xl border border-gold-200 shadow-sm hover:shadow-md transition text-center space-y-1"
        >
          <div className="text-2xl font-black text-green-700 font-serif">
            {unlockedContacts.length}
          </div>
          <div className="text-xs text-gray-500 font-medium">Unlocked Contact Details</div>
        </Link>

        <Link
          href="/dashboard/payments"
          className="bg-white p-5 rounded-2xl border border-gold-200 shadow-sm hover:shadow-md transition text-center space-y-1"
        >
          <div className="text-2xl font-black text-gold-700 font-serif">
            {paymentHistory.length}
          </div>
          <div className="text-xs text-gray-500 font-medium">Payments Recorded</div>
        </Link>
      </div>

      {/* 4. Unlocked Contacts Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gold-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <Phone className="w-5 h-5 text-maroon-800" />
            <h2 className="text-lg font-bold font-serif text-maroon-950">
              My Unlocked Contacts ({unlockedContacts.length})
            </h2>
          </div>
          <Link
            href="/dashboard/contacts"
            className="text-xs font-bold text-maroon-800 hover:underline"
          >
            View All Contacts →
          </Link>
        </div>

        {unlockedContacts.length === 0 ? (
          <div className="p-8 text-center bg-cream-50 rounded-2xl border border-gold-100 space-y-2">
            <Lock className="w-8 h-8 text-gray-400 mx-auto" />
            <p className="text-xs font-semibold text-gray-700">
              You haven&apos;t unlocked any member contact details yet.
            </p>
            <p className="text-[11px] text-gray-500">
              Explore matches or lookup by Matrimony ID to unlock verified phone numbers.
            </p>
            <Link
              href="/search"
              className="inline-block mt-2 px-4 py-2 bg-maroon-800 text-white rounded-xl text-xs font-bold"
            >
              Search Matches
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {unlockedContacts.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-gold-200 bg-cream-50 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-maroon-800 bg-gold-100 px-2 py-0.5 rounded border border-gold-300">
                    {item.targetProfile.matrimonyId}
                  </span>
                  <span className="text-[10px] font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
                    Authorized Contact
                  </span>
                </div>
                <h4 className="font-bold text-sm text-maroon-950">
                  {item.targetProfile.fullName}
                </h4>
                <div className="p-2 rounded-lg bg-green-100 border border-green-300 text-green-950 font-bold font-mono text-sm flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-green-700" />
                  <span>{item.targetProfile.phoneNumber}</span>
                </div>
                <div className="text-[10px] text-gray-500 flex items-center justify-end pt-1">
                  <Link
                    href={`/profile/${item.targetProfile.matrimonyId}`}
                    className="text-maroon-800 font-bold hover:underline"
                  >
                    View Profile
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4b. Change Account Password Only (Phone Number Locked Side-by-Side) */}
      <MemberPasswordCard phoneNumber={profileData?.phoneNumber || user?.phoneNumber || ''} />

      {/* 5. Navigation Hub Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link
          href="/dashboard/profile/edit"
          className="p-5 rounded-2xl bg-white border border-gold-200 shadow-sm hover:shadow-md transition flex items-center gap-4 group"
        >
          <div className="w-12 h-12 rounded-xl bg-maroon-50 text-maroon-800 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-maroon-950 font-serif">View / Edit Profile</h4>
            <p className="text-xs text-gray-500 mt-0.5">Update personal, career, and family details</p>
          </div>
        </Link>

        <Link
          href="/dashboard/preferences"
          className="p-5 rounded-2xl bg-white border border-gold-200 shadow-sm hover:shadow-md transition flex items-center gap-4 group"
        >
          <div className="w-12 h-12 rounded-xl bg-gold-50 text-gold-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-maroon-950 font-serif">Partner Preferences</h4>
            <p className="text-xs text-gray-500 mt-0.5">Manage age, qualification, and community criteria</p>
          </div>
        </Link>

        <Link
          href="/search"
          className="p-5 rounded-2xl bg-white border border-gold-200 shadow-sm hover:shadow-md transition flex items-center gap-4 group"
        >
          <div className="w-12 h-12 rounded-xl bg-maroon-50 text-maroon-800 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
            <Search className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-maroon-950 font-serif">Search Matches</h4>
            <p className="text-xs text-gray-500 mt-0.5">Explore prospective brides and grooms</p>
          </div>
        </Link>

        <Link
          href="/dashboard/shortlists"
          className="p-5 rounded-2xl bg-white border border-gold-200 shadow-sm hover:shadow-md transition flex items-center gap-4 group"
        >
          <div className="w-12 h-12 rounded-xl bg-gold-50 text-gold-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-maroon-950 font-serif">My Shortlists</h4>
            <p className="text-xs text-gray-500 mt-0.5">Review profiles you have bookmarked</p>
          </div>
        </Link>

        <Link
          href="/dashboard/privacy"
          className="p-5 rounded-2xl bg-white border border-gold-200 shadow-sm hover:shadow-md transition flex items-center gap-4 group"
        >
          <div className="w-12 h-12 rounded-xl bg-maroon-50 text-maroon-800 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-maroon-950 font-serif">Privacy Settings</h4>
            <p className="text-xs text-gray-500 mt-0.5">Manage phone sharing consent and account</p>
          </div>
        </Link>

        <Link
          href="/dashboard/payments"
          className="p-5 rounded-2xl bg-white border border-gold-200 shadow-sm hover:shadow-md transition flex items-center gap-4 group"
        >
          <div className="w-12 h-12 rounded-xl bg-gold-50 text-gold-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-maroon-950 font-serif">Payment & Receipt History</h4>
            <p className="text-xs text-gray-500 mt-0.5">View membership and unlock payment receipts</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
