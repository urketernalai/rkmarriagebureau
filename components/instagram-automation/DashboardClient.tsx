'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  BarChart3,
  Bot,
  CalendarClock,
  CheckCircle2,
  Clock,
  Cpu,
  ExternalLink,
  Flame,
  Heart,
  Layers,
  MessageCircle,
  Play,
  RefreshCw,
  Rocket,
  Search,
  Send,
  Settings,
  Share2,
  Bookmark,
  Sparkles,
  Terminal,
  TrendingUp,
  Zap,
  AlertCircle,
  Eye,
  ArrowLeft,
} from 'lucide-react';
import CarouselStudio, { PostViewModel } from './CarouselStudio';

interface NewsItem {
  id: string;
  batchDate: string;
  title: string;
  company: string;
  topic: string;
  source: string;
  sourceUrl: string;
  summary: string;
  publishedAt: string;
  viralScore: number;
  usefulnessScore: number;
  engagementScore: number;
  innovationScore: number;
  trendingScore: number;
  impactScore: number;
  audienceScore: number;
  creatorScore: number;
  totalScore: number;
  isSelected: boolean;
  rank: number | null;
  status: string;
}

interface AutomationLog {
  id: string;
  batchDate: string;
  phase: string;
  status: string;
  message: string;
  detailsJson: string | null;
  itemsProcessed: number;
  startedAt: string;
  completedAt: string | null;
}

interface DashboardResponse {
  batchDate: string;
  config: {
    brandName: string;
    instagramHandle: string;
    timezone: string;
    researchTime: string;
    generateTime: string;
    prepareTime: string;
    publishTime: string;
    publishMode: 'ZAPIER' | 'GRAPH_API' | 'SIMULATION';
    zapierWebhookUrl: string | null;
    autoPublishEnabled: boolean;
    topicWeights: Record<string, number>;
    companyWeights: Record<string, number>;
  };
  monitored: {
    companies: string[];
    topics: string[];
    sources: string[];
  };
  newsItems: NewsItem[];
  top5Posts: PostViewModel[];
  recentPublished: PostViewModel[];
  logs: AutomationLog[];
  summaryStats: {
    discoveredToday: number;
    selectedToday: number;
    publishedToday: number;
    totalPublishedAllTime: number;
    totalReach: number;
    totalLikes: number;
    totalSaves: number;
    totalShares: number;
    avgEngagementRate: number;
  };
}

type TabId =
  | 'overview'
  | 'research'
  | 'carousels'
  | 'schedule'
  | 'analytics'
  | 'logs';

export default function DashboardClient() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [runningPhase, setRunningPhase] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [companyFilter, setCompanyFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Settings draft state
  const [brandName, setBrandName] = useState('NEURAL PULSE AI');
  const [instagramHandle, setInstagramHandle] = useState('@neuralpulse.ai');
  const [publishMode, setPublishMode] = useState<'ZAPIER' | 'GRAPH_API' | 'SIMULATION'>(
    'ZAPIER'
  );
  const [zapierWebhookUrl, setZapierWebhookUrl] = useState('');
  const [autoPublishEnabled, setAutoPublishEnabled] = useState(true);
  const [savingConfig, setSavingConfig] = useState(false);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  };

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await fetch('/api/instagram-automation/dashboard', {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('Failed to load dashboard');
      const json: DashboardResponse = await res.json();
      setData(json);
      setBrandName(json.config.brandName);
      setInstagramHandle(json.config.instagramHandle);
      setPublishMode(json.config.publishMode);
      setZapierWebhookUrl(json.config.zapierWebhookUrl || '');
      setAutoPublishEnabled(json.config.autoPublishEnabled);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Dashboard load error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const triggerPhase = async (phase: string) => {
    setRunningPhase(phase);
    try {
      const res = await fetch('/api/instagram-automation/pipeline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phase,
          batchDate: data?.batchDate,
          publishMode,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || `Phase ${phase} failed`);
      }
      showToast('ok', `Completed ${phase.replace('_', ' ')} successfully!`);
      await fetchDashboard();
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Execution failed');
    } finally {
      setRunningPhase(null);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      const res = await fetch('/api/instagram-automation/config', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName,
          instagramHandle,
          publishMode,
          zapierWebhookUrl,
          autoPublishEnabled,
        }),
      });
      if (!res.ok) throw new Error('Failed to save configuration');
      showToast('ok', 'Automation & Instagram settings saved.');
      await fetchDashboard();
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Save error');
    } finally {
      setSavingConfig(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#040711] text-slate-200">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
          <p className="font-mono text-xs tracking-widest text-cyan-300 uppercase">
            Initializing Antigravity AI Media Command Center...
          </p>
        </div>
      </div>
    );
  }

  const newsItems = data?.newsItems || [];
  const top5News = newsItems.filter((n) => n.isSelected);
  const top5Posts = data?.top5Posts || [];
  const logs = data?.logs || [];
  const stats = data?.summaryStats;

  const filteredNews = newsItems.filter((n) => {
    const matchesCompany = companyFilter === 'ALL' || n.company === companyFilter;
    const matchesSearch =
      !searchQuery ||
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.company.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCompany && matchesSearch;
  });

  const scheduleStages = [
    {
      time: '08:00 AM',
      phase: 'RESEARCH_800',
      title: 'AI News Research & Top-5 Filter',
      desc: 'Scans 13+ AI labs, X/Reddit/HN/RSS & scores 8 viral dimensions',
      done: newsItems.length > 0,
      countLabel: `${newsItems.length} scanned • ${top5News.length} selected`,
    },
    {
      time: '08:15 AM',
      phase: 'GENERATE_815',
      title: 'Carousel Copy, Captions & Hashtags',
      desc: 'Crafts 5-slide high-retention hooks, impact & creator CTAs',
      done: top5Posts.length > 0,
      countLabel: `${top5Posts.length}/5 scripts ready`,
    },
    {
      time: '08:45 AM',
      phase: 'PREPARE_845',
      title: 'Finalize 1080×1350 Carousel Graphics',
      desc: 'Renders Apple-grade futuristic slides & stages upload queue',
      done: top5Posts.some((p) => p.imageUrls.length === 5),
      countLabel: `${top5Posts.filter((p) => p.imageUrls.length === 5).length * 5} slides rendered`,
    },
    {
      time: '09:00 AM',
      phase: 'PUBLISH_900',
      title: 'Auto-Publish All 5 Posts to Instagram',
      desc: `Pushes all 5 carousels via ${publishMode} with zero manual effort`,
      done: (stats?.publishedToday || 0) >= 5,
      countLabel: `${stats?.publishedToday || 0}/5 published today`,
    },
  ];

  const navItems: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Command Center', icon: <Cpu className="h-4 w-4" /> },
    { id: 'research', label: 'AI News & Top 5', icon: <Flame className="h-4 w-4" /> },
    { id: 'carousels', label: 'Carousel Studio', icon: <Layers className="h-4 w-4" /> },
    { id: 'schedule', label: 'Schedule & Zapier', icon: <CalendarClock className="h-4 w-4" /> },
    { id: 'analytics', label: 'Analytics & AI Loop', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'logs', label: 'Automation Logs', icon: <Terminal className="h-4 w-4" /> },
  ];

  return (
    <div className="relative min-h-screen bg-[#040711] text-slate-100 selection:bg-cyan-400 selection:text-slate-950">
      {/* Ambient Futuristic Glow Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-1/4 h-[520px] w-[520px] rounded-full bg-cyan-500/10 blur-[140px]" />
        <div className="absolute bottom-0 left-1/4 h-[480px] w-[480px] rounded-full bg-violet-600/10 blur-[140px]" />
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-bold shadow-2xl backdrop-blur-xl ${
            toast.type === 'ok'
              ? 'border-emerald-400/40 bg-emerald-950/90 text-emerald-200'
              : 'border-rose-400/40 bg-rose-950/90 text-rose-200'
          }`}
        >
          {toast.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          ) : (
            <AlertCircle className="h-4 w-4 text-rose-400" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Top Glass Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#040711]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-sky-500 to-violet-600 text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.45)]">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-black tracking-tight text-white sm:text-lg">
                  {data?.config.brandName || 'NEURAL PULSE AI'}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  Antigravity 2.0 Autonomous
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Daily 9:00 AM AI News Carousel Media Engine • Batch{' '}
                <span className="font-mono text-cyan-300">{data?.batchDate}</span> •{' '}
                <span className="text-slate-300">{data?.config.instagramHandle}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Main App
            </Link>
            <button
              onClick={fetchDashboard}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            <button
              onClick={() => triggerPhase('FULL_PIPELINE')}
              disabled={runningPhase !== null}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-500 px-4 py-2 text-xs font-black text-slate-950 shadow-[0_0_25px_rgba(56,189,248,0.35)] transition hover:brightness-110 disabled:opacity-50"
            >
              {runningPhase === 'FULL_PIPELINE' ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Rocket className="h-4 w-4" />
              )}
              {runningPhase === 'FULL_PIPELINE'
                ? 'Running Full Autonomous Cycle...'
                : 'Run Full Daily Pipeline Now'}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 pb-3 sm:px-6">
          {navItems.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-white/15 text-white shadow-inner ring-1 ring-cyan-400/50'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <span className={active ? 'text-cyan-400' : 'text-slate-400'}>
                  {tab.icon}
                </span>
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 py-7 sm:px-6 space-y-7">
        {/* KPI Row (Always visible on Overview & Analytics) */}
        {(activeTab === 'overview' || activeTab === 'analytics') && (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <KpiCard
              icon={<Search className="h-4 w-4 text-cyan-400" />}
              label="Updates Scanned Today"
              value={String(stats?.discoveredToday || 0)}
              sub={`${stats?.selectedToday || 0} Top Viral Selected`}
            />
            <KpiCard
              icon={<Send className="h-4 w-4 text-emerald-400" />}
              label="Published Today (9 AM)"
              value={`${stats?.publishedToday || 0} / 5`}
              sub={`${stats?.totalPublishedAllTime || 0} Total Published`}
            />
            <KpiCard
              icon={<Eye className="h-4 w-4 text-violet-400" />}
              label="Total Instagram Reach"
              value={(stats?.totalReach || 0).toLocaleString()}
              sub="Organic Carousel Impressions"
            />
            <KpiCard
              icon={<Bookmark className="h-4 w-4 text-amber-400" />}
              label="Saves & Shares"
              value={((stats?.totalSaves || 0) + (stats?.totalShares || 0)).toLocaleString()}
              sub={`${stats?.totalSaves || 0} saves • ${stats?.totalShares || 0} shares`}
            />
            <KpiCard
              icon={<TrendingUp className="h-4 w-4 text-rose-400" />}
              label="Avg Engagement Rate"
              value={`${stats?.avgEngagementRate || 0}%`}
              sub="Self-Optimizing AI Loop"
            />
          </div>
        )}

        {/* TAB 1: COMMAND CENTER OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-7">
            {/* Autonomous 8:00 -> 9:00 AM Timeline */}
            <section className="rounded-3xl border border-white/10 bg-slate-950/75 p-6 backdrop-blur-xl">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-bold text-white">
                    <Clock className="h-4 w-4 text-cyan-400" />
                    Daily Autonomous Workflow (8:00 AM → 9:00 AM)
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Each stage executes automatically on schedule or can be triggered manually below.
                  </p>
                </div>
                <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] text-cyan-300">
                  TZ: {data?.config.timezone || 'Asia/Kolkata'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                {scheduleStages.map((stage) => {
                  const isRunning = runningPhase === stage.phase;
                  return (
                    <div
                      key={stage.phase}
                      className={`relative flex flex-col justify-between rounded-2xl border p-4 transition ${
                        stage.done
                          ? 'border-emerald-400/35 bg-emerald-500/[0.06]'
                          : 'border-white/10 bg-white/[0.03]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="rounded-lg bg-white/10 px-2.5 py-1 font-mono text-xs font-bold text-cyan-300">
                            {stage.time}
                          </span>
                          {stage.done ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                          ) : (
                            <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                          )}
                        </div>
                        <h3 className="mt-3 text-sm font-bold text-white">{stage.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                          {stage.desc}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                        <span className="text-[11px] font-semibold text-slate-300">
                          {stage.countLabel}
                        </span>
                        <button
                          onClick={() => triggerPhase(stage.phase)}
                          disabled={runningPhase !== null}
                          className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-cyan-400 hover:text-slate-950 disabled:opacity-40"
                        >
                          {isRunning ? (
                            <RefreshCw className="h-3 w-3 animate-spin" />
                          ) : (
                            <Play className="h-3 w-3" />
                          )}
                          Run
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Top 5 Selected Today Quick Preview */}
            <section className="rounded-3xl border border-white/10 bg-slate-950/75 p-6 backdrop-blur-xl">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-bold text-white">
                    <Sparkles className="h-4 w-4 text-violet-400" />
                    Today&apos;s Top 5 Selected AI Updates
                  </h2>
                  <p className="text-xs text-slate-400">
                    Filtered by viral potential, creator relevance, and audience usefulness.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('carousels')}
                  className="text-xs font-bold text-cyan-400 hover:underline"
                >
                  Open Carousel Studio →
                </button>
              </div>

              {top5News.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-xs text-slate-400">
                  No daily batch run yet for {data?.batchDate}. Click{' '}
                  <strong className="text-white">Run Full Daily Pipeline Now</strong> above to research AI news, generate 5 carousels, and preview them immediately.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
                  {top5News.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setActiveTab('carousels')}
                      className="cursor-pointer rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-cyan-400/50 hover:bg-white/[0.06]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-black text-cyan-400">
                          #{item.rank}
                        </span>
                        <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-[10px] font-bold text-violet-300">
                          {item.totalScore.toFixed(1)}
                        </span>
                      </div>
                      <div className="mt-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {item.company}
                      </div>
                      <div className="mt-1 line-clamp-3 text-xs font-bold leading-snug text-white">
                        {item.title}
                      </div>
                      <div className="mt-3 text-[10px] text-emerald-300">
                        {item.topic}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Monitored AI Companies & Topics Radar */}
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-slate-950/75 p-6">
                <h3 className="text-sm font-bold text-white">
                  Monitored AI Labs & Companies ({data?.monitored.companies.length})
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {data?.monitored.companies.map((c) => (
                    <span
                      key={c}
                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-950/75 p-6">
                <h3 className="text-sm font-bold text-white">
                  Tracked High-Engagement Topics ({data?.monitored.topics.length})
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {data?.monitored.topics.map((t) => (
                    <span
                      key={t}
                      className="rounded-xl border border-cyan-400/20 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: AI NEWS RESEARCH & TOP 5 FILTERING */}
        {activeTab === 'research' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/80 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter news, companies, topics..."
                    className="rounded-xl border border-white/10 bg-slate-900 py-2 pl-9 pr-3 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <select
                  value={companyFilter}
                  onChange={(e) => setCompanyFilter(e.target.value)}
                  className="rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="ALL">All AI Companies</option>
                  {data?.monitored.companies.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => triggerPhase('RESEARCH_800')}
                disabled={runningPhase !== null}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-cyan-300 disabled:opacity-50"
              >
                <Zap className="h-3.5 w-3.5" />
                Run Live AI Research Now
              </button>
            </div>

            <div className="space-y-3">
              {filteredNews.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-5 transition ${
                    item.isSelected
                      ? 'border-cyan-400/50 bg-cyan-500/[0.06] shadow-[0_0_24px_rgba(34,211,238,0.1)]'
                      : 'border-white/10 bg-slate-950/70'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="max-w-3xl space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {item.isSelected && (
                          <span className="rounded-full bg-gradient-to-r from-cyan-400 to-violet-400 px-2.5 py-0.5 text-[10px] font-black text-slate-950">
                            TOP 5 SELECTED • #{item.rank}
                          </span>
                        )}
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-white">
                          {item.company}
                        </span>
                        <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-[10px] font-bold text-violet-300">
                          {item.topic}
                        </span>
                        <span className="text-[11px] text-slate-400">{item.source}</span>
                      </div>
                      <h3 className="text-sm font-bold text-white sm:text-base">
                        {item.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-slate-300">
                        {item.summary}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-2 text-center">
                        <div className="font-mono text-lg font-black text-cyan-300">
                          {item.totalScore.toFixed(1)}
                        </div>
                        <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                          Viral Score
                        </div>
                      </div>
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-cyan-300"
                      >
                        Source <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>

                  {/* 8-Factor Score Breakdown */}
                  <div className="mt-4 grid grid-cols-4 gap-2 border-t border-white/10 pt-3 sm:grid-cols-8">
                    {[
                      ['Viral', item.viralScore],
                      ['Useful', item.usefulnessScore],
                      ['Engage', item.engagementScore],
                      ['Innov', item.innovationScore],
                      ['Trend', item.trendingScore],
                      ['Impact', item.impactScore],
                      ['Audience', item.audienceScore],
                      ['Creator', item.creatorScore],
                    ].map(([label, val]) => (
                      <div key={String(label)} className="text-center">
                        <div className="text-[10px] text-slate-400">{label}</div>
                        <div className="font-mono text-xs font-bold text-slate-200">
                          {Math.round(Number(val))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: CAROUSEL PREVIEWS & CAPTION STUDIO */}
        {activeTab === 'carousels' && (
          <CarouselStudio
            posts={top5Posts}
            brandName={data?.config.brandName || 'NEURAL PULSE AI'}
            instagramHandle={data?.config.instagramHandle || '@neuralpulse.ai'}
            onRefresh={fetchDashboard}
          />
        )}

        {/* TAB 4: SCHEDULE, INSTAGRAM UPLOAD STATUS & ZAPIER CONFIG */}
        {activeTab === 'schedule' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Upload Queue */}
            <div className="space-y-4 lg:col-span-7">
              <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-white">
                      9:00 AM Daily Upload Queue ({top5Posts.length}/5)
                    </h2>
                    <p className="text-xs text-slate-400">
                      All 5 carousels auto-publish daily at 9:00 AM {data?.config.timezone}.
                    </p>
                  </div>
                  <button
                    onClick={() => triggerPhase('PUBLISH_900')}
                    disabled={runningPhase !== null}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-emerald-300 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Publish Queue Now
                  </button>
                </div>

                <div className="space-y-3">
                  {top5Posts.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Queue is empty for today. Run Research + Generate first.
                    </p>
                  ) : (
                    top5Posts.map((post) => (
                      <div
                        key={post.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-mono font-bold text-cyan-400">
                              #{post.rank}
                            </span>
                            <span className="font-bold text-white">
                              {post.newsItem.company}
                            </span>
                            <span className="text-slate-400">•</span>
                            <span className="text-slate-400">
                              {post.imageUrls.length} slides ready
                            </span>
                          </div>
                          <div className="mt-1 text-xs text-slate-300">
                            {post.newsItem.title}
                          </div>
                          {post.externalPostId && (
                            <div className="mt-1 font-mono text-[10px] text-emerald-300">
                              ID: {post.externalPostId} ({post.publishChannel})
                            </div>
                          )}
                          {post.errorMessage && (
                            <div className="mt-1 text-[11px] text-rose-300">
                              {post.errorMessage}
                            </div>
                          )}
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                            post.publishStatus === 'PUBLISHED'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : post.publishStatus === 'FAILED'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {post.publishStatus}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Zapier & Instagram Connection Settings */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleSaveConfig}
                className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Settings className="h-4 w-4 text-cyan-400" />
                  <h2 className="text-base font-bold text-white">
                    Instagram & Zapier Automation Config
                  </h2>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Media Brand Name
                  </label>
                  <input
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Instagram Account Handle
                  </label>
                  <input
                    value={instagramHandle}
                    onChange={(e) => setInstagramHandle(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Publishing Channel
                  </label>
                  <select
                    value={publishMode}
                    onChange={(e) =>
                      setPublishMode(
                        e.target.value as 'ZAPIER' | 'GRAPH_API' | 'SIMULATION'
                      )
                    }
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="ZAPIER">Zapier Plugin / Webhook (Recommended)</option>
                    <option value="GRAPH_API">Official Instagram Graph API (.env)</option>
                    <option value="SIMULATION">Local Sandbox Simulation</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Zapier Catch Hook URL (Optional if using Zapier MCP Plugin)
                  </label>
                  <input
                    value={zapierWebhookUrl}
                    onChange={(e) => setZapierWebhookUrl(e.target.value)}
                    placeholder="https://hooks.zapier.com/hooks/catch/..."
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3 py-2 font-mono text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-2.5 pt-1 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={autoPublishEnabled}
                    onChange={(e) => setAutoPublishEnabled(e.target.checked)}
                    className="h-4 w-4 rounded border-white/20 bg-slate-900 text-cyan-400"
                  />
                  Enable Autonomous 9:00 AM Daily Auto-Publishing
                </label>

                <button
                  type="submit"
                  disabled={savingConfig}
                  className="w-full rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 py-2.5 text-xs font-black text-slate-950 hover:brightness-110 disabled:opacity-50"
                >
                  {savingConfig ? 'Saving Settings...' : 'Save Automation Settings'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 5: ANALYTICS & SELF-IMPROVING AI FEEDBACK LOOP */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/80 p-4">
              <div>
                <h2 className="text-sm font-bold text-white">
                  Instagram Performance & Self-Learning AI Feedback Loop
                </h2>
                <p className="text-xs text-slate-400">
                  Engagement metrics automatically recalibrate topic & company weights for tomorrow&apos;s 8:00 AM selection.
                </p>
              </div>
              <button
                onClick={() => triggerPhase('ANALYTICS_SYNC')}
                disabled={runningPhase !== null}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-2 text-xs font-bold text-white hover:bg-violet-400 disabled:opacity-50"
              >
                <Activity className="h-3.5 w-3.5" />
                Sync Insights & Tune AI Weights
              </button>
            </div>

            {/* Learned Topic & Company Multipliers */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-5">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-cyan-400">
                  Learned Topic Viral Multipliers
                </h3>
                <div className="space-y-2">
                  {Object.entries(data?.config.topicWeights || {}).length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Publish posts and sync insights to populate adaptive topic weights.
                    </p>
                  ) : (
                    Object.entries(data?.config.topicWeights || {}).map(([topic, w]) => (
                      <div
                        key={topic}
                        className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3 py-2 text-xs"
                      >
                        <span className="text-slate-200">{topic}</span>
                        <span className="font-mono font-bold text-emerald-300">
                          {Number(w).toFixed(2)}x
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-5">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-violet-400">
                  Learned Company Engagement Multipliers
                </h3>
                <div className="space-y-2">
                  {Object.entries(data?.config.companyWeights || {}).length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Publish posts and sync insights to populate adaptive company weights.
                    </p>
                  ) : (
                    Object.entries(data?.config.companyWeights || {}).map(([comp, w]) => (
                      <div
                        key={comp}
                        className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3 py-2 text-xs"
                      >
                        <span className="text-slate-200">{comp}</span>
                        <span className="font-mono font-bold text-cyan-300">
                          {Number(w).toFixed(2)}x
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Per-Post Metrics Table */}
            <div className="overflow-x-auto rounded-3xl border border-white/10 bg-slate-950/80 p-5">
              <h3 className="mb-4 text-sm font-bold text-white">
                Published Carousel Performance
              </h3>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="pb-3 pr-4">Post</th>
                    <th className="pb-3 pr-4">Company / Topic</th>
                    <th className="pb-3 pr-4">Likes</th>
                    <th className="pb-3 pr-4">Comments</th>
                    <th className="pb-3 pr-4">Shares</th>
                    <th className="pb-3 pr-4">Saves</th>
                    <th className="pb-3 pr-4">Reach</th>
                    <th className="pb-3">Eng. Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {(data?.recentPublished || []).map((post) => (
                    <tr key={post.id} className="hover:bg-white/[0.02]">
                      <td className="py-3 pr-4 font-semibold text-white">
                        <div className="line-clamp-1 max-w-xs">{post.newsItem.title}</div>
                        <div className="text-[10px] text-slate-400">{post.batchDate}</div>
                      </td>
                      <td className="py-3 pr-4 text-slate-300">
                        <div>{post.newsItem.company}</div>
                        <div className="text-[10px] text-cyan-400">{post.newsItem.topic}</div>
                      </td>
                      <td className="py-3 pr-4 font-mono text-rose-300">
                        <Heart className="mr-1 inline h-3 w-3" />
                        {post.analytics?.likes ?? 0}
                      </td>
                      <td className="py-3 pr-4 font-mono text-slate-200">
                        <MessageCircle className="mr-1 inline h-3 w-3" />
                        {post.analytics?.comments ?? 0}
                      </td>
                      <td className="py-3 pr-4 font-mono text-cyan-300">
                        <Share2 className="mr-1 inline h-3 w-3" />
                        {post.analytics?.shares ?? 0}
                      </td>
                      <td className="py-3 pr-4 font-mono text-amber-300">
                        <Bookmark className="mr-1 inline h-3 w-3" />
                        {post.analytics?.saves ?? 0}
                      </td>
                      <td className="py-3 pr-4 font-mono text-slate-200">
                        {(post.analytics?.reach ?? 0).toLocaleString()}
                      </td>
                      <td className="py-3 font-mono font-bold text-emerald-300">
                        {post.analytics?.engagementRate ?? 0}%
                      </td>
                    </tr>
                  ))}
                  {(data?.recentPublished || []).length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-6 text-center text-slate-400">
                        No published posts yet. Run the pipeline to generate and publish your first 5 carousels.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 6: AUTOMATION EXECUTION LOGS */}
        {activeTab === 'logs' && (
          <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6">
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-white">
              <Terminal className="h-4 w-4 text-cyan-400" />
              Autonomous Execution Logs
            </h2>
            <div className="space-y-2.5">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.02] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                          log.status === 'SUCCESS'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : log.status === 'FAILED'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {log.status}
                      </span>
                      <span className="font-mono text-xs font-bold text-cyan-300">
                        {log.phase}
                      </span>
                      <span className="text-xs text-slate-400">({log.batchDate})</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-400">
                      {new Date(log.startedAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-200">{log.message}</p>
                </div>
              ))}
              {logs.length === 0 && (
                <p className="text-xs text-slate-400">No automation runs recorded yet.</p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/75 p-4 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-slate-400">{label}</span>
        {icon}
      </div>
      <div className="mt-2 font-mono text-2xl font-black text-white">{value}</div>
      <div className="mt-1 text-[11px] text-slate-400">{sub}</div>
    </div>
  );
}
