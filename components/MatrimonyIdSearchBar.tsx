'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, ShieldAlert, Sparkles, User, MapPin, Briefcase, GraduationCap, ArrowRight, Crown, Lock } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from './AuthContext';
import { RoyalCrestMark } from './BrandLogo';
import ContactActionButton from './ContactActionButton';

interface MatrimonyIdSearchBarProps {
  initialValue?: string;
  className?: string;
  showInlineResults?: boolean;
}

export default function MatrimonyIdSearchBar({
  initialValue = '',
  className = '',
  showInlineResults = true,
}: MatrimonyIdSearchBarProps) {
  const router = useRouter();
  const { openLoginModal } = useAuth();
  const [matrimonyId, setMatrimonyId] = useState(initialValue);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gateType, setGateType] = useState<'AUTH' | 'PROFILE' | 'MEMBERSHIP' | null>(null);
  const [result, setResult] = useState<any | null>(null);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanId = matrimonyId.trim().toUpperCase().replace(/\s+/g, '');

    if (!cleanId) {
      setError('Please enter a Matrimony ID (e.g. MB100001).');
      setGateType(null);
      setResult(null);
      return;
    }

    if (!showInlineResults) {
      router.push(`/search/id?id=${encodeURIComponent(cleanId)}`);
      return;
    }

    setError(null);
    setGateType(null);
    setResult(null);
    setLoading(true);

    try {
      const res = await fetch(`/api/search/by-id?id=${encodeURIComponent(cleanId)}`);
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || 'No matching profile found. Please check the Matrimony ID and try again.');
        if (data.requiresAuth) setGateType('AUTH');
        else if (data.requiresProfile) setGateType('PROFILE');
        else if (data.requiresMembership) setGateType('MEMBERSHIP');
        setResult(null);
      } else {
        setResult(data);
      }
    } catch (err) {
      setError('No matching profile found. Please check the Matrimony ID and try again.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMatrimonyId('');
    setError(null);
    setGateType(null);
    setResult(null);
  };

  return (
    <div className={`w-full ${className}`}>
      {/* Search Bar Container */}
      <div className="bg-white rounded-3xl shadow-royal-card border-2 border-[#FBCFE8] p-5 md:p-7 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-3">
            <RoyalCrestMark size="sm" variant="light" />
            <h3 className="text-xl md:text-2xl font-bold font-serif text-[#2E1065]">
              Search by Matrimony ID
            </h3>
          </div>
          <span className="text-[11px] font-display font-bold tracking-wider uppercase text-[#9D174D] bg-[#FFE4F0] border border-[#FBCFE8] px-3 py-1 rounded-full inline-block w-fit">
            Instant Profile Lookup
          </span>
        </div>

        <p className="text-xs md:text-sm text-gray-600 mb-4">
          Know your match&apos;s unique ID? Enter their permanent Matrimony ID to view verified profile details.
        </p>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-2">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Enter Matrimony ID, e.g. MB100025"
              value={matrimonyId}
              onChange={(e) => setMatrimonyId(e.target.value)}
              className="w-full pl-11 pr-10 py-3.5 bg-cream-50 border border-gold-300 rounded-xl text-maroon-950 font-semibold placeholder:text-gray-400 placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-maroon-700 focus:bg-white uppercase tracking-wider text-sm transition"
            />
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-maroon-700 pointer-events-none" />
            {matrimonyId && (
              <button
                type="button"
                onClick={handleClear}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 sm:flex-none px-6 py-3.5 bg-gradient-to-r from-[#6B21A8] via-[#DB2777] to-[#F97316] text-white rounded-xl font-bold text-sm hover:brightness-110 transition shadow-md flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Search className="w-4 h-4 text-[#FFE4F0]" />
              )}
              <span>Search</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              className="px-4 py-3.5 bg-cream-200 text-gray-700 hover:bg-cream-300 rounded-xl font-medium text-sm transition border border-gray-300"
            >
              Clear
            </button>
          </div>
        </form>

        {/* Error / Membership Gate Feedback */}
        {error && (
          <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold">{error}</p>
                {!gateType && (
                  <p className="text-xs text-amber-700 mt-0.5">
                    Ensure you have entered the ID in the format MB followed by numbers (e.g. MB100001).
                  </p>
                )}
              </div>
            </div>

            {gateType === 'AUTH' && (
              <button
                type="button"
                onClick={() => openLoginModal(`/search/id?id=${encodeURIComponent(matrimonyId.trim())}`)}
                className="px-4 py-2 bg-maroon-800 hover:bg-maroon-700 text-white rounded-xl text-xs font-bold shadow-sm whitespace-nowrap flex items-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5 text-gold-300" />
                <span>Sign In with Mobile OTP</span>
              </button>
            )}

            {gateType === 'PROFILE' && (
              <Link
                href="/register/profile"
                className="px-4 py-2 bg-maroon-800 hover:bg-maroon-700 text-white rounded-xl text-xs font-bold shadow-sm whitespace-nowrap"
              >
                Complete Profile
              </Link>
            )}

            {gateType === 'MEMBERSHIP' && (
              <Link
                href="/membership"
                className="px-4 py-2 bg-gradient-to-r from-[#EC4899] to-[#F97316] text-white rounded-xl text-xs font-black shadow-sm whitespace-nowrap flex items-center gap-1.5"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Explore Membership Plans</span>
              </Link>
            )}
          </div>
        )}

        {/* Results Preview (When inline results is true) */}
        {result && result.profile && (
          <div className="mt-5 pt-5 border-t border-gold-200 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="bg-cream-50 rounded-xl p-4 md:p-5 border border-gold-200 flex flex-col md:flex-row gap-5 items-start">
              {/* Photo or Protected Placeholder */}
              <div className="w-24 h-24 md:w-28 md:h-28 rounded-xl overflow-hidden bg-cream-200 border-2 border-gold-400 shrink-0 relative shadow-sm">
                {result.profile.photos?.[0]?.photoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={result.profile.photos[0].photoUrl}
                    alt={result.profile.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-maroon-800">
                    <User className="w-10 h-10 stroke-1" />
                    <span className="text-[10px] font-medium mt-1">Photo Protected</span>
                  </div>
                )}
                {result.profile.isVerified && (
                  <span className="absolute bottom-1 right-1 bg-green-700 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow">
                    ✓ Verified
                  </span>
                )}
              </div>

              {/* Profile Details */}
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-lg font-bold font-serif text-maroon-950">
                      {result.profile.fullName}
                    </h4>
                    <span className="inline-block text-xs font-mono font-bold text-maroon-800 bg-gold-100 px-2 py-0.5 rounded border border-gold-300 mt-0.5">
                      {result.profile.matrimonyId}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500 bg-white px-2.5 py-1 rounded-full border border-gray-200">
                    {result.profile.gender} • {result.profile.age} yrs • {result.profile.height}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1 gap-x-4 text-xs text-gray-700">
                  <div className="flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-gold-600 shrink-0" />
                    <span>{result.profile.profession} ({result.profile.highestQualification})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-gold-600 shrink-0" />
                    <span>{result.profile.city}, {result.profile.state}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-gold-600 shrink-0" />
                    <span>{result.profile.religion} • {result.profile.maritalStatus}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-gold-600 shrink-0" />
                    <span>Mother Tongue: {result.profile.motherTongue}</span>
                  </div>
                </div>

                {/* STRICT CONTACT NUMBER PRIVACY NOTICE */}
                <div className="mt-3 p-2.5 rounded-lg bg-maroon-50 border border-maroon-200 text-xs flex items-center justify-between">
                  <div className="text-maroon-900 font-medium">
                    {result.contactStatus?.isUnlocked ? (
                      <span className="text-green-800 font-bold">
                        📞 Phone: {result.contactStatus.phoneNumber}
                      </span>
                    ) : (
                      <span className="italic text-maroon-800 font-medium">
                        🔒 Contact Number Hidden — Unlock Contact Details to Connect.
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex flex-wrap items-center gap-2">
                  <Link
                    href={`/profile/${result.profile.matrimonyId}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-maroon-800 hover:bg-maroon-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                  >
                    <span>View Full Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <ContactActionButton
                    profileId={result.profile.id}
                    matrimonyId={result.profile.matrimonyId}
                    fullName={result.profile.fullName}
                    label="Contact / Recharge Unlock"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-[#EC4899] to-[#F97316] hover:brightness-110 text-white rounded-lg text-xs font-bold shadow-sm transition"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
