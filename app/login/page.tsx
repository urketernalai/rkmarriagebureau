'use client';

import React, { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShieldCheck, KeyRound, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/components/AuthContext';
import { RoyalCrestMark } from '@/components/BrandLogo';
import PhonePasswordAuthForm from '@/components/PhonePasswordAuthForm';

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading } = useAuth();
  const redirect = searchParams.get('redirect') || undefined;

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'ADMIN') {
        router.replace('/admin');
      } else if (!user.profile?.isCompleted) {
        router.replace('/register/profile');
      } else {
        router.replace(redirect || '/dashboard');
      }
    }
  }, [user, loading, redirect, router]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
        {/* Left: Trust Info */}
        <div className="md:col-span-5 royal-mesh-bg text-white rounded-3xl p-7 border-2 border-[#EC4899]/50 shadow-xl flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <RoyalCrestMark size="md" variant="dark" />
            <h1 className="text-2xl sm:text-3xl font-serif font-black text-white leading-tight">
              Member Sign In &amp; Registration
            </h1>
            <p className="text-xs text-pink-100 leading-relaxed">
              First-time users: register with your +91 mobile number, password, and confirm password. Returning members: sign in with your password to enter your individual profile.
            </p>
          </div>

          <ul className="space-y-2.5 text-xs text-pink-50">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FB923C] shrink-0" />
              <span>Mobile Number + Password authentication</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FB923C] shrink-0" />
              <span>Automatic Permanent Matrimony ID (MB Series)</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FB923C] shrink-0" />
              <span>Locked phone number with password-only change option</span>
            </li>
          </ul>

          <div className="pt-4 border-t border-white/15 text-[11px] text-pink-200 flex items-center justify-between">
            <span>Bureau Staff?</span>
            <Link href="/admin" className="font-bold text-white underline flex items-center gap-1">
              <KeyRound className="w-3.5 h-3.5" />
              <span>Admin Portal Login →</span>
            </Link>
          </div>
        </div>

        {/* Right: Phone + Password Form */}
        <div className="md:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border-2 border-[#FBCFE8] shadow-royal-card flex flex-col justify-center space-y-5">
          <div className="flex items-center gap-2 text-purple-950 font-serif font-bold text-lg">
            <ShieldCheck className="w-5 h-5 text-pink-600" />
            <span>Sign In or Create Password</span>
          </div>

          <PhonePasswordAuthForm redirectAfterSuccess={redirect} />
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-purple-900 font-serif">Loading login...</div>}>
      <LoginPageContent />
    </Suspense>
  );
}
