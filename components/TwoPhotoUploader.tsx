'use client';

import React, { useState } from 'react';
import { UploadCloud, X, CheckCircle2, Camera, AlertCircle } from 'lucide-react';
import { readAndCompressProfilePhoto } from '@/lib/imageUpload';
import ProfilePhotoSlider from './ProfilePhotoSlider';

interface TwoPhotoUploaderProps {
  primaryPhoto: string;
  optionalPhoto: string;
  onChange: (primary: string, optional: string) => void;
  onError?: (msg: string | null) => void;
}

export default function TwoPhotoUploader({
  primaryPhoto,
  optionalPhoto,
  onChange,
  onError,
}: TwoPhotoUploaderProps) {
  const [processingSlot, setProcessingSlot] = useState<1 | 2 | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleFileChange = async (slot: 1 | 2, file: File | undefined) => {
    if (!file) return;
    setProcessingSlot(slot);
    setLocalError(null);
    onError?.(null);
    try {
      const compressed = await readAndCompressProfilePhoto(file);
      if (slot === 1) {
        onChange(compressed, optionalPhoto);
      } else {
        onChange(primaryPhoto, compressed);
      }
    } catch (err: any) {
      const msg = err?.message || 'Failed to upload photograph.';
      setLocalError(msg);
      onError?.(msg);
    } finally {
      setProcessingSlot(null);
    }
  };

  const uploadedList = [primaryPhoto, optionalPhoto].filter(Boolean);

  return (
    <div className="space-y-6">
      {localError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{localError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Two Dedicated Upload Slots */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* SLOT 1: COMPULSORY PRIMARY PHOTO */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-maroon-950">
                Photo 1 (Primary) <span className="text-red-600">*</span>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold">
                Compulsory
              </span>
            </div>

            {primaryPhoto ? (
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border-2 border-maroon-700 bg-cream-100 shadow-sm group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={primaryPhoto} alt="Primary Photo 1" className="w-full h-full object-cover" />
                <span className="absolute top-2 left-2 bg-maroon-900/90 text-gold-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-green-400" />
                  <span>Photo 1 • Compulsory</span>
                </span>
                <div className="absolute bottom-2 inset-x-2 flex items-center gap-2">
                  <label className="flex-1 py-1.5 px-2 bg-white/95 hover:bg-white text-maroon-950 text-[11px] font-bold rounded-lg text-center cursor-pointer shadow transition">
                    Change Photo
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        handleFileChange(1, e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => onChange('', optionalPhoto)}
                    className="p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow transition"
                    title="Remove Photo 1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <label className="aspect-[3/4] rounded-2xl border-2 border-dashed border-maroon-400 bg-cream-50 hover:bg-cream-100 flex flex-col items-center justify-center cursor-pointer p-4 text-center transition">
                <UploadCloud className="w-9 h-9 text-maroon-800 mb-2" />
                <span className="text-xs font-bold text-maroon-950">
                  {processingSlot === 1 ? 'Uploading Photo 1...' : 'Upload Photo 1 *'}
                </span>
                <span className="text-[10px] text-red-700 font-semibold mt-1">
                  Compulsory Primary Photo
                </span>
                <span className="text-[10px] text-gray-500 mt-1">JPG, PNG or WebP</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    handleFileChange(1, e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
            )}
          </div>

          {/* SLOT 2: OPTIONAL SECOND PHOTO */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-maroon-950">Photo 2</span>
              <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-800 border border-purple-200 text-[10px] font-bold">
                Optional
              </span>
            </div>

            {optionalPhoto ? (
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border-2 border-pink-400 bg-cream-100 shadow-sm group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={optionalPhoto} alt="Optional Photo 2" className="w-full h-full object-cover" />
                <span className="absolute top-2 left-2 bg-purple-900/90 text-pink-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-green-400" />
                  <span>Photo 2 • Optional</span>
                </span>
                <div className="absolute bottom-2 inset-x-2 flex items-center gap-2">
                  <label className="flex-1 py-1.5 px-2 bg-white/95 hover:bg-white text-maroon-950 text-[11px] font-bold rounded-lg text-center cursor-pointer shadow transition">
                    Change Photo
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        handleFileChange(2, e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => onChange(primaryPhoto, '')}
                    className="p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow transition"
                    title="Remove Photo 2"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <label className="aspect-[3/4] rounded-2xl border-2 border-dashed border-pink-300 bg-cream-50 hover:bg-cream-100 flex flex-col items-center justify-center cursor-pointer p-4 text-center transition">
                <Camera className="w-9 h-9 text-pink-600 mb-2" />
                <span className="text-xs font-bold text-purple-950">
                  {processingSlot === 2 ? 'Uploading Photo 2...' : 'Add Photo 2'}
                </span>
                <span className="text-[10px] text-purple-700 font-semibold mt-1">
                  Optional Second Photo
                </span>
                <span className="text-[10px] text-gray-500 mt-1">JPG, PNG or WebP</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    handleFileChange(2, e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
            )}
          </div>
        </div>

        {/* Right: Live One-by-One Sliding Preview */}
        <div className="lg:col-span-5 bg-cream-50 p-4 rounded-2xl border border-gold-200 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-maroon-950">
              Live Sliding Preview ({uploadedList.length}/2)
            </span>
            <span className="text-[10px] font-mono font-bold text-purple-800 bg-purple-100 px-2 py-0.5 rounded-full">
              {uploadedList.length > 1 ? 'Sliding 1 by 1' : 'Single Photo'}
            </span>
          </div>

          <ProfilePhotoSlider
            photos={uploadedList}
            alt="Profile Preview"
            aspectClass="aspect-[3/4] rounded-xl border border-gold-300"
            showThumbnails={true}
            emptyLabel="Upload Photo 1 to preview"
          />

          <p className="text-[11px] text-gray-600 leading-relaxed">
            When 2 photos are uploaded, members view them sliding one by one smoothly on profile cards and full profile pages.
          </p>
        </div>
      </div>
    </div>
  );
}
