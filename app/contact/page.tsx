'use client';

import React, { useState } from 'react';
import { Phone, Mail, MapPin, MessageSquare, CheckCircle2, Clock } from 'lucide-react';
import { useSiteConfig } from '@/components/SiteConfigContext';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const { config } = useSiteConfig();

  const primaryPhone = config.supportPhone || '+91 89777 18577';
  const whatsappPhone = config.whatsappNumber || '+91 89777 18577';
  const cleanWaDigits = whatsappPhone.replace(/\D/g, '');
  const helplinePhone = config.helplinePhone || '+91 89777 18577';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-gold-700 font-mono">
          GET IN TOUCH
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-black text-maroon-950">
          {config.contactTitle || 'Contact Us & Bureau Help Desk'}
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 max-w-lg mx-auto">
          {config.contactSubtitle ||
            'Our dedicated relationship managers and verification team are available to assist you.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Contact info cards */}
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-2xl border-2 border-gold-300 shadow-sm space-y-2.5">
            <div className="flex items-center gap-2 text-maroon-900 font-bold text-sm">
              <Phone className="w-4 h-4 text-gold-600" />
              <span>Official Bureau Contact &amp; Admin Desk</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`tel:${primaryPhone.replace(/\s+/g, '')}`}
                className="text-base font-mono font-black text-maroon-900 hover:text-maroon-700 underline decoration-gold-400"
              >
                {primaryPhone}
              </a>
              <a
                href={`https://wa.me/${cleanWaDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-50 border border-green-300 text-green-800 text-[11px] font-bold hover:bg-green-100 transition"
              >
                <MessageSquare className="w-3 h-3" />
                <span>WhatsApp Support</span>
              </a>
            </div>
            {helplinePhone !== primaryPhone && (
              <p className="text-xs font-mono font-semibold text-gray-700">
                Alternate Helpline: {helplinePhone}
              </p>
            )}
            <p className="text-xs text-gray-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-gold-600" />
              <span>{config.officeHours}</span>
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gold-200 shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-maroon-900 font-bold text-sm">
              <Mail className="w-4 h-4 text-gold-600" />
              <span>Email Support</span>
            </div>
            <a
              href={`mailto:${config.supportEmail}`}
              className="text-sm font-bold text-gray-900 hover:text-maroon-800 block"
            >
              {config.supportEmail}
            </a>
            <p className="text-xs text-gray-500">We respond to verified inquiries within 24 hours.</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gold-200 shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-maroon-900 font-bold text-sm">
              <MapPin className="w-4 h-4 text-gold-600" />
              <span>Headquarters &amp; Location</span>
            </div>
            <p className="text-xs text-gray-700 leading-relaxed">
              {config.officeAddress}
            </p>
            <p className="text-[11px] text-gray-500 font-medium">
              {[config.city, config.state, config.pincode, config.country].filter(Boolean).join(', ')}
            </p>
            {config.mapLocationUrl && (
              <a
                href={config.mapLocationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-xs font-bold text-maroon-800 underline pt-1"
              >
                Open Location in Google Maps →
              </a>
            )}
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-gold-300 shadow-lg space-y-4">
          <h3 className="font-serif font-bold text-base text-maroon-950">
            Send an Inquiry
          </h3>
          {submitted ? (
            <div className="p-4 bg-green-50 border border-green-200 text-green-900 rounded-xl text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
              <span>
                Your inquiry has been received. You may also call/WhatsApp us directly at {primaryPhone}.
              </span>
            </div>
          ) : (
            <form
              className="space-y-3 text-xs"
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
            >
              <div>
                <label className="block font-bold text-gray-700 mb-1">Your Name</label>
                <input type="text" required placeholder="Full Name" className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50" />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Mobile Number</label>
                <input type="tel" required placeholder="+91 89777 18577" className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50" />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Matrimony ID (If registered)</label>
                <input type="text" placeholder="e.g. MB100025" className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50 uppercase" />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Message</label>
                <textarea rows={3} required placeholder="How can our relationship managers assist you?" className="w-full p-2.5 rounded-xl border border-gray-300 bg-cream-50" />
              </div>
              <button type="submit" className="w-full py-3 bg-maroon-800 text-white font-bold rounded-xl shadow hover:bg-maroon-700 transition">
                Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
