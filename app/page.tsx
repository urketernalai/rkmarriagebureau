'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import MatrimonyIdSearchBar from '@/components/MatrimonyIdSearchBar';
import ContactActionButton from '@/components/ContactActionButton';
import ProfilePhotoSlider from '@/components/ProfilePhotoSlider';
import { RoyalCrestMark } from '@/components/BrandLogo';
import {
  Heart,
  Search,
  CheckCircle2,
  Sparkles,
  Lock,
  ArrowRight,
  Crown,
  ChevronRight,
  ChevronLeft,
  HelpCircle,
  EyeOff,
  UserCheck,
  Quote,
  Compass,
  KeyRound,
} from 'lucide-react';
import { useSiteConfig } from '@/components/SiteConfigContext';
import { DEFAULT_HERO_POSTERS, DEFAULT_BOTTOM_TESTIMONIALS, DEFAULT_FAQS } from '@/lib/siteConfig';
import { INDIAN_STATES, INDIAN_UNION_TERRITORIES } from '@/lib/indianStates';

export default function HomePage() {
  const router = useRouter();
  const { user, openLoginModal } = useAuth();
  const { config } = useSiteConfig();

  // Quick match search state
  const [lookingFor, setLookingFor] = useState('Female');
  const [minAge, setMinAge] = useState('22');
  const [maxAge, setMaxAge] = useState('32');
  const [religion, setReligion] = useState('Hindu');
  const [state, setState] = useState('Any');

  // Real featured profiles + live membership plans fetched from database
  const [featuredProfiles, setFeaturedProfiles] = useState<any[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [livePlans, setLivePlans] = useState<any[]>([]);
  const [activeOffers, setActiveOffers] = useState<any[]>([]);
  const [freeRegistration, setFreeRegistration] = useState<any | null>(null);

  // Sliders state
  const [heroSlide, setHeroSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [testimonialSlide, setTestimonialSlide] = useState(0);
  const [testimonialPaused, setTestimonialPaused] = useState(false);
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [spotlightPaused, setSpotlightPaused] = useState(false);
  const [featuredOffset, setFeaturedOffset] = useState(0);
  const [featuredPaused, setFeaturedPaused] = useState(false);

  const heroPosters =
    config.showHeroPostersSlider === false
      ? [
          {
            imageUrl: config.heroImageUrl || DEFAULT_HERO_POSTERS[0].imageUrl,
            badge: 'Premier Indian Matrimonial Bureau',
            title: config.heroHeading || DEFAULT_HERO_POSTERS[0].title,
            subtitle: config.heroSubheading || DEFAULT_HERO_POSTERS[0].subtitle,
          },
        ]
      : config.heroPosters?.length
      ? config.heroPosters
      : DEFAULT_HERO_POSTERS;

  const bottomTestimonials = config.bottomTestimonials?.length
    ? config.bottomTestimonials
    : DEFAULT_BOTTOM_TESTIMONIALS;

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/profiles/featured').then((r) => r.json()).catch(() => null),
      fetch('/api/membership/plans').then((r) => r.json()).catch(() => null),
    ])
      .then(([featData, planData]) => {
        if (!active) return;
        if (featData?.success && Array.isArray(featData.profiles)) {
          setFeaturedProfiles(featData.profiles);
        }
        if (planData?.success && Array.isArray(planData.plans)) {
          setLivePlans(planData.plans);
          setActiveOffers(planData.activeOffers || []);
          setFreeRegistration(planData.freeRegistration || null);
        }
      })
      .finally(() => {
        if (active) setLoadingFeatured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (heroPaused || heroPosters.length <= 1) return;
    const timer = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % heroPosters.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroPaused, heroPosters.length]);

  useEffect(() => {
    if (testimonialPaused || bottomTestimonials.length <= 1 || config.showBottomTestimonialsSlider === false) {
      return;
    }
    const timer = setInterval(() => {
      setTestimonialSlide((prev) => (prev + 1) % bottomTestimonials.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [testimonialPaused, bottomTestimonials.length, config.showBottomTestimonialsSlider]);

  // Slide all registered active profiles one by one in the Spotlight Preview
  useEffect(() => {
    if (spotlightPaused || featuredProfiles.length <= 1) return;
    const timer = setInterval(() => {
      setSpotlightIndex((prev) => (prev + 1) % featuredProfiles.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [spotlightPaused, featuredProfiles.length]);

  // Slide through all registered active profiles one by one in the 8-card Showcase when > 8 exist
  useEffect(() => {
    if (featuredPaused || featuredProfiles.length <= 8) return;
    const timer = setInterval(() => {
      setFeaturedOffset((prev) => (prev + 1) % featuredProfiles.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [featuredPaused, featuredProfiles.length]);

  const activeSpotlightProfile =
    featuredProfiles.length > 0
      ? featuredProfiles[spotlightIndex % featuredProfiles.length]
      : null;

  const visibleFeaturedProfiles =
    featuredProfiles.length <= 8
      ? featuredProfiles
      : Array.from({ length: 8 }, (_, idx) => featuredProfiles[(featuredOffset + idx) % featuredProfiles.length]);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = new URLSearchParams({
      gender: lookingFor,
      minAge,
      maxAge,
      religion,
      state: state === 'Any' ? '' : state,
    }).toString();
    router.push(`/search?${query}`);
  };

  const activePoster = heroPosters[heroSlide % heroPosters.length] || heroPosters[0];

  return (
    <div className="space-y-0">
      {/* ========================================================================= */}
      {/* 1. GRAND ROYAL PURPLE, PINK & ORANGE 3-POSTER SLIDING HERO BANNER         */}
      {/* ========================================================================= */}
      <section className="px-3 sm:px-6 pt-3 pb-10 bg-[#FDF7FA]">
        <div
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
          className="max-w-7xl mx-auto rounded-[28px] sm:rounded-[36px] royal-mesh-bg text-white relative overflow-hidden shadow-royal-card border border-[#EC4899]/40 min-h-[560px] sm:min-h-[620px] lg:min-h-[660px] flex items-center"
        >
          {/* Full-Bleed Sliding Posters Backdrop */}
          {heroPosters.map((poster, idx) => {
            const isActive = idx === heroSlide % heroPosters.length;
            return (
              <div
                key={idx}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  isActive ? 'opacity-100 z-0' : 'opacity-0 -z-10 pointer-events-none'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={poster.imageUrl || DEFAULT_HERO_POSTERS[0].imageUrl}
                  alt={poster.title || `Hero Poster ${idx + 1}`}
                  className="w-full h-full object-cover object-center scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#2E1065]/95 via-[#4C1D95]/78 to-[#9D174D]/45" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2E1065]/90 via-transparent to-black/25" />
              </div>
            );
          })}

          {/* Subtle Pink-Orange Mandala/Lotus Filigree Watermark */}
          <svg
            viewBox="0 0 600 400"
            fill="none"
            className="absolute inset-0 w-full h-full opacity-[0.08] pointer-events-none z-0"
            aria-hidden="true"
          >
            <circle cx="300" cy="200" r="175" stroke="#F472B6" strokeWidth="1.4" />
            <ellipse cx="300" cy="200" rx="95" ry="195" stroke="#FB923C" strokeWidth="1.2" />
            <ellipse cx="300" cy="200" rx="195" ry="95" stroke="#F472B6" strokeWidth="1.2" />
          </svg>

          {/* Left / Right Slider Controls */}
          {heroPosters.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous Hero Poster"
                onClick={() =>
                  setHeroSlide((prev) => (prev - 1 + heroPosters.length) % heroPosters.length)
                }
                className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full frosted-hero-pill hover:bg-[#6B21A8] text-[#FCE7F3] items-center justify-center border border-[#F472B6]/50 transition shadow-lg"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next Hero Poster"
                onClick={() => setHeroSlide((prev) => (prev + 1) % heroPosters.length)}
                className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full frosted-hero-pill hover:bg-[#6B21A8] text-[#FCE7F3] items-center justify-center border border-[#F472B6]/50 transition shadow-lg"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div className="w-full px-6 sm:px-12 lg:px-14 py-12 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left Column: Editorial Serif Headline & Pill CTAs */}
              <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full frosted-hero-pill border border-[#F472B6]/50 text-[#FCE7F3] text-xs font-display font-semibold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-[#FB923C]" />
                  <span>{activePoster.badge || 'Premier Indian Matrimonial Bureau'}</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-bold font-serif tracking-tight leading-[1.08] text-white">
                  {activePoster.title || config.heroHeading || 'Find Your Perfect Life Partner'}
                </h1>

                <p className="text-base sm:text-xl text-[#FCE7F3] font-serif italic max-w-2xl mx-auto lg:mx-0">
                  &ldquo;{activePoster.subtitle || config.heroSubheading || 'Trusted Profiles. Meaningful Matches. Beautiful Beginnings.'}&rdquo;
                </p>

                <p className="text-xs sm:text-sm text-[#FDF7FA]/85 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  {config.heroDescription ||
                    'Connect with eligible, cultured adults through secure mobile and password authentication, permanent unique Matrimony IDs, transparent memberships, and strict phone number privacy.'}
                </p>

                {/* Rounded Pill CTAs in Vibrant Pink, Sunset Orange & Purple */}
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                  <button
                    onClick={() => (user ? router.push('/dashboard') : openLoginModal('/register/profile'))}
                    className="px-7 py-3.5 rounded-full bg-gradient-to-r from-[#EC4899] via-[#F43F5E] to-[#F97316] text-white font-bold text-xs sm:text-sm hover:brightness-110 transition shadow-gold-glow flex items-center gap-2"
                  >
                    <Heart className="w-4 h-4 fill-white" />
                    <span>{config.heroCtaText || 'Register Now'}</span>
                  </button>

                  <Link
                    href="/search"
                    className="px-6 py-3.5 rounded-full bg-white text-[#2E1065] hover:bg-[#FDF7FA] font-semibold text-xs sm:text-sm shadow-md transition flex items-center gap-2"
                  >
                    <Search className="w-4 h-4 text-[#6B21A8]" />
                    <span>Find Your Match</span>
                  </Link>

                  <Link
                    href="/membership"
                    className="px-5 py-3.5 rounded-full frosted-hero-pill hover:bg-white/25 text-[#FCE7F3] font-semibold text-xs sm:text-sm border border-[#F472B6]/45 transition flex items-center gap-1.5"
                  >
                    <Crown className="w-4 h-4 text-[#FB923C]" />
                    <span>Explore Plans</span>
                  </Link>
                </div>

                {/* Slide Indicators + Key Badges */}
                <div className="pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/15">
                  <div className="flex items-center justify-center lg:justify-start gap-6 text-xs text-[#FCE7F3]/95">
                    <span><strong className="text-[#FB923C]">100%</strong> Mobile Verified</span>
                    <span><strong className="text-[#F472B6]">Hidden</strong> Phone Privacy</span>
                    <span><strong className="text-[#FB923C]">Unique</strong> MB ID</span>
                  </div>

                  {heroPosters.length > 1 && (
                    <div className="flex items-center justify-center gap-2">
                      {heroPosters.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setHeroSlide(idx)}
                          aria-label={`Select Poster ${idx + 1}`}
                          className={`h-2.5 rounded-full transition-all ${
                            idx === heroSlide % heroPosters.length
                              ? 'w-8 bg-gradient-to-r from-[#EC4899] to-[#F97316] shadow-gold-glow'
                              : 'w-2.5 bg-white/35 hover:bg-white/65'
                          }`}
                        />
                      ))}
                      <span className="text-[11px] font-mono text-[#FCE7F3] ml-1">
                        {(heroSlide % heroPosters.length) + 1}/{heroPosters.length}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Large Framed Active Wedding Poster Showcase */}
              <div className="lg:col-span-5 relative flex justify-center">
                <div className="relative w-full max-w-md aspect-[4/4] sm:aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl border-[3px] border-[#F472B6]/85 group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activePoster.imageUrl || DEFAULT_HERO_POSTERS[0].imageUrl}
                    alt={activePoster.title || 'Featured Wedding Poster'}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2E1065]/90 via-transparent to-black/10" />

                  <div className="absolute top-4 right-4 bg-[#2E1065]/80 backdrop-blur-md text-[#FCE7F3] font-mono text-[11px] font-bold px-3 py-1 rounded-full border border-[#F472B6]/50">
                    Poster {(heroSlide % heroPosters.length) + 1} of {heroPosters.length}
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 bg-[#2E1065]/88 backdrop-blur-md p-3.5 rounded-2xl border border-[#F472B6]/50 text-white shadow-xl flex items-center gap-3">
                    <RoyalCrestMark size="sm" variant="dark" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#FCE7F3] font-serif truncate">
                        {activePoster.badge || 'Dedicated Bureau Verification'}
                      </div>
                      <div className="text-[11px] text-[#FDF7FA]/80 truncate">
                        {config.siteTitle || 'RK Marriage Bureau'} • Verified Profiles
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. SOFT LAVENDER-ROSE EDITORIAL INTRO + DEDICATED MATRIMONY ID SEARCH     */}
      {/* ========================================================================= */}
      <section className="bg-[#FDF7FA] py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-6">
              <h2 className="text-3xl sm:text-4xl font-bold font-serif leading-[1.15] tracking-tight text-[#2E1065]">
                A bureau purpose-built,{' '}
                <span className="text-[#DB2777] font-medium">to find your life partner.</span>
              </h2>
            </div>

            <div className="md:col-span-6 space-y-2 md:pl-8">
              <p className="text-sm sm:text-base text-[#1F122B]/85 leading-relaxed">
                &ldquo;
                {config.heroDescription ||
                  'Connect with eligible, cultured adults through secure mobile and password authentication, permanent unique Matrimony IDs, transparent memberships, and strict phone number privacy.'}
                &rdquo;
              </p>
              <p className="text-xs font-semibold text-[#C2410C] font-display uppercase tracking-wider">
                — {config.siteTitle || 'RK Marriage Bureau'} Privacy Charter
              </p>
            </div>
          </div>

          <MatrimonyIdSearchBar showInlineResults={true} />
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. PURE WHITE SHOWCASE: CIRCULAR SPOTLIGHT + FANNED CARDS + QUICK SEARCH  */}
      {/* ========================================================================= */}
      <section className="bg-white py-20 sm:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-3xl mx-auto">
            <span className="text-[11px] font-display font-bold uppercase tracking-[0.22em] text-[#C2410C]">
              Modern Indian Matchmaking
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold font-serif leading-[1.12] tracking-tight text-[#2E1065] mt-2">
              How {config.siteTitle || 'RK Marriage Bureau'}{' '}
              <span className="text-[#9333EA] font-medium">connects families safely.</span>
            </h2>
          </div>

          {/* 3-Column Elevated Showcase in Royal Purple, Pink & Sunset Orange */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left: Circular Purple-Pink Badge */}
            <div className="lg:col-span-4 space-y-5">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#6B21A8] via-[#DB2777] to-[#F97316] text-white flex items-center justify-center shadow-maroon-glow border border-[#F472B6]/50">
                <Compass className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold font-serif text-[#2E1065]">
                Guided &amp; Verified Matching
              </h3>
              <p className="text-sm text-[#5B496E] leading-relaxed">
                Every member registers with their +91 mobile number and password, receives a permanent Matrimony ID, and undergoes administrative review before appearing in searches.
              </p>
              <Link
                href="/search"
                className="inline-flex items-center gap-2 text-xs font-bold text-[#6B21A8] hover:text-[#DB2777] transition"
              >
                <span>Open Advanced Match Search</span>
                <ArrowRight className="w-4 h-4 text-[#F97316]" />
              </Link>
            </div>

            {/* Center: Circular Royal Purple & Pink Spotlight + Sliding Active Profile Preview */}
            <div
              className="lg:col-span-4 flex justify-center relative py-4"
              onMouseEnter={() => setSpotlightPaused(true)}
              onMouseLeave={() => setSpotlightPaused(false)}
            >
              <div className="w-80 h-auto min-h-[350px] sm:w-[360px] rounded-[40px] royal-mesh-bg shadow-maroon-glow border-4 border-[#FBCFE8] flex items-center justify-center p-5 relative">
                <div className="w-full max-w-[278px] rounded-[26px] bg-white/95 backdrop-blur-md p-4 shadow-2xl border border-[#F472B6]/45 space-y-2.5 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-display font-bold uppercase tracking-wider text-[#6B21A8]">
                      Active Profile {featuredProfiles.length > 0 ? `${(spotlightIndex % featuredProfiles.length) + 1}/${featuredProfiles.length}` : 'Preview'}
                    </span>
                    <span className="text-[10px] font-mono font-bold bg-[#FFE4F0] text-[#9D174D] border border-[#FBCFE8] px-2.5 py-0.5 rounded-full">
                      {activeSpotlightProfile?.matrimonyId || 'MB100001'}
                    </span>
                  </div>

                  {activeSpotlightProfile && (
                    <div className="rounded-2xl overflow-hidden border border-[#FBCFE8] bg-[#FDF7FA]">
                      <ProfilePhotoSlider
                        photos={activeSpotlightProfile.photos || (activeSpotlightProfile.photo ? [activeSpotlightProfile.photo] : [])}
                        alt={activeSpotlightProfile.fullName}
                        aspectClass="aspect-[4/3]"
                        emptyIcon="lock"
                        emptyLabel="Photo Protected"
                      />
                    </div>
                  )}

                  <div className="p-2.5 rounded-2xl bg-[#FDF7FA] border border-[#FBCFE8] space-y-0.5">
                    <div className="text-sm font-bold font-serif text-[#2E1065] truncate">
                      {activeSpotlightProfile?.fullName || 'Verified Member Profile'}
                    </div>
                    <div className="text-[11px] text-[#5B496E] truncate">
                      {activeSpotlightProfile
                        ? `${activeSpotlightProfile.age} yrs • ${activeSpotlightProfile.profession}`
                        : 'Mobile Verified • Complete Bio'}
                    </div>
                    {activeSpotlightProfile?.location && (
                      <div className="text-[10px] text-[#9D174D] truncate font-medium">
                        {activeSpotlightProfile.location}
                      </div>
                    )}
                  </div>

                  <div className="p-2 rounded-xl bg-[#FFF5F7] border border-[#FBCFE8] flex items-center justify-between text-[11px] text-[#9D174D]">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Lock className="w-3.5 h-3.5 text-[#EC4899]" />
                      <span>Phone Number</span>
                    </span>
                    <span className="font-bold">Hidden</span>
                  </div>

                  {featuredProfiles.length > 1 && (
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          setSpotlightIndex((prev) => (prev - 1 + featuredProfiles.length) % featuredProfiles.length)
                        }
                        className="p-1.5 rounded-full bg-[#FDF7FA] hover:bg-[#FCE7F3] text-[#6B21A8] border border-[#FBCFE8] transition"
                        aria-label="Previous active profile"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <Link
                        href={activeSpotlightProfile ? `/profile/${activeSpotlightProfile.matrimonyId}` : '/search'}
                        className="flex-1 py-1.5 rounded-full bg-[#6B21A8] hover:bg-[#4C1D95] text-white text-center text-[11px] font-bold transition"
                      >
                        View
                      </Link>
                      {activeSpotlightProfile && (
                        <ContactActionButton
                          profileId={activeSpotlightProfile.id}
                          matrimonyId={activeSpotlightProfile.matrimonyId}
                          fullName={activeSpotlightProfile.fullName}
                          label="Contact"
                          className="flex-1 py-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F97316] hover:brightness-110 text-white text-center text-[11px] font-bold transition flex items-center justify-center gap-1"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => setSpotlightIndex((prev) => (prev + 1) % featuredProfiles.length)}
                        className="p-1.5 rounded-full bg-[#FDF7FA] hover:bg-[#FCE7F3] text-[#6B21A8] border border-[#FBCFE8] transition"
                        aria-label="Next active profile"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Fanned Stack of 3 Tilted Feature Cards (Purple, Pink, Orange) */}
            <div className="lg:col-span-4 space-y-4 flex flex-col items-center lg:items-end py-4">
              <div className="w-full max-w-xs p-5 rounded-2xl bg-gradient-to-br from-[#6B21A8] to-[#4C1D95] text-white border border-[#D8B4FE]/40 shadow-xl -rotate-3 hover:rotate-0 transition duration-300">
                <div className="flex items-start gap-3">
                  <UserCheck className="w-5 h-5 shrink-0 mt-0.5 text-[#F472B6]" />
                  <div>
                    <h4 className="font-bold font-serif text-sm text-[#FCE7F3]">Password Protected Auth</h4>
                    <p className="text-[11px] text-white/85 mt-1 leading-relaxed">
                      Every profile is tied to a verified Indian mobile number (18+ adults only).
                    </p>
                  </div>
                </div>
              </div>

              <div className="w-full max-w-xs p-5 rounded-2xl bg-gradient-to-br from-[#DB2777] to-[#BE185D] text-white border border-[#FBCFE8]/45 shadow-xl rotate-2 hover:rotate-0 transition duration-300 lg:-translate-x-4">
                <div className="flex items-start gap-3">
                  <KeyRound className="w-5 h-5 shrink-0 mt-0.5 text-[#FFEDD5]" />
                  <div>
                    <h4 className="font-bold font-serif text-sm text-white">Unique Matrimony ID</h4>
                    <p className="text-[11px] text-white/90 mt-1 leading-relaxed">
                      Permanent sequential ID (e.g. MB100001) for effortless family lookups.
                    </p>
                  </div>
                </div>
              </div>

              <div className="w-full max-w-xs p-5 rounded-2xl bg-gradient-to-br from-[#EA580C] to-[#C2410C] text-white border border-[#FED7AA]/45 shadow-xl rotate-3 hover:rotate-0 transition duration-300">
                <div className="flex items-start gap-3">
                  <EyeOff className="w-5 h-5 shrink-0 mt-0.5 text-[#FCE7F3]" />
                  <div>
                    <h4 className="font-bold font-serif text-sm text-white">Contact Privacy</h4>
                    <p className="text-[11px] text-white/90 mt-1 leading-relaxed">
                      Phone numbers remain hidden by default and are shared only with registered members upon owner consent.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Match Finder Card */}
          {config.showQuickSearch !== false && (
          <div className="bg-[#FDF7FA] rounded-3xl p-6 sm:p-8 border border-[#FBCFE8] shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div>
                <h3 className="text-xl font-bold font-serif text-[#2E1065]">
                  Quick Matrimonial Match Finder
                </h3>
                <p className="text-xs text-[#5B496E]">
                  Filter verified adult profiles by age, religion, and location
                </p>
              </div>
              <span className="text-[11px] font-display font-bold uppercase px-3 py-1 rounded-full bg-white border border-[#FBCFE8] text-[#6B21A8] w-fit">
                Member Search
              </span>
            </div>

            <form onSubmit={handleQuickSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5B496E] mb-1">
                  I am looking for
                </label>
                <select
                  value={lookingFor}
                  onChange={(e) => setLookingFor(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E9D5FF] bg-white text-xs font-semibold text-[#1F122B] focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
                >
                  <option value="Female">A Bride (Female)</option>
                  <option value="Male">A Groom (Male)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5B496E] mb-1">
                  Age Range
                </label>
                <div className="flex items-center gap-1">
                  <select
                    value={minAge}
                    onChange={(e) => setMinAge(e.target.value)}
                    className="w-1/2 py-2.5 px-2 rounded-xl border border-[#E9D5FF] bg-white text-xs font-semibold text-[#1F122B]"
                  >
                    {[21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 32, 35].map((a) => (
                      <option key={a} value={a}>{a} yrs</option>
                    ))}
                  </select>
                  <span className="text-[#5B496E] text-xs">to</span>
                  <select
                    value={maxAge}
                    onChange={(e) => setMaxAge(e.target.value)}
                    className="w-1/2 py-2.5 px-2 rounded-xl border border-[#E9D5FF] bg-white text-xs font-semibold text-[#1F122B]"
                  >
                    {[25, 27, 28, 30, 32, 35, 38, 40, 45, 50].map((a) => (
                      <option key={a} value={a}>{a} yrs</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5B496E] mb-1">
                  Religion
                </label>
                <select
                  value={religion}
                  onChange={(e) => setReligion(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E9D5FF] bg-white text-xs font-semibold text-[#1F122B]"
                >
                  <option value="Hindu">Hindu</option>
                  <option value="Muslim">Muslim</option>
                  <option value="Sikh">Sikh</option>
                  <option value="Christian">Christian</option>
                  <option value="Jain">Jain</option>
                  <option value="Parsi">Parsi</option>
                  <option value="Buddhist">Buddhist</option>
                  <option value="Any">Any Religion</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5B496E] mb-1">
                  State / Location
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl border border-[#E9D5FF] bg-white text-xs font-semibold text-[#1F122B]"
                >
                  <option value="Any">All States of India</option>
                  <optgroup label="States of India">
                    {INDIAN_STATES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Union Territories">
                    {INDIAN_UNION_TERRITORIES.map((ut) => (
                      <option key={ut.value} value={ut.value}>
                        {ut.label}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-[#6B21A8] via-[#DB2777] to-[#F97316] hover:brightness-110 text-white font-bold text-xs rounded-full shadow-md transition flex items-center justify-center gap-2 h-[42px]"
                >
                  <Search className="w-4 h-4 text-[#FFE4F0]" />
                  <span>Search Matches</span>
                </button>
              </div>
            </form>
          </div>
          )}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. ROYAL PURPLE-PINK MESH BAND: FEATURED PROFILES & 4-STEP PROCESS        */}
      {/* ========================================================================= */}
      {(config.showFeaturedProfiles !== false || config.showHowItWorks !== false) && (
      <section className="royal-mesh-bg text-white py-20 sm:py-24 relative overflow-hidden border-y-2 border-[#EC4899]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 relative z-10">
          {config.showFeaturedProfiles !== false && (
          <>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="text-xs font-display font-bold uppercase tracking-[0.22em] text-[#FB923C]">
                Curated &amp; Verified {featuredProfiles.length > 0 ? `• ${featuredProfiles.length} Active Profiles` : ''}
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold font-serif leading-[1.12] tracking-tight mt-2 text-white">
                Featured Matrimonial Profiles.{' '}
                <span className="text-[#FCE7F3]/90 font-medium block sm:inline">Phone Privacy Always.</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {featuredProfiles.length > 8 && (
                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-[#F472B6]/45 rounded-full px-3 py-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setFeaturedOffset((prev) => (prev - 1 + featuredProfiles.length) % featuredProfiles.length)
                    }
                    className="w-7 h-7 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#2E1065] flex items-center justify-center transition"
                    aria-label="Previous active profile"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-[11px] font-bold text-[#FCE7F3] px-1">
                    {featuredOffset + 1} / {featuredProfiles.length} Active
                  </span>
                  <button
                    type="button"
                    onClick={() => setFeaturedOffset((prev) => (prev + 1) % featuredProfiles.length)}
                    className="w-7 h-7 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#2E1065] flex items-center justify-center transition"
                    aria-label="Next active profile"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              <Link
                href="/search"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#2E1065] font-bold text-xs hover:bg-[#FDF7FA] transition w-fit shadow"
              >
                <span>Browse All Profiles</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#DB2777]" />
              </Link>
            </div>
          </div>

          {loadingFeatured ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
                <div key={idx} className="bg-white/10 backdrop-blur-md rounded-3xl p-4 space-y-3 animate-pulse">
                  <div className="aspect-square rounded-2xl bg-white/15" />
                  <div className="h-4 bg-white/15 rounded w-2/3" />
                  <div className="h-3 bg-white/15 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : featuredProfiles.length === 0 ? (
            <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-[#F472B6]/40 p-8 text-center">
              <p className="text-base font-semibold text-[#FCE7F3]">No public featured profiles are published right now.</p>
            </div>
          ) : (
            <div
              onMouseEnter={() => setFeaturedPaused(true)}
              onMouseLeave={() => setFeaturedPaused(false)}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {visibleFeaturedProfiles.map((item) => (
                <div
                  key={item.matrimonyId}
                  className="bg-white text-[#1F122B] rounded-3xl overflow-hidden shadow-royal-card border border-[#F472B6]/40 hover:-translate-y-1 transition duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-square overflow-hidden bg-[#FDF7FA]">
                      <ProfilePhotoSlider
                        photos={item.photos || (item.photo ? [item.photo] : [])}
                        alt={item.fullName}
                        aspectClass="aspect-square"
                        emptyIcon="lock"
                        emptyLabel="Photo Protected"
                      />
                      <div className="absolute top-3 left-3 z-10 bg-[#2E1065]/90 text-[#FCE7F3] font-mono text-[10px] font-bold px-2.5 py-1 rounded-full border border-[#EC4899]/40">
                        {item.matrimonyId}
                      </div>
                      {item.isVerified && (
                        <div className="absolute bottom-3 right-3 z-10 bg-white/95 text-[#1F122B] text-[10px] font-bold px-2.5 py-1 rounded-full shadow flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-green-700" />
                          <span>Verified</span>
                        </div>
                      )}
                    </div>

                    <div className="p-5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-bold font-serif text-[#2E1065] truncate">
                          {item.fullName}
                        </h3>
                        <span className="text-xs text-[#5B496E] shrink-0">
                          {item.age} yrs
                        </span>
                      </div>

                      <div className="text-xs text-[#5B496E] space-y-0.5">
                        <p className="font-semibold text-[#6B21A8] truncate">{item.profession}</p>
                        <p className="truncate">{item.qualification}</p>
                        <p className="truncate">{item.location}</p>
                      </div>

                      <div className="pt-2">
                        <div className="px-3 py-1.5 rounded-full bg-[#FFF5F7] border border-[#FBCFE8] text-[11px] text-[#9D174D] font-medium flex items-center gap-1.5">
                          <Lock className="w-3 h-3 shrink-0 text-[#EC4899]" />
                          <span className="truncate">Contact Number Hidden</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0 grid grid-cols-2 gap-2">
                    <Link
                      href={`/profile/${item.matrimonyId}`}
                      className="py-2.5 text-center text-xs font-bold bg-[#6B21A8] hover:bg-[#4C1D95] text-white rounded-full transition"
                    >
                      View Profile
                    </Link>
                    <ContactActionButton
                      profileId={item.id}
                      matrimonyId={item.matrimonyId}
                      fullName={item.fullName}
                      label="Contact"
                      className="py-2.5 text-center text-xs font-bold bg-gradient-to-r from-[#EC4899] to-[#F97316] hover:brightness-110 text-white rounded-full transition flex items-center justify-center gap-1"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
          </>
          )}

          {/* 6-Step Editorial Process */}
          {config.showHowItWorks !== false && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-4 border-t border-white/15">
            {[
              { step: '01', title: 'Phone & Password Sign Up', desc: 'Register with your +91 mobile number and password (18+ eligible adults only).' },
              { step: '02', title: 'Unique Matrimony ID', desc: 'Receive a permanent MB ID upon submitting your complete profile.' },
              { step: '03', title: 'Select Registration Plan', desc: 'Choose Basic (₹4,999), Premium (₹7,999), or Extended (₹9,999) registration amount only.' },
              { step: '04', title: 'Consent Contact Access', desc: 'Search matches & connect with phone numbers shared only with member consent.' },
              {
                step: '05',
                title: 'Express Interest & Request Contact Details',
                desc: 'Found a suitable profile? Send an Interest Request to connect. Upon mutual acceptance and consent, both members can view approved contact details and talk directly via phone calls.',
              },
              {
                step: '06',
                title: 'Mutual Communication & Build Your Relationship',
                desc: "After accepting the interest request and sharing contact details, members and families can communicate directly about values and future goals on RK Marriage Bureau's transparent, trust-based platform.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-[#F472B6]/35 space-y-2"
              >
                <span className="inline-block text-xs font-mono font-bold text-[#FB923C]">
                  STEP {item.step}
                </span>
                <h3 className="text-base font-bold font-serif text-[#FCE7F3]">{item.title}</h3>
                <p className="text-xs text-[#FDF7FA]/80 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
          )}
        </div>
      </section>
      )}

      {/* ========================================================================= */}
      {/* 5. LAVENDER-BLUSH SECTION: EXACT MEMBERSHIP PLANS                         */}
      {/* ========================================================================= */}
      {config.showMembershipSection !== false && (() => {
        const planBasic = livePlans.find((p) => p.id === 'basic') || { finalPrice: 4999, originalPrice: 4999, discountPercent: 0, durationMonths: 3 };
        const planPremium = livePlans.find((p) => p.id === 'premium') || { finalPrice: 7999, originalPrice: 7999, discountPercent: 0, durationMonths: 6 };
        const planExtended = livePlans.find((p) => p.id === 'extended') || { finalPrice: 9999, originalPrice: 9999, discountPercent: 0, durationMonths: 12 };
        const topOffer = activeOffers[0];
        return (
      <section className="bg-[#FDF7FA] py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-[11px] font-display font-bold uppercase tracking-[0.22em] text-[#C2410C]">
              Membership Plans &amp; Validity
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold font-serif leading-[1.12] tracking-tight text-[#2E1065]">
              {config.membershipTitle || 'Transparent registration plans built for meaningful unions.'}
            </h2>
            <p className="text-xs sm:text-sm text-[#5B496E]">
              {config.membershipSubtitle || 'Transparent registration amount with 3, 6, or 12 months validity from registration date and zero extra charges. Every plan includes full search access and Matrimony ID lookup.'}
            </p>
            {topOffer && (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#6B21A8] via-[#DB2777] to-[#F97316] text-white text-xs font-bold shadow">
                <Sparkles className="w-3.5 h-3.5 text-[#FFEDD5]" />
                <span>{topOffer.title} — {topOffer.discountPercent}% OFF</span>
              </div>
            )}
            {freeRegistration?.isActiveNow && (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#EA580C] to-[#DB2777] text-white text-xs font-bold shadow ml-2">
                <Crown className="w-3.5 h-3.5 text-white" />
                <span>FREE Registration Active (₹0 • {freeRegistration.durationMonths || 3} Months from Reg. Date)</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {/* Basic */}
            <div className="bg-white rounded-3xl p-8 shadow-royal-card border border-[#FBCFE8] flex flex-col justify-between relative">
              {planBasic.discountPercent > 0 && (
                <div className="absolute -top-3 right-5 bg-gradient-to-r from-[#EC4899] to-[#F97316] text-white text-[10px] font-black uppercase px-3 py-1 rounded-full shadow">
                  {planBasic.discountPercent}% OFF
                </div>
              )}
              <div>
                <span className="text-[11px] font-display font-bold uppercase tracking-wider text-[#6B21A8]">
                  Essential • {planBasic.durationMonths || 3} Months
                </span>
                <h3 className="text-2xl font-bold font-serif text-[#2E1065] mt-1">Basic Registration</h3>
                <div className="mt-4 flex items-baseline gap-2 flex-wrap">
                  <span className="text-4xl font-extrabold text-[#2E1065]">₹{planBasic.finalPrice.toLocaleString('en-IN')}</span>
                  {planBasic.discountPercent > 0 && (
                    <span className="text-sm font-bold text-[#9CA3AF] line-through">₹{planBasic.originalPrice.toLocaleString('en-IN')}</span>
                  )}
                  <span className="text-xs text-[#5B496E] font-semibold">/ {planBasic.durationMonths || 3} Months Validity from Registration Date</span>
                </div>
                <p className="text-xs text-[#5B496E] mt-2">
                  Ideal for starting your verified matrimonial search with {planBasic.durationMonths || 3} months validity from registration date.
                </p>

                <ul className="space-y-3 text-xs text-[#1F122B]/85 mt-6 pt-6 border-t border-[#FDF7FA]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                    <span><strong>{planBasic.durationMonths || 3} Months Validity</strong> from registration date</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                    <span>Advanced Match Search &amp; ID Lookup</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                    <span>Shortlist &amp; Express Interest</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                    <span>View consented phone numbers directly</span>
                  </li>
                </ul>
              </div>

              <div className="pt-8">
                <Link
                  href="/membership#basic"
                  className="block w-full py-3 rounded-full border-2 border-[#6B21A8] text-[#6B21A8] hover:bg-[#6B21A8] hover:text-white font-bold text-center text-xs transition"
                >
                  Choose Basic (₹{planBasic.finalPrice.toLocaleString('en-IN')} / {planBasic.durationMonths || 3} Mo)
                </Link>
              </div>
            </div>

            {/* Premium (Featured Royal Purple, Pink & Orange Card) */}
            <div className="royal-mesh-bg text-white rounded-3xl p-8 shadow-maroon-glow border-2 border-[#F472B6] flex flex-col justify-between relative md:-translate-y-2">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#EC4899] to-[#F97316] text-white text-[10px] font-black uppercase tracking-wider px-4 py-1 rounded-full shadow whitespace-nowrap">
                {planPremium.discountPercent > 0 ? `Most Popular • ${planPremium.discountPercent}% OFF` : 'Most Popular'}
              </div>
              <div>
                <span className="text-[11px] font-display font-bold uppercase tracking-wider text-[#FB923C]">
                  Recommended • {planPremium.durationMonths || 6} Months
                </span>
                <h3 className="text-2xl font-bold font-serif text-white mt-1">Premium Registration</h3>
                <div className="mt-4 flex items-baseline gap-2 flex-wrap">
                  <span className="text-4xl font-extrabold text-[#FCE7F3]">₹{planPremium.finalPrice.toLocaleString('en-IN')}</span>
                  {planPremium.discountPercent > 0 && (
                    <span className="text-sm font-bold text-white/55 line-through">₹{planPremium.originalPrice.toLocaleString('en-IN')}</span>
                  )}
                  <span className="text-xs text-[#FDF7FA]/80 font-semibold">/ {planPremium.durationMonths || 6} Months Validity from Registration Date</span>
                </div>
                <p className="text-xs text-[#FDF7FA]/85 mt-2">
                  {planPremium.durationMonths || 6} months validity from registration date with priority support and highlighted profile visibility.
                </p>

                <ul className="space-y-3 text-xs text-white/95 mt-6 pt-6 border-t border-white/15">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FB923C] shrink-0" />
                    <span><strong>{planPremium.durationMonths || 6} Months Validity</strong> from registration date</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FB923C] shrink-0" />
                    <span>Advanced Match Search &amp; ID Lookup</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FB923C] shrink-0" />
                    <span>Shortlist &amp; Express Interest</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FB923C] shrink-0" />
                    <span>View consented contacts &amp; Priority Support</span>
                  </li>
                </ul>
              </div>

              <div className="pt-8">
                <Link
                  href="/membership#premium"
                  className="block w-full py-3 rounded-full bg-gradient-to-r from-[#EC4899] via-[#F43F5E] to-[#F97316] text-white hover:brightness-110 font-black text-center text-xs shadow-gold-glow transition"
                >
                  Choose Premium (₹{planPremium.finalPrice.toLocaleString('en-IN')} / {planPremium.durationMonths || 6} Mo)
                </Link>
              </div>
            </div>

            {/* Extended */}
            <div className="bg-white rounded-3xl p-8 shadow-royal-card border-2 border-[#FB923C] flex flex-col justify-between relative">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#EA580C] to-[#DB2777] text-white text-[10px] font-black uppercase tracking-wider px-4 py-1 rounded-full shadow whitespace-nowrap">
                {planExtended.discountPercent > 0 ? `1 Year • ${planExtended.discountPercent}% OFF` : 'Dedicated 1-Year Support'}
              </div>
              <div>
                <span className="text-[11px] font-display font-bold uppercase tracking-wider text-[#C2410C]">
                  All-Inclusive • {planExtended.durationMonths || 12} Months
                </span>
                <h3 className="text-2xl font-bold font-serif text-[#2E1065] mt-1">Extended Registration</h3>
                <div className="mt-4 flex items-baseline gap-2 flex-wrap">
                  <span className="text-4xl font-extrabold text-[#2E1065]">₹{planExtended.finalPrice.toLocaleString('en-IN')}</span>
                  {planExtended.discountPercent > 0 && (
                    <span className="text-sm font-bold text-[#9CA3AF] line-through">₹{planExtended.originalPrice.toLocaleString('en-IN')}</span>
                  )}
                  <span className="text-xs text-[#5B496E] font-semibold">/ {planExtended.durationMonths || 12} Months Validity from Registration Date</span>
                </div>
                <p className="text-xs text-[#5B496E] mt-2">
                  {planExtended.durationMonths || 12} months (1 year) validity from registration date with dedicated relationship manager support.
                </p>

                <ul className="space-y-3 text-xs text-[#1F122B]/85 mt-6 pt-6 border-t border-[#FDF7FA]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                    <span><strong>{planExtended.durationMonths || 12} Months Validity</strong> from registration date</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                    <span>Advanced Match Search &amp; ID Lookup</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                    <span>View consented contacts &amp; Top Profile Placement</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                    <span>Dedicated Relationship Support</span>
                  </li>
                </ul>
              </div>

              <div className="pt-8">
                <Link
                  href="/membership#extended"
                  className="block w-full py-3 rounded-full bg-gradient-to-r from-[#6B21A8] to-[#DB2777] hover:brightness-110 text-white font-bold text-center text-xs shadow transition"
                >
                  Choose Extended (₹{planExtended.finalPrice.toLocaleString('en-IN')} / {planExtended.durationMonths || 12} Mo)
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
        );
      })()}

      {/* ========================================================================= */}
      {/* 6. PURE WHITE: FAQS SECTION                                               */}
      {/* ========================================================================= */}
      {config.showFaqsSection !== false && (
      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-4xl font-bold font-serif tracking-tight text-[#2E1065]">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-[#5B496E]">
              Everything you need to know about membership, Matrimony IDs, and phone privacy.
            </p>
          </div>

          <div className="space-y-3">
            {(config.faqs && config.faqs.length > 0 ? config.faqs : DEFAULT_FAQS).map((faq, idx) => (
              <div key={idx} className="bg-[#FDF7FA] rounded-2xl p-5 border border-[#FBCFE8]">
                <h3 className="text-sm font-bold text-[#2E1065] flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#F97316] shrink-0" />
                  <span>{faq.q}</span>
                </h3>
                <p className="text-xs text-[#5B496E] mt-2 pl-6 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* ========================================================================= */}
      {/* 7. BOTTOM 4-SLIDE BANNER PHOTO + TESTIMONIAL SHOWCASE                     */}
      {/* ========================================================================= */}
      {config.showBottomTestimonialsSlider !== false && bottomTestimonials.length > 0 && (
        <section
          onMouseEnter={() => setTestimonialPaused(true)}
          onMouseLeave={() => setTestimonialPaused(false)}
          className="bg-[#FDF7FA] py-16 sm:py-24"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="text-center max-w-3xl mx-auto">
              <span className="text-[11px] font-display font-bold uppercase tracking-[0.22em] text-[#C2410C]">
                Sacred Stories &amp; Testimonials
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold font-serif leading-[1.12] tracking-tight text-[#2E1065] mt-2">
                Trusted by families across India,{' '}
                <span className="text-[#DB2777] font-medium">built on privacy and respect.</span>
              </h2>
            </div>

            {(() => {
              const activeSlide =
                bottomTestimonials[testimonialSlide % bottomTestimonials.length] ||
                bottomTestimonials[0];
              return (
                <div className="bg-white rounded-[32px] overflow-hidden shadow-royal-card border-2 border-[#FBCFE8] grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[380px]">
                  <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[360px] overflow-hidden bg-[#2E1065]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeSlide.imageUrl || DEFAULT_BOTTOM_TESTIMONIALS[0].imageUrl}
                      alt={activeSlide.authorName}
                      className="w-full h-full object-cover object-center transition duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2E1065]/70 via-transparent to-black/15" />
                    <div className="absolute top-4 left-4 bg-[#2E1065]/90 backdrop-blur-md text-[#FCE7F3] font-mono text-[11px] font-bold px-3.5 py-1.5 rounded-full border border-[#EC4899]/50">
                      {activeSlide.badge || `Slide ${(testimonialSlide % bottomTestimonials.length) + 1} / ${bottomTestimonials.length}`}
                    </div>
                  </div>

                  <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between">
                    <div className="space-y-5">
                      <div className="w-11 h-11 rounded-full bg-[#FFE4F0] border border-[#FBCFE8] text-[#DB2777] flex items-center justify-center">
                        <Quote className="w-5 h-5" />
                      </div>

                      <blockquote className="text-lg sm:text-2xl font-serif italic text-[#2E1065] leading-relaxed">
                        &ldquo;{activeSlide.quote}&rdquo;
                      </blockquote>

                      <div className="pt-2">
                        <div className="text-base font-bold text-[#6B21A8]">
                          {activeSlide.authorName}
                        </div>
                        <div className="text-xs text-[#5B496E] mt-0.5">
                          {activeSlide.location}
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 mt-6 border-t border-[#FDF7FA] flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        {bottomTestimonials.map((sl, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setTestimonialSlide(idx)}
                            aria-label={`View Testimonial ${idx + 1}: ${sl.authorName}`}
                            className={`rounded-full transition-all text-[11px] font-bold ${
                              idx === testimonialSlide % bottomTestimonials.length
                                ? 'bg-gradient-to-r from-[#6B21A8] to-[#DB2777] text-white px-3.5 py-1.5 shadow-sm'
                                : 'bg-[#FDF7FA] text-[#5B496E] px-2.5 py-1.5 hover:bg-[#FCE7F3]'
                            }`}
                          >
                            0{idx + 1}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Previous Testimonial"
                          onClick={() =>
                            setTestimonialSlide(
                              (prev) =>
                                (prev - 1 + bottomTestimonials.length) % bottomTestimonials.length
                            )
                          }
                          className="w-9 h-9 rounded-full bg-[#FDF7FA] hover:bg-[#6B21A8] hover:text-white text-[#2E1065] flex items-center justify-center transition border border-[#FBCFE8]"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Next Testimonial"
                          onClick={() =>
                            setTestimonialSlide((prev) => (prev + 1) % bottomTestimonials.length)
                          }
                          className="w-9 h-9 rounded-full bg-[#FDF7FA] hover:bg-[#6B21A8] hover:text-white text-[#2E1065] flex items-center justify-center transition border border-[#FBCFE8]"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 8. FINAL ROUNDED ROYAL PURPLE, PINK & ORANGE CTA BANNER                   */}
      {/* ========================================================================= */}
      <section className="px-3 sm:px-6 pb-10 bg-[#FDF7FA]">
        <div className="max-w-7xl mx-auto rounded-[28px] sm:rounded-[36px] royal-mesh-bg text-white py-16 sm:py-24 px-6 sm:px-12 relative overflow-hidden shadow-royal-card border border-[#F472B6]/45 text-center">
          <div className="hidden lg:block absolute left-8 top-12 w-48 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-[#F472B6]/40 text-left -rotate-6 shadow-xl pointer-events-none">
            <div className="text-[10px] font-bold text-[#F472B6] uppercase">Verified Profile</div>
            <div className="text-sm font-bold text-white mt-1">MB100025</div>
            <div className="text-[10px] text-[#FDF7FA]/80 mt-1">Phone Protected</div>
          </div>

          <div className="hidden lg:block absolute right-8 bottom-12 w-48 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-[#FB923C]/40 text-left rotate-6 shadow-xl pointer-events-none">
            <div className="text-[10px] font-bold text-[#FB923C] uppercase">Registration Only</div>
            <div className="text-sm font-bold text-white mt-1">Zero Extra Contact Fees</div>
            <div className="text-[10px] text-[#FDF7FA]/80 mt-1">100% Transparent Plans</div>
          </div>

          <div className="max-w-2xl mx-auto space-y-6 relative z-10">
            <div className="flex justify-center">
              <RoyalCrestMark size="lg" variant="dark" />
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold font-serif tracking-tight text-white">
              Ready to find your life partner?
            </h2>
            <p className="text-sm text-[#FCE7F3] max-w-lg mx-auto leading-relaxed">
              Join verified Indian adults and families on {config.siteTitle || 'RK Marriage Bureau'} today.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={() => openLoginModal('/register/profile')}
                className="px-7 py-3.5 rounded-full bg-gradient-to-r from-[#EC4899] via-[#F43F5E] to-[#F97316] text-white hover:brightness-110 font-bold text-xs sm:text-sm shadow-gold-glow transition"
              >
                Register with Phone &amp; Password
              </button>
              <Link
                href="/membership"
                className="px-7 py-3.5 rounded-full frosted-hero-pill hover:bg-white/25 text-[#FCE7F3] border border-[#F472B6]/50 font-semibold text-xs sm:text-sm transition"
              >
                Explore Membership Plans
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
