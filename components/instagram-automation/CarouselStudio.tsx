'use client';

import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Sparkles,
  Send,
  Save,
  Download,
  Palette,
  Edit3,
  ExternalLink,
} from 'lucide-react';
import {
  CarouselSlideData,
  THEME_PRESETS,
  ThemePresetKey,
} from '@/lib/instagram/types';

export interface PostViewModel {
  id: string;
  rank: number;
  batchDate: string;
  themePreset: ThemePresetKey;
  slides: CarouselSlideData[];
  imageUrls: string[];
  caption: string;
  hashtags: string;
  scheduledFor: string;
  publishedAt: string | null;
  publishStatus: string;
  publishChannel: string;
  externalPostId: string | null;
  errorMessage: string | null;
  newsItem: {
    id: string;
    title: string;
    company: string;
    topic: string;
    source: string;
    sourceUrl: string;
    totalScore: number;
    viralScore: number;
    usefulnessScore: number;
    engagementScore: number;
    innovationScore: number;
  };
  analytics?: {
    likes: number;
    comments: number;
    shares: number;
    saves: number;
    reach: number;
    impressions: number;
    engagementRate: number;
    viralPerformance: number;
  } | null;
}

interface CarouselStudioProps {
  posts: PostViewModel[];
  brandName: string;
  instagramHandle: string;
  onRefresh: () => Promise<void>;
}

export default function CarouselStudio({
  posts,
  brandName,
  instagramHandle,
  onRefresh,
}: CarouselStudioProps) {
  const [selectedPostIdx, setSelectedPostIdx] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishingId, setPublishingId] = useState<string | null>(null);

  const activePost = posts[selectedPostIdx];
  const [draftCaption, setDraftCaption] = useState('');
  const [draftHashtags, setDraftHashtags] = useState('');
  const [draftTheme, setDraftTheme] = useState<ThemePresetKey>('CYBER_OBSIDIAN');
  const [draftSlides, setDraftSlides] = useState<CarouselSlideData[]>([]);

  React.useEffect(() => {
    if (activePost) {
      setDraftCaption(activePost.caption);
      setDraftHashtags(activePost.hashtags);
      setDraftTheme(activePost.themePreset);
      setDraftSlides(activePost.slides || []);
      setSlideIdx(0);
      setEditing(false);
    }
  }, [activePost?.id]);

  if (!posts.length || !activePost) {
    return (
      <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-12 text-center backdrop-blur-xl">
        <Sparkles className="mx-auto mb-3 h-10 w-10 text-cyan-400" />
        <h3 className="text-lg font-bold text-white">No Carousels Generated Yet Today</h3>
        <p className="mt-1 text-sm text-slate-400">
          Run the 8:00 AM Research + 8:15 AM Generate pipeline from the Command Center to create today&apos;s Top 5 viral carousels.
        </p>
      </div>
    );
  }

  const currentSlides = editing ? draftSlides : activePost.slides;
  const currentSlide = currentSlides[slideIdx] || currentSlides[0];
  const currentTheme = THEME_PRESETS[editing ? draftTheme : activePost.themePreset] || THEME_PRESETS.CYBER_OBSIDIAN;
  const activeImageUrl = activePost.imageUrls?.[slideIdx];

  const handleCopyCaption = async () => {
    await navigator.clipboard.writeText(activePost.caption);
    setCopiedId(activePost.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveEdits = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/instagram-automation/posts/${activePost.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caption: draftCaption,
          hashtags: draftHashtags,
          themePreset: draftTheme,
          slides: draftSlides,
        }),
      });
      if (res.ok) {
        setEditing(false);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePublishSingle = async () => {
    setPublishingId(activePost.id);
    try {
      await fetch(`/api/instagram-automation/posts/${activePost.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      await onRefresh();
    } finally {
      setPublishingId(null);
    }
  };

  const updateSlideField = (
    field: 'headline' | 'subheadline' | 'eyebrow',
    value: string
  ) => {
    setDraftSlides((prev) =>
      prev.map((s, idx) => (idx === slideIdx ? { ...s, [field]: value } : s))
    );
  };

  return (
    <div className="space-y-6">
      {/* Top 5 Post Selector Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {posts.map((post, idx) => {
          const active = idx === selectedPostIdx;
          return (
            <button
              key={post.id}
              onClick={() => setSelectedPostIdx(idx)}
              className={`group rounded-2xl border p-3.5 text-left transition-all ${
                active
                  ? 'border-cyan-400/70 bg-cyan-500/10 shadow-[0_0_24px_rgba(34,211,238,0.18)]'
                  : 'border-white/10 bg-slate-900/60 hover:border-white/25 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
                <span className="text-cyan-400">Rank #{post.rank}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    post.publishStatus === 'PUBLISHED'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : post.publishStatus === 'SCHEDULED'
                      ? 'bg-violet-500/20 text-violet-300'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {post.publishStatus}
                </span>
              </div>
              <div className="mt-1.5 line-clamp-2 text-xs font-semibold text-white">
                {post.newsItem.title}
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                <span>{post.newsItem.company}</span>
                <span className="font-mono text-cyan-300">
                  {post.newsItem.totalScore.toFixed(1)}/100
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Studio Split: Interactive 4:5 Carousel Preview + Copy & Design Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Instagram Phone Frame Carousel Preview */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-5 shadow-2xl backdrop-blur-xl">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-400 to-violet-500 text-xs font-black text-slate-950">
                  AI
                </div>
                <div>
                  <div className="text-xs font-bold text-white">{instagramHandle}</div>
                  <div className="text-[10px] text-slate-400">
                    {brandName} • Slide {slideIdx + 1} of 5
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {activeImageUrl && (
                  <a
                    href={activeImageUrl}
                    download={`rank-${activePost.rank}-slide-${slideIdx + 1}`}
                    className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                    title="Download rendered slide"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                )}
                <a
                  href={activePost.newsItem.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                  title="Open news source"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* 4:5 Aspect Ratio Slide Canvas */}
            <div
              className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/15 shadow-2xl"
              style={{
                background: `linear-gradient(145deg, ${currentTheme.bgStart}, ${currentTheme.bgEnd})`,
              }}
            >
              {activeImageUrl && !editing ? (
                <img
                  src={activeImageUrl}
                  alt={`Slide ${slideIdx + 1}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                /* Live Interactive Preview when editing or before 8:45 render */
                <div className="relative flex h-full flex-col justify-between p-6">
                  <div
                    className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-3xl"
                    style={{ background: currentTheme.glowColor }}
                  />
                  <div className="relative z-10 flex items-center justify-between">
                    <span
                      className="rounded-full border px-3 py-1 text-[10px] font-extrabold tracking-widest"
                      style={{
                        background: currentTheme.badgeBg,
                        borderColor: currentTheme.borderColor,
                        color: currentTheme.accentPrimary,
                      }}
                    >
                      {currentSlide?.eyebrow}
                    </span>
                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white">
                      0{slideIdx + 1} / 05
                    </span>
                  </div>

                  <div className="relative z-10 my-auto space-y-3">
                    <h2 className="text-2xl font-black leading-tight tracking-tight text-white">
                      {currentSlide?.headline}
                    </h2>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {currentSlide?.subheadline}
                    </p>
                    <div className="space-y-2 pt-2">
                      {(currentSlide?.bullets || []).map((b, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2.5 rounded-xl border p-2.5 text-xs text-slate-100"
                          style={{
                            background: currentTheme.cardBg,
                            borderColor: currentTheme.borderColor,
                          }}
                        >
                          <span
                            className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                            style={{
                              background: currentTheme.badgeBg,
                              color: currentTheme.accentPrimary,
                            }}
                          >
                            0{i + 1}
                          </span>
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center justify-between pt-2">
                    <div className="flex gap-1.5">
                      {[0, 1, 2, 3, 4].map((dot) => (
                        <span
                          key={dot}
                          className="h-1.5 w-6 rounded-full"
                          style={{
                            background:
                              dot <= slideIdx
                                ? currentTheme.accentPrimary
                                : 'rgba(255,255,255,0.18)',
                          }}
                        />
                      ))}
                    </div>
                    <span
                      className="rounded-full px-3 py-1 text-[10px] font-black text-slate-950"
                      style={{ background: currentTheme.accentPrimary }}
                    >
                      {currentSlide?.ctaText || 'SWIPE →'}
                    </span>
                  </div>
                </div>
              )}

              {/* Prev / Next Overlay Buttons */}
              <button
                onClick={() => setSlideIdx((s) => Math.max(0, s - 1))}
                disabled={slideIdx === 0}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white backdrop-blur-md transition hover:bg-black/80 disabled:opacity-25"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setSlideIdx((s) => Math.min(4, s + 1))}
                disabled={slideIdx === 4}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white backdrop-blur-md transition hover:bg-black/80 disabled:opacity-25"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Slide Stepper Pills */}
            <div className="mt-4 flex items-center justify-between gap-2">
              {[0, 1, 2, 3, 4].map((idx) => (
                <button
                  key={idx}
                  onClick={() => setSlideIdx(idx)}
                  className={`flex-1 rounded-xl py-2 text-xs font-bold transition ${
                    slideIdx === idx
                      ? 'bg-gradient-to-r from-cyan-500 to-violet-500 text-slate-950'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  Slide {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Caption, Hashtags, Theme & Slide Copy Studio */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-bold text-cyan-300">
                    {activePost.newsItem.company}
                  </span>
                  <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-bold text-violet-300">
                    {activePost.newsItem.topic}
                  </span>
                </div>
                <h3 className="mt-1.5 text-lg font-bold text-white">
                  {activePost.newsItem.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setEditing(!editing)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  {editing ? 'Cancel Edit' : 'Customize Slides & Copy'}
                </button>
                <button
                  onClick={handlePublishSingle}
                  disabled={publishingId === activePost.id}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-lg transition hover:brightness-110 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {publishingId === activePost.id
                    ? 'Publishing...'
                    : activePost.publishStatus === 'PUBLISHED'
                    ? 'Re-Publish'
                    : 'Publish Now'}
                </button>
              </div>
            </div>

            {editing ? (
              <div className="mt-5 space-y-4">
                {/* Theme Selector */}
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                    <Palette className="h-3.5 w-3.5 text-cyan-400" />
                    Carousel Visual Theme
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(THEME_PRESETS) as ThemePresetKey[]).map((key) => (
                      <button
                        key={key}
                        onClick={() => setDraftTheme(key)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                          draftTheme === key
                            ? 'border-cyan-400 bg-cyan-500/20 text-white'
                            : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        {THEME_PRESETS[key].name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Slide Editor for currently selected slide */}
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                    Editing Slide {slideIdx + 1} ({currentSlide?.role})
                  </div>
                  <input
                    value={currentSlide?.eyebrow || ''}
                    onChange={(e) => updateSlideField('eyebrow', e.target.value)}
                    placeholder="Eyebrow badge"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                  <input
                    value={currentSlide?.headline || ''}
                    onChange={(e) => updateSlideField('headline', e.target.value)}
                    placeholder="Slide headline"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-sm font-bold text-white focus:border-cyan-400 focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    value={currentSlide?.subheadline || ''}
                    onChange={(e) => updateSlideField('subheadline', e.target.value)}
                    placeholder="Slide subheadline"
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                {/* Caption & Hashtags */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Instagram Caption
                  </label>
                  <textarea
                    rows={6}
                    value={draftCaption}
                    onChange={(e) => setDraftCaption(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-900 p-3 text-xs leading-relaxed text-slate-100 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <button
                  onClick={handleSaveEdits}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-cyan-300 disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Re-rendering 5 PNG/SVG Slides...' : 'Save & Re-render Carousel'}
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-5">
                {/* Slide Breakdown Pills */}
                <div className="grid grid-cols-5 gap-2">
                  {activePost.slides.map((s, i) => (
                    <button
                      key={s.slideNumber}
                      onClick={() => setSlideIdx(i)}
                      className={`rounded-xl border p-2.5 text-left transition ${
                        slideIdx === i
                          ? 'border-cyan-400/60 bg-cyan-500/10'
                          : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="text-[10px] font-bold text-cyan-400">
                        S{s.slideNumber} • {s.role}
                      </div>
                      <div className="mt-1 line-clamp-2 text-[11px] font-medium text-slate-200">
                        {s.headline}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Generated Caption Box */}
                <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Instagram Caption & Trending Hashtags
                    </span>
                    <button
                      onClick={handleCopyCaption}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-white/10"
                    >
                      {copiedId === activePost.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Caption
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-200">
                    {activePost.caption}
                  </pre>
                </div>

                {/* Output Files / Render Paths */}
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Rendered Carousel Assets ({activePost.imageUrls.length} slides • 1080×1350)
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {activePost.imageUrls.map((url, idx) => (
                      <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-cyan-300 hover:border-cyan-400/50"
                      >
                        slide-{idx + 1}
                      </a>
                    ))}
                    {activePost.imageUrls.length === 0 && (
                      <span className="text-xs text-amber-300">
                        Run 8:45 AM Prepare Graphics to export slide files.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
