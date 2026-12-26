'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck, Phone, Mail, MapPin, KeyRound, MessageCircle } from 'lucide-react';
import { useSiteConfig } from './SiteConfigContext';
import BrandLogo from './BrandLogo';

export default function Footer() {
  const pathname = usePathname();
  const { config } = useSiteConfig();

  if (pathname?.startsWith('/instagram-automation')) {
    return null;
  }

  return (
    <footer className="bg-gradient-to-b from-[#4C1D95] via-[#2E1065] to-[#1A063D] text-[#FDF7FA] pt-16 pb-10 border-t-4 border-[#EC4899]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#EC4899]/25">
          {/* Column 1: Brand & Philosophy */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <BrandLogo variant="dark" size="md" />
            </Link>
            <p className="text-xs text-[#FDF7FA]/75 leading-relaxed">
              {config.footerAboutText ||
                "India's premier matrimonial bureau bringing together eligible singles and families through verified profiles, respectful traditions, and state-of-the-art contact privacy."}
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EC4899]/20 border border-[#F472B6]/45 text-[11px] font-semibold text-[#FCE7F3]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#FB923C]" />
              <span>100% Verified Indian Profiles</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-xs font-display font-bold uppercase tracking-[0.18em] text-[#FB923C] mb-4">
              Explore Matches
            </h4>
            <ul className="space-y-2.5 text-xs text-[#FDF7FA]/75">
              <li>
                <Link href="/search" className="hover:text-[#FCE7F3] transition">
                  Advanced Match Search
                </Link>
              </li>
              <li>
                <Link href="/search/id" className="hover:text-[#FCE7F3] transition inline-flex items-center gap-1.5 text-[#F472B6] font-semibold">
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Search by Matrimony ID</span>
                </Link>
              </li>
              <li>
                <Link href="/membership" className="hover:text-[#FCE7F3] transition">
                  Membership Plans &amp; Pricing
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-[#FCE7F3] transition">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#FCE7F3] transition">
                  About {config.siteTitle || 'RK Marriage Bureau'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Policies & Compliance */}
          <div>
            <h4 className="text-xs font-display font-bold uppercase tracking-[0.18em] text-[#FB923C] mb-4">
              Policies &amp; Privacy
            </h4>
            <ul className="space-y-2.5 text-xs text-[#FDF7FA]/75">
              <li>
                <Link href="/privacy-policy" className="hover:text-[#FCE7F3] transition">
                  Privacy Policy &amp; Data Security
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#FCE7F3] transition">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-[#FCE7F3] transition">
                  Refund &amp; Cancellation Policy
                </Link>
              </li>
              <li className="pt-1 text-[11px] text-[#FDF7FA]/60 leading-relaxed">
                • Phone numbers hidden by default<br />
                • Adult verification (18+ only)<br />
                • Consent-based contact sharing
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Headquarters */}
          <div>
            <h4 className="text-xs font-display font-bold uppercase tracking-[0.18em] text-[#FB923C] mb-4">
              Bureau Support
            </h4>
            <ul className="space-y-3 text-xs text-[#FDF7FA]/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F472B6] shrink-0 mt-0.5" />
                <span>{config.officeAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#FB923C] shrink-0" />
                <div className="space-y-0.5">
                  <div>{config.supportPhone || '+91 89777 18577'}</div>
                  {config.helplinePhone && config.helplinePhone !== config.supportPhone && (
                    <div className="text-[11px] text-[#FDF7FA]/60">Helpline: {config.helplinePhone}</div>
                  )}
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                <a
                  href={`https://wa.me/${(() => {
                    const digits = (config.whatsappNumber || '+918977718577').replace(/\D/g, '') || '918977718577';
                    return digits.length === 10 ? `91${digits}` : digits;
                  })()}?text=${encodeURIComponent('Namaste RK Marriage Bureau! I need assistance with my matrimony profile.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#86EFAC] hover:text-white underline underline-offset-4 transition font-semibold"
                >
                  WhatsApp: {config.whatsappNumber || '+91 89777 18577'}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#F472B6] shrink-0" />
                <span>{config.supportEmail}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#FDF7FA]/65 gap-3">
          <p>© {new Date().getFullYear()} {config.siteTitle || 'RK Marriage Bureau'}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy-policy" className="hover:text-[#FCE7F3] transition">Privacy</Link>
            <Link href="/terms" className="hover:text-[#FCE7F3] transition">Terms</Link>
            <Link href="/refund-policy" className="hover:text-[#FCE7F3] transition">Refunds</Link>
            <Link href="/contact" className="hover:text-[#FCE7F3] transition">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
