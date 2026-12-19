'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, ShieldCheck, Award, Users, CheckCircle2, MapPin } from 'lucide-react';
import { useSiteConfig } from '@/components/SiteConfigContext';

export default function AboutPage() {
  const { config } = useSiteConfig();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      {/* Title */}
      <div className="text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-gold-700 font-mono">
          OUR SACRED MISSION
        </span>
        <h1 className="text-3xl sm:text-5xl font-serif font-black text-maroon-950">
          {config.aboutTitle || 'About Marriage Bureau'}
        </h1>
        <p className="text-sm text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Upholding the sacred traditions of Indian matrimony with uncompromising digital security, privacy, and genuine matchmaking integrity.
        </p>
      </div>

      {/* Philosophy Card */}
      <div className="bg-white rounded-3xl p-8 sm:p-12 border-2 border-gold-300 shadow-xl space-y-6">
        <h2 className="text-2xl font-serif font-bold text-maroon-950">
          Trusted Matrimony for Modern Indian Families
        </h2>
        <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
          {config.aboutContent || 'Founded on the core principles of mutual respect, family dignity, and authentic background verification, Marriage Bureau provides an exclusive sanctuary for eligible adults seeking life-long companionship.'}
        </p>
        <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
          Unlike ordinary portals where personal phone numbers are publicly harvested and spammed, Marriage Bureau strictly mandates phone number privacy by default. Only authorized members holding active subscriptions can access contact details under strict member consent rules.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-gray-100">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-gold-500/20 text-gold-700 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-maroon-950">100% Verified Profiles</h4>
            <p className="text-xs text-gray-500">Every single account is tied to an authenticated Indian mobile number.</p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-maroon-50 text-maroon-800 flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-maroon-950">Permanent Matrimony ID</h4>
            <p className="text-xs text-gray-500">Unique identifier enabling safe cross-family profile lookups without exposing private details.</p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-gold-500/20 text-gold-700 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-maroon-950">Family Values</h4>
            <p className="text-xs text-gray-500">Comprehensive educational, occupational, and family details for thoughtful matrimonial decisions.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
