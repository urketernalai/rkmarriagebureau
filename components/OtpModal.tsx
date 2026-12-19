'use client';

import React from 'react';
import { X } from 'lucide-react';
import { useAuth } from './AuthContext';
import { RoyalCrestMark } from './BrandLogo';
import PhonePasswordAuthForm from './PhonePasswordAuthForm';

export default function OtpModal() {
  const { isLoginModalOpen, closeLoginModal } = useAuth();

  if (!isLoginModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gold-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="royal-mesh-bg p-6 text-white text-center relative">
          <button
            type="button"
            onClick={closeLoginModal}
            className="absolute top-4 right-4 text-white/80 hover:text-white p-1.5 rounded-full hover:bg-white/15 transition"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex justify-center mb-2">
            <RoyalCrestMark size="md" variant="dark" />
          </div>
          <h3 className="text-xl font-bold font-serif text-[#FCE7F3] tracking-tight">
            Member Sign In &amp; Registration
          </h3>
          <p className="text-xs text-[#FDF7FA]/85 mt-1">
            Enter your +91 mobile number and password (create password &amp; confirm password on first registration)
          </p>
        </div>

        <div className="p-6">
          <PhonePasswordAuthForm />
        </div>
      </div>
    </div>
  );
}
