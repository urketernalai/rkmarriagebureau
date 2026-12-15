'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import MatrimonyIdSearchBar from '@/components/MatrimonyIdSearchBar';
import { KeyRound, ShieldAlert, Sparkles, HeartHandshake, Lock, Info } from 'lucide-react';
import Link from 'next/link';

function IdSearchContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get('id') || '';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Title Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-100 border border-gold-300 text-gold-900 text-xs font-bold font-mono">
          <KeyRound className="w-3.5 h-3.5 text-gold-700" />
          <span>DIRECT LOOKUP</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-black text-maroon-950">
          Find a Registered Member by Matrimony ID
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 max-w-xl mx-auto leading-relaxed">
          Every registered member has a unique permanent Matrimony ID (e.g. <span className="font-mono font-bold text-maroon-800">MB100001</span>). Enter the ID below to view verified details.
        </p>
      </div>

      {/* Prominent Search Component */}
      <MatrimonyIdSearchBar initialValue={initialId} showInlineResults={true} />

      {/* Guidance and Privacy rules */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
        <div className="p-4 rounded-xl bg-white border border-gold-200 shadow-sm space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-maroon-900">
            <Lock className="w-4 h-4 text-maroon-700" />
            <span>Strict Phone Number Privacy</span>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            Registered mobile numbers remain hidden by default in ID search results. Phone numbers can only be unlocked under active membership rules with member consent.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-gold-200 shadow-sm space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-maroon-900">
            <Info className="w-4 h-4 text-gold-700" />
            <span>ID Format & Support</span>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            Matrimony IDs are case-insensitive (e.g., &ldquo;mb100001&rdquo; works just like &ldquo;MB100001&rdquo;). If you need help finding an ID, contact our support team.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function MatrimonyIdSearchPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-maroon-800">Loading search...</div>}>
      <IdSearchContent />
    </Suspense>
  );
}
