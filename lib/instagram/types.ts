export const MONITORED_COMPANIES = [
  'OpenAI',
  'ChatGPT',
  'Google Gemini',
  'Claude',
  'DeepSeek',
  'Meta AI',
  'Microsoft AI',
  'Anthropic',
  'Perplexity',
  'Midjourney',
  'Runway',
  'ElevenLabs',
  'Stability AI',
] as const;

export const MONITORED_TOPICS = [
  'AI Agents',
  'AI Automation',
  'AI Startups',
  'AI Tools',
  'AI Video Generation',
  'AI Image Generation',
  'AI Voice Generation',
  'AI Coding Tools',
  'AI Productivity Tools',
  'AI Business Tools',
  'Viral AI Launches',
  'AI Industry Updates',
] as const;

export const MONITORED_SOURCES = [
  'Official Company Blogs',
  'Twitter/X AI Trends',
  'Reddit AI Communities',
  'Product Hunt',
  'Tech News Websites',
  'AI Newsletters',
  'AI Forums',
  'Trending AI Discussions',
] as const;

export type ThemePresetKey =
  | 'CYBER_OBSIDIAN'
  | 'QUANTUM_AURORA'
  | 'APPLE_TITANIUM'
  | 'HYPER_EMERALD'
  | 'NEURAL_CRIMSON';

export interface ThemePreset {
  key: ThemePresetKey;
  name: string;
  bgStart: string;
  bgEnd: string;
  accentPrimary: string;
  accentSecondary: string;
  glowColor: string;
  badgeBg: string;
  cardBg: string;
  borderColor: string;
}

export const THEME_PRESETS: Record<ThemePresetKey, ThemePreset> = {
  CYBER_OBSIDIAN: {
    key: 'CYBER_OBSIDIAN',
    name: 'Cyber Obsidian',
    bgStart: '#050814',
    bgEnd: '#0B1228',
    accentPrimary: '#38BDF8',
    accentSecondary: '#818CF8',
    glowColor: 'rgba(56, 189, 248, 0.32)',
    badgeBg: 'rgba(56, 189, 248, 0.14)',
    cardBg: 'rgba(15, 23, 42, 0.78)',
    borderColor: 'rgba(56, 189, 248, 0.35)',
  },
  QUANTUM_AURORA: {
    key: 'QUANTUM_AURORA',
    name: 'Quantum Aurora',
    bgStart: '#070615',
    bgEnd: '#140F2D',
    accentPrimary: '#A855F7',
    accentSecondary: '#22D3EE',
    glowColor: 'rgba(168, 85, 247, 0.32)',
    badgeBg: 'rgba(168, 85, 247, 0.16)',
    cardBg: 'rgba(20, 16, 44, 0.78)',
    borderColor: 'rgba(168, 85, 247, 0.38)',
  },
  APPLE_TITANIUM: {
    key: 'APPLE_TITANIUM',
    name: 'Apple Titanium',
    bgStart: '#09090B',
    bgEnd: '#18181B',
    accentPrimary: '#F8FAFC',
    accentSecondary: '#60A5FA',
    glowColor: 'rgba(96, 165, 250, 0.25)',
    badgeBg: 'rgba(255, 255, 255, 0.10)',
    cardBg: 'rgba(24, 24, 27, 0.85)',
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  HYPER_EMERALD: {
    key: 'HYPER_EMERALD',
    name: 'Hyper Emerald',
    bgStart: '#030E0B',
    bgEnd: '#071E18',
    accentPrimary: '#10B981',
    accentSecondary: '#2DD4BF',
    glowColor: 'rgba(16, 185, 129, 0.32)',
    badgeBg: 'rgba(16, 185, 129, 0.14)',
    cardBg: 'rgba(6, 28, 22, 0.80)',
    borderColor: 'rgba(16, 185, 129, 0.38)',
  },
  NEURAL_CRIMSON: {
    key: 'NEURAL_CRIMSON',
    name: 'Neural Crimson',
    bgStart: '#0D050A',
    bgEnd: '#1F0A16',
    accentPrimary: '#F43F5E',
    accentSecondary: '#FB923C',
    glowColor: 'rgba(244, 63, 94, 0.30)',
    badgeBg: 'rgba(244, 63, 94, 0.15)',
    cardBg: 'rgba(28, 10, 20, 0.80)',
    borderColor: 'rgba(244, 63, 94, 0.38)',
  },
};

export interface CarouselSlideData {
  slideNumber: 1 | 2 | 3 | 4 | 5;
  role: 'HOOK' | 'WHAT' | 'WHY' | 'BENEFIT' | 'CTA';
  eyebrow: string;
  headline: string;
  subheadline: string;
  bullets: string[];
  highlightStat?: string;
  highlightLabel?: string;
  ctaText?: string;
}

export interface ScoreBreakdown {
  viralScore: number;
  usefulnessScore: number;
  engagementScore: number;
  innovationScore: number;
  trendingScore: number;
  impactScore: number;
  audienceScore: number;
  creatorScore: number;
  totalScore: number;
}

export interface RawNewsCandidate {
  title: string;
  company: string;
  topic: string;
  source: string;
  sourceUrl: string;
  summary: string;
  rawSnippet: string;
  publishedAt: Date;
  upvotesOrSignals: number;
}
