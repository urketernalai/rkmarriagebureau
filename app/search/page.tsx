'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
import MatrimonyIdSearchBar from '@/components/MatrimonyIdSearchBar';
import ContactActionButton from '@/components/ContactActionButton';
import {
  Search,
  Filter,
  X,
  RotateCcw,
  Heart,
  Sparkles,
  Lock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Briefcase,
  MapPin,
  GraduationCap,
  ArrowRight,
  User,
  Crown,
} from 'lucide-react';

function SearchPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, openLoginModal } = useAuth();

  // Filters state
  const [gender, setGender] = useState(searchParams.get('gender') || 'ALL');
  const [minAge, setMinAge] = useState(searchParams.get('minAge') || '18');
  const [maxAge, setMaxAge] = useState(searchParams.get('maxAge') || '50');
  const [maritalStatus, setMaritalStatus] = useState(searchParams.get('maritalStatus') || 'Any');
  const [religion, setReligion] = useState(searchParams.get('religion') || 'Any');
  const [caste, setCaste] = useState(searchParams.get('caste') || '');
  const [motherTongue, setMotherTongue] = useState(searchParams.get('motherTongue') || 'Any');
  const [state, setState] = useState(searchParams.get('state') || 'Any');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [education, setEducation] = useState(searchParams.get('education') || 'Any');
  const [profession, setProfession] = useState(searchParams.get('profession') || 'Any');
  const [incomeRange, setIncomeRange] = useState(searchParams.get('incomeRange') || 'Any');
  const [verifiedOnly, setVerifiedOnly] = useState(searchParams.get('verifiedOnly') === 'true');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'recent');
  const [page, setPage] = useState(Number(searchParams.get('page') || '1'));

  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [gateState, setGateState] = useState<{
    type: 'AUTH' | 'PROFILE' | 'APPROVAL' | 'MEMBERSHIP';
    message: string;
  } | null>(null);

  const canSearchMatches = Boolean(
    user &&
      (user.role === 'ADMIN' ||
        (user.profile?.isCompleted &&
          user.profile?.isApproved &&
          user.profile?.isPublished &&
          user.activeMembership))
  );

  // Shortlist feedback state
  const [shortlistedMap, setShortlistedMap] = useState<Record<string, boolean>>({});
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const fetchMatches = async () => {
    setLoading(true);
    setGateState(null);
    try {
      const query = new URLSearchParams();
      if (gender && gender !== 'ALL') query.set('gender', gender);
      if (minAge) query.set('minAge', minAge);
      if (maxAge) query.set('maxAge', maxAge);
      if (maritalStatus && maritalStatus !== 'Any') query.set('maritalStatus', maritalStatus);
      if (religion && religion !== 'Any') query.set('religion', religion);
      if (caste) query.set('caste', caste);
      if (motherTongue && motherTongue !== 'Any') query.set('motherTongue', motherTongue);
      if (state && state !== 'Any') query.set('state', state);
      if (city) query.set('city', city);
      if (education && education !== 'Any') query.set('education', education);
      if (profession && profession !== 'Any') query.set('profession', profession);
      if (incomeRange && incomeRange !== 'Any') query.set('incomeRange', incomeRange);
      if (verifiedOnly) query.set('verifiedOnly', 'true');
      if (sortBy) query.set('sortBy', sortBy);
      query.set('page', page.toString());
      query.set('limit', '12');

      const res = await fetch(`/api/search/matches?${query.toString()}`);
      const data = await res.json();

      if (!res.ok || !data.success) {
        setResults([]);
        setTotalCount(0);
        if (data.requiresAuth) {
          setGateState({ type: 'AUTH', message: data.message });
        } else if (data.requiresProfile) {
          setGateState({ type: 'PROFILE', message: data.message });
        } else if (data.requiresApproval) {
          setGateState({ type: 'APPROVAL', message: data.message });
        } else if (data.requiresMembership) {
          setGateState({ type: 'MEMBERSHIP', message: data.message });
        }
        return;
      }

      setResults(data.items);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPages);

      const map: Record<string, boolean> = {};
      data.items.forEach((item: any) => {
        if (item.isShortlisted) map[item.id] = true;
      });
      setShortlistedMap(map);
    } catch (err) {
      console.error('Failed to fetch search matches:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, [user, gender, minAge, maxAge, maritalStatus, religion, motherTongue, state, verifiedOnly, sortBy, page]);

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchMatches();
    setMobileFilterOpen(false);
  };

  const handleResetFilters = () => {
    setGender('ALL');
    setMinAge('18');
    setMaxAge('50');
    setMaritalStatus('Any');
    setReligion('Any');
    setCaste('');
    setMotherTongue('Any');
    setState('Any');
    setCity('');
    setEducation('Any');
    setProfession('Any');
    setIncomeRange('Any');
    setVerifiedOnly(false);
    setSortBy('recent');
    setPage(1);
  };

  const handleToggleShortlist = async (targetProfileId: string) => {
    if (!user) {
      openLoginModal();
      return;
    }
    const isCurrently = shortlistedMap[targetProfileId];
    try {
      const res = await fetch('/api/interactions/shortlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetProfileId,
          action: isCurrently ? 'remove' : 'add',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShortlistedMap((prev) => ({ ...prev, [targetProfileId]: !isCurrently }));
        setActionFeedback(data.message);
        setTimeout(() => setActionFeedback(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleExpressInterest = async (targetProfileId: string, name: string) => {
    if (!user) {
      openLoginModal();
      return;
    }
    try {
      const res = await fetch('/api/interactions/interest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetProfileId, action: 'send' }),
      });
      const data = await res.json();
      if (data.success) {
        setActionFeedback(`Expression of Interest sent to ${name}!`);
        setTimeout(() => setActionFeedback(null), 3000);
      } else {
        setActionFeedback(data.message || 'Could not send interest.');
        setTimeout(() => setActionFeedback(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Search Header Banner */}
      <div className="bg-gradient-to-r from-maroon-900 to-maroon-950 text-white rounded-2xl p-6 sm:p-8 shadow-md border-b-4 border-gold-500">
        <h1 className="text-2xl sm:text-3xl font-serif font-black text-cream-50">
          Advanced Matrimonial Match Search
        </h1>
        <p className="text-xs sm:text-sm text-cream-200 mt-1 max-w-2xl">
          Search eligible Indian brides and grooms using precise preferences. All profiles are verified adults (18+) with phone numbers protected by default.
        </p>
      </div>

      {/* Prominent Matrimony ID Search Bar on Search Page */}
      <MatrimonyIdSearchBar showInlineResults={true} />

      {/* Floating Action Feedback Notification */}
      {actionFeedback && (
        <div className="fixed bottom-6 right-6 z-50 bg-maroon-900 text-gold-200 px-4 py-3 rounded-xl shadow-xl border border-gold-400 text-xs font-semibold animate-in fade-in slide-in-from-bottom-4">
          ✓ {actionFeedback}
        </div>
      )}

      {/* Search Layout Grid: Left Sidebar Filters + Right Results */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Mobile Filter Toggle */}
        <div className="lg:hidden flex items-center justify-between bg-white p-4 rounded-xl border border-gold-200 shadow-sm">
          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="flex items-center gap-2 text-xs font-bold text-maroon-900"
          >
            <Filter className="w-4 h-4 text-gold-600" />
            <span>{mobileFilterOpen ? 'Close Filters' : 'Refine Search Filters'}</span>
          </button>
          <span className="text-xs text-gray-500 font-medium">
            {totalCount} Profiles Found
          </span>
        </div>

        {/* Filters Sidebar */}
        <div
          className={`lg:col-span-1 bg-white rounded-2xl p-6 border border-gold-200 shadow-sm space-y-5 ${
            mobileFilterOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h3 className="font-serif font-bold text-base text-maroon-950 flex items-center gap-2">
              <Filter className="w-4 h-4 text-gold-600" />
              <span>Search Filters</span>
            </h3>
            <button
              onClick={handleResetFilters}
              className="text-xs text-maroon-800 hover:underline flex items-center gap-1 font-semibold"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          <form onSubmit={handleApplyFilters} className="space-y-4 text-xs">
            {/* Gender */}
            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Looking For
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
              >
                <option value="ALL">All Genders</option>
                <option value="Female">Bride (Female)</option>
                <option value="Male">Groom (Male)</option>
              </select>
            </div>

            {/* Age Range */}
            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Age Range ({minAge} to {maxAge} yrs)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={18}
                  max={70}
                  value={minAge}
                  onChange={(e) => setMinAge(e.target.value)}
                  className="w-1/2 p-2 rounded-xl border border-gray-300 bg-cream-50 text-center font-bold text-gray-900"
                  placeholder="Min"
                />
                <span className="text-gray-400 font-bold">-</span>
                <input
                  type="number"
                  min={18}
                  max={70}
                  value={maxAge}
                  onChange={(e) => setMaxAge(e.target.value)}
                  className="w-1/2 p-2 rounded-xl border border-gray-300 bg-cream-50 text-center font-bold text-gray-900"
                  placeholder="Max"
                />
              </div>
            </div>

            {/* Marital Status */}
            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Marital Status
              </label>
              <select
                value={maritalStatus}
                onChange={(e) => setMaritalStatus(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
              >
                <option value="Any">Any Marital Status</option>
                <option value="Never Married">Never Married</option>
                <option value="Divorced">Divorced</option>
                <option value="Widowed">Widowed</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Religion */}
            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Religion
              </label>
              <select
                value={religion}
                onChange={(e) => setReligion(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
              >
                <option value="Any">Any Religion</option>
                <option value="Hindu">Hindu</option>
                <option value="Muslim">Muslim</option>
                <option value="Sikh">Sikh</option>
                <option value="Christian">Christian</option>
                <option value="Jain">Jain</option>
                <option value="Parsi">Parsi</option>
                <option value="Buddhist">Buddhist</option>
              </select>
            </div>

            {/* Caste / Community */}
            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Caste / Community (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Brahmin, Maratha, Agarwal"
                value={caste}
                onChange={(e) => setCaste(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
              />
            </div>

            {/* Mother Tongue */}
            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Mother Tongue
              </label>
              <select
                value={motherTongue}
                onChange={(e) => setMotherTongue(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
              >
                <option value="Any">Any Language</option>
                <option value="Hindi">Hindi</option>
                <option value="Marathi">Marathi</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
                <option value="Kannada">Kannada</option>
                <option value="Bengali">Bengali</option>
                <option value="Gujarati">Gujarati</option>
                <option value="Punjabi">Punjabi</option>
                <option value="Malayalam">Malayalam</option>
                <option value="Odia">Odia</option>
              </select>
            </div>

            {/* State */}
            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                State
              </label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
              >
                <option value="Any">All States</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Delhi">Delhi NCR</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="Telangana">Telangana</option>
                <option value="Gujarat">Gujarat</option>
                <option value="Punjab">Punjab</option>
                <option value="Rajasthan">Rajasthan</option>
                <option value="West Bengal">West Bengal</option>
                <option value="Uttar Pradesh">Uttar Pradesh</option>
              </select>
            </div>

            {/* City */}
            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                City / Location
              </label>
              <input
                type="text"
                placeholder="e.g. Mumbai, Pune, Bangalore"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
              />
            </div>

            {/* Education */}
            <div>
              <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                Education
              </label>
              <select
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 font-medium text-gray-900"
              >
                <option value="Any">Any Qualification</option>
                <option value="Master">Master&apos;s / Post Graduate</option>
                <option value="Bachelor">Bachelor&apos;s / Graduate</option>
                <option value="Doctor">Doctorate / MD / MS</option>
                <option value="Engineer">Engineering / B.Tech / M.Tech</option>
                <option value="MBA">MBA / Management</option>
                <option value="CA">Chartered Accountant (CA)</option>
              </select>
            </div>

            {/* Verified Only */}
            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-700">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                  className="rounded text-maroon-800 focus:ring-maroon-700 h-4 w-4"
                />
                <span>Verified Profiles Only</span>
              </label>
            </div>

            {/* Buttons */}
            <div className="pt-3 space-y-2">
              <button
                type="submit"
                disabled={!canSearchMatches}
                className="w-full py-3 bg-maroon-800 hover:bg-maroon-700 text-white font-bold rounded-xl shadow transition disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {canSearchMatches ? 'Apply Filters' : 'Active Membership Required'}
              </button>
              <button
                type="button"
                onClick={handleResetFilters}
                className="w-full py-2.5 bg-cream-200 text-gray-700 hover:bg-cream-300 font-semibold rounded-xl transition"
              >
                Clear All
              </button>
            </div>
          </form>
        </div>

        {/* Results Area */}
        <div className="lg:col-span-3 space-y-6">
          {/* Top Sort & Count Bar */}
          <div className="bg-white rounded-xl p-4 border border-gold-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="font-semibold text-gray-700">
              Showing <span className="text-maroon-950 font-bold">{results.length}</span> of{' '}
              <span className="text-maroon-950 font-bold">{totalCount}</span> eligible profiles
            </div>

            <div className="flex items-center gap-2">
              <label className="text-gray-500 font-medium">Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="py-1.5 px-3 rounded-lg border border-gray-300 bg-cream-50 font-semibold text-gray-900 focus:outline-none"
              >
                <option value="recent">Recently Active</option>
                <option value="ageAsc">Age: Youngest First</option>
                <option value="ageDesc">Age: Oldest First</option>
              </select>
            </div>
          </div>

          {/* Results Grid */}
          {loading ? (
            <div className="bg-white rounded-2xl p-16 text-center border border-gold-200 shadow-sm space-y-3">
              <div className="w-10 h-10 border-4 border-maroon-800 border-t-gold-500 rounded-full animate-spin mx-auto" />
              <p className="text-sm font-semibold text-maroon-950 font-serif">
                Searching matching profiles...
              </p>
            </div>
          ) : gateState ? (
            <div className="bg-white rounded-3xl p-10 sm:p-14 text-center border-2 border-gold-300 shadow-lg space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-maroon-50 border border-gold-300 flex items-center justify-center mx-auto text-maroon-800">
                <Lock className="w-8 h-8 text-maroon-800" />
              </div>
              <h3 className="text-xl font-bold font-serif text-maroon-950">
                {gateState.type === 'AUTH'
                  ? 'Sign In to Search Verified Matches'
                  : gateState.type === 'PROFILE'
                  ? 'Complete Your Matrimonial Profile First'
                  : gateState.type === 'APPROVAL'
                  ? 'Profile Awaiting Verification Approval'
                  : 'Activate Membership to Unlock Match Search'}
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
                {gateState.message}
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                {gateState.type === 'AUTH' && (
                  <button
                    onClick={() => openLoginModal('/search')}
                    className="px-6 py-3 bg-maroon-800 hover:bg-maroon-700 text-white rounded-xl text-xs font-bold shadow transition"
                  >
                    Sign In / Register with Mobile OTP
                  </button>
                )}
                {gateState.type === 'PROFILE' && (
                  <Link
                    href="/register/profile"
                    className="px-6 py-3 bg-maroon-800 hover:bg-maroon-700 text-white rounded-xl text-xs font-bold shadow transition"
                  >
                    Complete Registration Form
                  </Link>
                )}
                {gateState.type === 'MEMBERSHIP' && (
                  <Link
                    href="/membership"
                    className="px-6 py-3 bg-gradient-to-r from-gold-500 to-gold-600 text-maroon-950 rounded-xl text-xs font-black shadow-gold-glow transition inline-flex items-center gap-1.5"
                  >
                    <Crown className="w-4 h-4" />
                    <span>View Membership Plans (₹4,999 / ₹7,999 / ₹9,999)</span>
                  </Link>
                )}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-gold-200 shadow-sm space-y-4">
              <div className="w-16 h-16 rounded-full bg-cream-100 border border-gold-300 flex items-center justify-center mx-auto text-maroon-800">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold font-serif text-maroon-950">
                No matching profiles found
              </h3>
              <p className="text-xs text-gray-600 max-w-md mx-auto leading-relaxed">
                We couldn&apos;t find any active profiles matching your exact criteria. Try broadening your age range, location, or marital status filters.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-5 py-2.5 bg-maroon-800 text-white rounded-xl text-xs font-bold hover:bg-maroon-700 transition"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((profile) => (
                <div
                  key={profile.id}
                  className="bg-white rounded-2xl border border-gold-200 shadow-md hover:shadow-xl transition group flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    {/* Photo with Matrimony ID tag */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-cream-100">
                      {profile.photoUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={profile.photoUrl}
                          alt={profile.fullName}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-maroon-800">
                          <User className="w-12 h-12 stroke-1" />
                          <span className="text-[10px] font-medium mt-1">Photo Protected</span>
                        </div>
                      )}

                      <div className="absolute top-2.5 left-2.5 bg-maroon-900/90 text-gold-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded shadow border border-gold-400/40">
                        {profile.matrimonyId}
                      </div>

                      {profile.isVerified && (
                        <div className="absolute top-2.5 right-2.5 bg-green-800 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Verified</span>
                        </div>
                      )}

                      {/* Heart Shortlist toggle button on image */}
                      <button
                        onClick={() => handleToggleShortlist(profile.id)}
                        className={`absolute bottom-2.5 right-2.5 p-2 rounded-full shadow backdrop-blur-md transition ${
                          shortlistedMap[profile.id]
                            ? 'bg-maroon-800 text-gold-300'
                            : 'bg-white/80 hover:bg-white text-gray-700'
                        }`}
                        title={shortlistedMap[profile.id] ? 'Remove from Shortlist' : 'Add to Shortlist'}
                      >
                        <Heart
                          className={`w-4 h-4 ${shortlistedMap[profile.id] ? 'fill-gold-300' : ''}`}
                        />
                      </button>
                    </div>

                    {/* Profile Information */}
                    <div className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-1">
                        <h3 className="text-base font-bold font-serif text-maroon-950 truncate">
                          {profile.fullName}
                        </h3>
                        <span className="text-xs text-gray-500 shrink-0">
                          {profile.age} yrs • {profile.height}
                        </span>
                      </div>

                      <div className="space-y-1 text-xs text-gray-700">
                        <div className="flex items-center gap-1.5 font-semibold text-maroon-900 truncate">
                          <Briefcase className="w-3.5 h-3.5 text-gold-600 shrink-0" />
                          <span>{profile.profession}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-gray-500 truncate">
                          <GraduationCap className="w-3.5 h-3.5 text-gold-600 shrink-0" />
                          <span>{profile.highestQualification}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-gray-600 truncate">
                          <MapPin className="w-3.5 h-3.5 text-gold-600 shrink-0" />
                          <span>{profile.city}, {profile.state}</span>
                        </div>
                        <p className="text-gray-500 text-[11px]">
                          {profile.religion} {profile.caste ? `• ${profile.caste}` : ''} • {profile.motherTongue}
                        </p>
                      </div>

                      {/* MANDATORY CONTACT PRIVACY BANNER */}
                      <div className="pt-2">
                        <div className="p-2.5 rounded-lg bg-maroon-50 border border-maroon-200 text-[11px] text-maroon-900 font-medium flex items-center gap-2">
                          <Lock className="w-3.5 h-3.5 text-maroon-800 shrink-0" />
                          <span className="truncate">Contact Number Hidden</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="p-4 pt-0 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href={`/profile/${profile.matrimonyId}`}
                        className="py-2 text-center text-xs font-bold bg-maroon-800 hover:bg-maroon-700 text-white rounded-xl shadow-sm transition"
                      >
                        Full Profile
                      </Link>
                      <ContactActionButton
                        profileId={profile.id}
                        matrimonyId={profile.matrimonyId}
                        fullName={profile.fullName}
                        label="Contact"
                        className="py-2 text-center text-xs font-bold bg-gradient-to-r from-pink-500 to-orange-500 hover:brightness-110 text-white rounded-xl shadow-sm transition flex items-center justify-center gap-1"
                      />
                    </div>

                    <button
                      onClick={() => handleExpressInterest(profile.id, profile.fullName)}
                      className="w-full py-1.5 text-center text-xs font-semibold text-maroon-800 hover:text-maroon-900 hover:bg-cream-100 rounded-lg transition border border-gold-200"
                    >
                      Express Interest
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="p-2 rounded-xl bg-white border border-gray-300 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-gray-700 px-3">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="p-2 rounded-xl bg-white border border-gray-300 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-maroon-900 font-serif">Loading search...</div>}>
      <SearchPageContent />
    </Suspense>
  );
}
