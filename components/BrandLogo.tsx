'use client';

import React from 'react';
import { useSiteConfig } from './SiteConfigContext';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  iconOnly?: boolean;
  className?: string;
}

/**
 * Luxury RK Royal Lotus & Gold-Foil Seal Emblem
 * Blends delicate Indian lotus geometry with a sculpted RK monogram crest.
 */
export function RoyalCrestMark({
  size = 'md',
  variant = 'light',
}: {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'dark';
}) {
  const { config } = useSiteConfig();

  const dims =
    size === 'sm'
      ? 'w-10 h-10'
      : size === 'lg'
      ? 'w-14 h-14'
      : 'w-11 h-11';

  if (config.logoImageUrl) {
    return (
      <div
        className={`${dims} rounded-2xl overflow-hidden border-2 border-[#EC4899] shadow-gold-glow bg-[#2E1065] shrink-0 flex items-center justify-center`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={config.logoImageUrl}
          alt={config.siteTitle || 'RK Marriage Bureau'}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const bgClass =
    variant === 'dark'
      ? 'bg-gradient-to-br from-[#7E22CE] via-[#4C1D95] to-[#2E1065] border-[#F472B6]/80'
      : 'bg-gradient-to-br from-[#6B21A8] via-[#4C1D95] to-[#2E1065] border-[#EC4899]/75';

  return (
    <div
      className={`${dims} relative shrink-0 flex items-center justify-center rounded-2xl border shadow-gold-glow transition-transform duration-300 group-hover:scale-105 ${bgClass}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[86%] h-[86%]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="rkGoldFoil" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FCE7F3" />
            <stop offset="50%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#FB923C" />
          </linearGradient>
        </defs>

        {/* Ornate Double Medallion */}
        <circle cx="32" cy="32" r="27" stroke="url(#rkGoldFoil)" strokeWidth="2" />
        <circle
          cx="32"
          cy="32"
          r="23"
          stroke="url(#rkGoldFoil)"
          strokeWidth="0.9"
          strokeDasharray="2.2 2"
          opacity="0.85"
        />

        {/* Delicate Lotus Crown */}
        <path
          d="M24 16C27 12.5 30 11 32 9C34 11 37 12.5 40 16C36.5 14.8 34 14.8 32 16C30 14.8 27.5 14.8 24 16Z"
          fill="url(#rkGoldFoil)"
        />

        {/* Interlocking Sacred Rings */}
        <circle cx="28.5" cy="46.5" r="3" stroke="url(#rkGoldFoil)" strokeWidth="1.3" opacity="0.9" />
        <circle cx="35.5" cy="46.5" r="3" stroke="url(#rkGoldFoil)" strokeWidth="1.3" opacity="0.9" />

        {/* Central RK Crest Monogram */}
        <text
          x="32"
          y="37.5"
          textAnchor="middle"
          fill="url(#rkGoldFoil)"
          style={{
            fontFamily: 'var(--font-cinzel), Georgia, serif',
            fontWeight: 800,
            fontSize: '18.5px',
            letterSpacing: '1px',
          }}
        >
          RK
        </text>
      </svg>
    </div>
  );
}

export default function BrandLogo({
  variant = 'light',
  size = 'md',
  iconOnly = false,
  className = '',
}: BrandLogoProps) {
  const { config } = useSiteConfig();

  const titleClass = variant === 'dark' ? 'text-[#FCE7F3]' : 'text-[#2E1065]';
  const taglineClass = variant === 'dark' ? 'text-[#FDBA74]' : 'text-[#C2410C]';

  const titleSize =
    size === 'sm'
      ? 'text-sm sm:text-base'
      : size === 'lg'
      ? 'text-xl sm:text-2xl'
      : 'text-base sm:text-lg';

  return (
    <div className={`inline-flex items-center gap-3 group ${className}`}>
      <RoyalCrestMark size={size} variant={variant} />
      {!iconOnly && (
        <div className="text-left">
          <div
            className={`font-display font-bold ${titleSize} ${titleClass} tracking-wide leading-none uppercase`}
          >
            {config.siteTitle || 'RK MARRIAGE BUREAU'}
          </div>
          <div
            className={`text-[9.5px] sm:text-[10px] ${taglineClass} tracking-[0.2em] uppercase font-semibold mt-1`}
          >
            {config.siteTagline || 'Sacred Unions • Trusted Matches'}
          </div>
        </div>
      )}
    </div>
  );
}
