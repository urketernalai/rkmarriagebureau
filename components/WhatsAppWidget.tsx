'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { X, Send, ChevronRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { useSiteConfig } from './SiteConfigContext';
import { useAuth } from './AuthContext';
import { buildMatrimonyIdWhatsAppUrl } from '@/lib/whatsapp';

interface FixedFaqOption {
  id: string;
  question: string;
  answer: string;
}

export default function WhatsAppWidget() {
  const pathname = usePathname();
  const { config } = useSiteConfig();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [selectedFaqId, setSelectedFaqId] = useState<string>('login');
  const [customMessage, setCustomMessage] = useState('');
  const [plansData, setPlansData] = useState<any | null>(null);

  useEffect(() => {
    if (!open || plansData) return;
    fetch('/api/membership/plans')
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setPlansData(d);
      })
      .catch(() => {});
  }, [open, plansData]);

  if (pathname?.startsWith('/instagram-automation')) {
    return null;
  }

  const rawWa = config.whatsappNumber || '+91 89777 18577';
  const digits = rawWa.replace(/\D/g, '');
  const waTarget = digits.length === 10 ? `91${digits}` : digits || '918977718577';

  const basicPlan = plansData?.plans?.find((p: any) => p.id === 'basic');
  const premiumPlan = plansData?.plans?.find((p: any) => p.id === 'premium');
  const extendedPlan = plansData?.plans?.find((p: any) => p.id === 'extended');
  const unlockDays = basicPlan?.contactUnlockDays || 30;

  const fixedFaqs: FixedFaqOption[] = [
    {
      id: 'login',
      question: 'How to Login & Register?',
      answer:
        'Click "Login" or "Register" in the top bar, enter your 10-digit Indian mobile number (+91), and verify via OTP. Complete the 7-step Matrimony Registration Form to receive your permanent Matrimony ID (e.g., MB100025), then send your generated ID directly to our WhatsApp desk (+91 89777 18577)!',
    },
    {
      id: 'pricing',
      question: 'What are Pricing Details?',
      answer: `• Basic Plan: ₹${(basicPlan?.finalPrice ?? 4999).toLocaleString('en-IN')} (2 Months) — Contact Unlock ₹${basicPlan?.contactUnlockPrice ?? 100} valid for ${unlockDays} days.\n• Premium Plan: ₹${(premiumPlan?.finalPrice ?? 7999).toLocaleString('en-IN')} (6 Months) — Contact Unlock ₹${premiumPlan?.contactUnlockPrice ?? 50} valid for ${premiumPlan?.contactUnlockDays ?? 30} days.\n• Extended Plan: ₹${(extendedPlan?.finalPrice ?? 9999).toLocaleString('en-IN')} (12 Months) — 100% FREE Contact Unlocks!`,
    },
    {
      id: 'specialisation',
      question: 'What is Your Specialisation?',
      answer:
        'RK Marriage Bureau specialises in 100% Mobile OTP verified Indian adult (18+) profiles, permanent sequential Matrimony IDs, strict default phone privacy, and dedicated family verification support across India.',
    },
    {
      id: 'payment',
      question: 'How Payment & Contact Unlock Works?',
      answer: `All payments are securely processed via Razorpay (UPI, Google Pay, PhonePe, Paytm, Debit/Credit Cards, Netbanking). Contact unlocking is NOT per profile — once you recharge the Contact Unlock fee (₹${basicPlan?.contactUnlockPrice ?? 100} Basic / ₹${premiumPlan?.contactUnlockPrice ?? 50} Premium), your Contact Unlock Pass stays valid for ${unlockDays} days across eligible consented contacts!`,
    },
    {
      id: 'send-id',
      question: 'Send My Generated Matrimony ID',
      answer: user?.profile?.matrimonyId
        ? `Your Matrimony ID is ${user.profile.matrimonyId}. Click "Send on WhatsApp" below to message your ID directly to ${rawWa} for verification assistance.`
        : `After submitting your profile, you receive a unique MB ID. Send it directly on WhatsApp to ${rawWa} to verify your profile quickly.`,
    },
  ];

  const activeFaq = fixedFaqs.find((f) => f.id === selectedFaqId) || fixedFaqs[0];

  const handleOpenWhatsApp = () => {
    const idNote = user?.profile?.matrimonyId
      ? ` (Matrimony ID: ${user.profile.matrimonyId})`
      : '';
    const text =
      customMessage.trim() ||
      `Namaste RK Marriage Bureau${idNote}! I have a question regarding "${activeFaq.question}".`;

    const url =
      selectedFaqId === 'send-id' && user?.profile?.matrimonyId && !customMessage.trim()
        ? buildMatrimonyIdWhatsAppUrl(rawWa, {
            matrimonyId: user.profile.matrimonyId,
            fullName: user.profile.fullName,
            phoneNumber: user.phoneNumber,
            city: user.profile.city,
            state: user.profile.state,
          })
        : `https://wa.me/${waTarget}?text=${encodeURIComponent(text)}`;

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="w-[340px] sm:w-[375px] bg-white rounded-3xl shadow-2xl border-2 border-[#25D366]/50 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* WhatsApp Header */}
          <div className="bg-gradient-to-r from-[#075E54] via-[#128C7E] to-[#25D366] text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-white text-[#128C7E] flex items-center justify-center shadow">
                <svg viewBox="0 0 32 32" className="w-6 h-6 fill-current" aria-hidden="true">
                  <path d="M16.004 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.255.59 4.455 1.71 6.395L3.2 28.8l6.58-1.69A12.74 12.74 0 0 0 16.004 28.8c7.07 0 12.8-5.73 12.8-12.8s-5.73-12.8-12.8-12.8zm7.46 18.08c-.315.885-1.835 1.695-2.54 1.8-.65.095-1.475.135-2.38-.15-.55-.175-1.255-.41-2.16-.8-3.8-1.64-6.28-5.475-6.47-5.73-.19-.255-1.545-2.055-1.545-3.92s.975-2.78 1.32-3.16c.345-.38.75-.475 1-.475s.5.005.72.015c.23.01.54-.085.845.645.315.755 1.07 2.615 1.165 2.805.095.19.16.41.03.665s-.19.41-.38.63c-.19.22-.4.49-.57.66-.19.19-.39.395-.165.775.22.38.985 1.625 2.115 2.63 1.455 1.295 2.68 1.695 3.06 1.885.38.19.6.16.82-.095.22-.255.945-1.105 1.195-1.485.255-.38.505-.315.85-.19.345.125 2.205 1.04 2.585 1.23.38.19.63.285.725.44.095.16.095.92-.22 1.805z" />
                </svg>
              </div>
              <div>
                <div className="font-bold text-sm leading-tight">
                  {config.siteTitle || 'RK Marriage Bureau'} WhatsApp
                </div>
                <div className="text-[11px] text-green-100 font-mono">{rawWa}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/20 text-white"
              aria-label="Close WhatsApp Assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3 bg-[#FDF7FA] max-h-[430px] overflow-y-auto">
            <div className="text-[11px] font-bold uppercase tracking-wider text-purple-900 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-pink-600" />
              <span>Quick Questions &amp; Instant Answers</span>
            </div>

            {/* Fixed Questions Pills */}
            <div className="flex flex-wrap gap-1.5">
              {fixedFaqs.map((faq) => (
                <button
                  key={faq.id}
                  type="button"
                  onClick={() => setSelectedFaqId(faq.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition text-left ${
                    selectedFaqId === faq.id
                      ? 'bg-gradient-to-r from-purple-700 via-pink-600 to-orange-500 text-white shadow-sm'
                      : 'bg-white text-purple-950 border border-pink-200 hover:bg-pink-50'
                  }`}
                >
                  {faq.question}
                </button>
              ))}
            </div>

            {/* Instant Answer Bubble */}
            <div className="bg-white rounded-2xl p-3.5 border border-pink-200 shadow-sm space-y-1.5">
              <div className="text-xs font-bold text-purple-950 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#128C7E] shrink-0" />
                <span>{activeFaq.question}</span>
              </div>
              <p className="text-xs text-gray-700 whitespace-pre-line leading-relaxed">
                {activeFaq.answer}
              </p>
            </div>

            {/* Custom WhatsApp Message Box */}
            <div className="space-y-2 pt-1">
              <textarea
                rows={2}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder={`Type your message or Matrimony ID to send on WhatsApp (${rawWa})...`}
                className="w-full p-2.5 rounded-xl border border-pink-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#25D366]"
              />
              <button
                type="button"
                onClick={handleOpenWhatsApp}
                className="w-full py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#1EBE5B] text-white font-bold text-xs shadow-md flex items-center justify-center gap-2 transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Message Website on WhatsApp ({rawWa})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating WhatsApp Logo Trigger */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Open WhatsApp Help & Quick Answers"
        className="group flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1EBE5B] text-white pl-3.5 pr-4 py-3 rounded-full shadow-2xl border-2 border-white transition transform hover:scale-105"
      >
        <svg viewBox="0 0 32 32" className="w-7 h-7 fill-current shrink-0" aria-hidden="true">
          <path d="M16.004 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.255.59 4.455 1.71 6.395L3.2 28.8l6.58-1.69A12.74 12.74 0 0 0 16.004 28.8c7.07 0 12.8-5.73 12.8-12.8s-5.73-12.8-12.8-12.8zm7.46 18.08c-.315.885-1.835 1.695-2.54 1.8-.65.095-1.475.135-2.38-.15-.55-.175-1.255-.41-2.16-.8-3.8-1.64-6.28-5.475-6.47-5.73-.19-.255-1.545-2.055-1.545-3.92s.975-2.78 1.32-3.16c.345-.38.75-.475 1-.475s.5.005.72.015c.23.01.54-.085.845.645.315.755 1.07 2.615 1.165 2.805.095.19.16.41.03.665s-.19.41-.38.63c-.19.22-.4.49-.57.66-.19.19-.39.395-.165.775.22.38.985 1.625 2.115 2.63 1.455 1.295 2.68 1.695 3.06 1.885.38.19.6.16.82-.095.22-.255.945-1.105 1.195-1.485.255-.38.505-.315.85-.19.345.125 2.205 1.04 2.585 1.23.38.19.63.285.725.44.095.16.095.92-.22 1.805z" />
        </svg>
        <div className="hidden sm:block text-left leading-tight">
          <div className="text-[11px] font-black uppercase tracking-wider">WhatsApp Help</div>
          <div className="text-[10px] text-green-50 font-semibold">FAQs &amp; Instant Chat</div>
        </div>
      </button>
    </div>
  );
}
