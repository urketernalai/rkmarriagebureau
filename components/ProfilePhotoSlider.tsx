'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Lock, User } from 'lucide-react';

interface ProfilePhotoSliderProps {
  photos: Array<string | { photoUrl?: string | null }>;
  alt: string;
  aspectClass?: string;
  autoSlide?: boolean;
  intervalMs?: number;
  showCounter?: boolean;
  showThumbnails?: boolean;
  emptyIcon?: 'lock' | 'user';
  emptyLabel?: string;
  className?: string;
}

export function normalizePhotoUrls(
  photos: Array<string | { photoUrl?: string | null }> | null | undefined
): string[] {
  if (!Array.isArray(photos)) return [];
  return photos
    .map((item) => (typeof item === 'string' ? item : item?.photoUrl || ''))
    .map((u) => (u || '').trim())
    .filter(Boolean)
    .slice(0, 2);
}

export default function ProfilePhotoSlider({
  photos,
  alt,
  aspectClass = 'aspect-[4/5]',
  autoSlide = true,
  intervalMs = 3500,
  showCounter = true,
  showThumbnails = false,
  emptyIcon = 'user',
  emptyLabel = 'Photo Protected',
  className = '',
}: ProfilePhotoSliderProps) {
  const urls = normalizePhotoUrls(photos);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (activeIndex >= urls.length) {
      setActiveIndex(0);
    }
  }, [urls.length, activeIndex]);

  useEffect(() => {
    if (!autoSlide || paused || urls.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % urls.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [autoSlide, paused, urls.length, intervalMs]);

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (urls.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + urls.length) % urls.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (urls.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % urls.length);
  };

  const handleDotClick = (e: React.MouseEvent, idx: number) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveIndex(idx);
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className={`relative ${aspectClass} overflow-hidden bg-cream-100 select-none group`}
      >
        {urls.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-maroon-800">
            {emptyIcon === 'lock' ? (
              <Lock className="w-8 h-8 mb-1 text-[#EC4899]" />
            ) : (
              <User className="w-12 h-12 stroke-1" />
            )}
            <span className="text-[11px] font-medium mt-1">{emptyLabel}</span>
          </div>
        ) : (
          <>
            {/* Sliding track: slides photos one by one smoothly */}
            <div
              className="flex w-full h-full transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${activeIndex * 100}%)` }}
            >
              {urls.map((src, idx) => (
                <div key={idx} className="w-full h-full shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`${alt} - Photo ${idx + 1}`}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              ))}
            </div>

            {/* Prev / Next arrows + Dots + Counter when > 1 photo */}
            {urls.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous photo"
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/50 hover:bg-[#6B21A8] text-white flex items-center justify-center transition shadow backdrop-blur-sm"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next photo"
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/50 hover:bg-[#6B21A8] text-white flex items-center justify-center transition shadow backdrop-blur-sm"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                {showCounter && (
                  <div className="absolute bottom-2.5 left-2.5 z-10 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-sm text-white font-mono text-[10px] font-bold">
                    {activeIndex + 1} / {urls.length}
                  </div>
                )}

                <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 bg-black/40 backdrop-blur-sm px-2 py-1 rounded-full">
                  {urls.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`View photo ${idx + 1}`}
                      onClick={(e) => handleDotClick(e, idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === activeIndex
                          ? 'w-4 bg-gradient-to-r from-[#EC4899] to-[#F97316]'
                          : 'w-1.5 bg-white/60 hover:bg-white'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* Optional Interactive Thumbnails */}
      {showThumbnails && urls.length > 1 && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {urls.map((src, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition shadow-sm ${
                idx === activeIndex
                  ? 'border-[#DB2777] ring-2 ring-pink-300'
                  : 'border-gold-300 opacity-75 hover:opacity-100'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`${alt} thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
              <span className="absolute bottom-0 inset-x-0 bg-black/55 text-white text-[9px] font-bold text-center py-0.5">
                {idx === 0 ? 'Photo 1' : 'Photo 2'}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
