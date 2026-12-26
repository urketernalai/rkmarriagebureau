'use client';

import React from 'react';
import Link from 'next/link';
import { Smartphone, Award, Crown, Lock, Heart, Users } from 'lucide-react';
import { useSiteConfig } from '@/components/SiteConfigContext';

export default function HowItWorksPage() {
  const { config } = useSiteConfig();

  const steps = [
    {
      num: '01',
      title: 'Phone Number & Password Sign Up',
      desc: 'Enter your 10-digit Indian mobile number (+91), type password, and confirm password to create your account. Every subsequent login uses your password directly. Only adults aged 18 or older are eligible.',
      icon: Smartphone,
    },
    {
      num: '02',
      title: 'Profile Registration & Unique Matrimony ID',
      desc: 'Fill in your personal, educational, family, and partner preference details. Upload verified photographs. Upon submission, our transactional sequence engine assigns you a unique, permanent Matrimony ID (such as MB100001).',
      icon: Award,
    },
    {
      num: '03',
      title: 'Select a Transparent Registration Plan',
      desc: 'Choose from Basic Registration (₹4,999 — 3 months validity from registration date), Premium Registration (₹7,999 — 6 months validity from registration date), or Extended Registration (₹9,999 — 12 months validity from registration date) with full search, profile browsing, and zero extra contact fees.',
      icon: Crown,
    },
    {
      num: '04',
      title: 'Search Matches & Lookup by Matrimony ID',
      desc: 'Filter profiles by age, religion, qualification, profession, or state. Alternatively, enter a known Matrimony ID in our dedicated lookup bar. Phone numbers remain hidden for public visitors and are shown only to registered members with owner consent.',
      icon: Lock,
    },
    {
      num: '05',
      title: 'Express Interest & Request Contact Details',
      desc: 'Found a suitable profile? Send an Interest Request to the member you wish to connect with. Once your interest is submitted, the opposite person will receive your profile details and an interest notification. If they are also interested, they can accept your request and provide consent to share their contact information. Upon mutual acceptance, both members can view the approved contact details and communicate directly through phone calls to take the relationship forward.',
      icon: Heart,
    },
    {
      num: '06',
      title: 'Mutual Communication & Build Your Relationship',
      desc: "After both members accept the interest request and agree to share their contact details, they can communicate directly to understand each other's expectations, background, family values, and future goals. Families can also connect and discuss the next steps towards marriage. RK Marriage Bureau provides a transparent platform to help members and families discover suitable life partners and build meaningful relationships based on mutual understanding, trust, and consent.",
      icon: Users,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-gold-700 font-mono">
          STEP-BY-STEP GUIDE
        </span>
        <h1 className="text-3xl sm:text-5xl font-serif font-black text-maroon-950">
          {config.howItWorksTitle || `How ${config.siteTitle || 'RK Marriage Bureau'} Works`}
        </h1>
        <p className="text-sm text-gray-600 max-w-xl mx-auto">
          {config.howItWorksSubtitle || 'A dignified, secure process designed specifically for Indian brides, grooms, and families.'}
        </p>
      </div>

      <div className="space-y-6">
        {steps.map((s, idx) => (
          <div
            key={idx}
            className="bg-white rounded-3xl p-6 sm:p-8 border border-gold-200 shadow-sm flex flex-col sm:flex-row items-start gap-6 group hover:shadow-md transition"
          >
            <div className="w-14 h-14 rounded-2xl bg-maroon-800 text-gold-300 font-serif font-black text-xl flex items-center justify-center shrink-0 shadow-md">
              {s.num}
            </div>
            <div className="space-y-2 flex-1">
              <h3 className="text-lg font-bold font-serif text-maroon-950">
                {s.title}
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                {s.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-r from-maroon-900 to-maroon-950 text-white p-8 rounded-3xl text-center space-y-4">
        <h3 className="text-xl font-serif font-bold text-gold-300">
          Ready to Start Your Search?
        </h3>
        <p className="text-xs text-cream-200 max-w-md mx-auto">
          Create your verified profile in just a few minutes.
        </p>
        <div className="pt-2">
          <Link
            href="/register/profile"
            className="inline-block px-6 py-3 bg-gradient-to-r from-gold-500 to-gold-600 text-maroon-950 font-black rounded-xl text-xs shadow-gold-glow"
          >
            Register with Phone &amp; Password
          </Link>
        </div>
      </div>
    </div>
  );
}
