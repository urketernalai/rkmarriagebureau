import { CarouselSlideData, ThemePresetKey } from './types';

export interface GeneratedCarouselContent {
  slides: CarouselSlideData[];
  caption: string;
  hashtags: string;
  themePreset: ThemePresetKey;
}

const THEME_ROTATION: ThemePresetKey[] = [
  'CYBER_OBSIDIAN',
  'QUANTUM_AURORA',
  'APPLE_TITANIUM',
  'HYPER_EMERALD',
  'NEURAL_CRIMSON',
];

function cleanSentence(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function makeShortHeadline(title: string, company: string): string {
  const cleaned = cleanSentence(title).replace(/^[:\-\s]+/, '');
  if (cleaned.length <= 58) return cleaned;
  const words = cleaned.split(' ');
  let out = '';
  for (const w of words) {
    if ((out + ' ' + w).trim().length > 54) break;
    out = (out + ' ' + w).trim();
  }
  return out || `${company} Just Changed AI Forever`;
}

function generateRuleBasedContent(
  news: {
    title: string;
    company: string;
    topic: string;
    summary: string;
    source: string;
  },
  rank: number
): GeneratedCarouselContent {
  const themePreset = THEME_ROTATION[(rank - 1) % THEME_ROTATION.length];
  const shortTitle = makeShortHeadline(news.title, news.company);
  const summaryClean = cleanSentence(news.summary || news.title);

  // Split summary into crisp, punchy phrases
  const rawSentences = summaryClean
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15);

  const corePoint = rawSentences[0] || summaryClean.slice(0, 140);
  const secondPoint =
    rawSentences[1] ||
    `${news.company} is pushing ${news.topic.toLowerCase()} into real daily creator and business workflows.`;

  const hookPrefixByRank = [
    '🚨 THIS CHANGES EVERYTHING',
    '⚡ STOP SCROLLING: AI SHIFT',
    '🔥 THE NEXT BIG AI LEAP',
    '🚀 CREATORS NEED TO SEE THIS',
    '🧠 FUTURE OF WORK UPDATE',
  ];

  const slides: CarouselSlideData[] = [
    {
      slideNumber: 1,
      role: 'HOOK',
      eyebrow: `${hookPrefixByRank[(rank - 1) % hookPrefixByRank.length]} • ${news.company.toUpperCase()}`,
      headline: shortTitle,
      subheadline: `Why everyone in ${news.topic} is talking about ${news.company} right now.`,
      bullets: [
        `Ranked #${rank} AI Update Today`,
        `Topic: ${news.topic}`,
        `Source: ${news.source.split('(')[0].trim()}`,
      ],
      highlightStat: `#${rank}`,
      highlightLabel: 'VIRAL PICK TODAY',
      ctaText: 'SWIPE TO UNLOCK →',
    },
    {
      slideNumber: 2,
      role: 'WHAT',
      eyebrow: '02 • WHAT IS THE UPDATE?',
      headline: `${news.company} Just Dropped a Major ${news.topic} Upgrade`,
      subheadline: 'No technical fluff. Here is what actually happened:',
      bullets: [
        corePoint.slice(0, 120),
        secondPoint.slice(0, 120),
        `Built for faster output, smarter automation, and lower friction.`,
      ],
      highlightStat: '10x',
      highlightLabel: 'WORKFLOW SPEED',
    },
    {
      slideNumber: 3,
      role: 'WHY',
      eyebrow: '03 • WHY THIS IS IMPORTANT',
      headline: 'The Real-World Shift Most People Will Miss',
      subheadline: 'Speed + autonomy is rewriting the rules for solo builders & teams.',
      bullets: [
        `Old way: Hours of manual prompt-tweaking and fragmented tools.`,
        `New way: Autonomous ${news.topic.toLowerCase()} pipelines running on autopilot.`,
        `Early adopters gain an unfair advantage in output & quality.`,
      ],
      highlightStat: '80%',
      highlightLabel: 'LESS MANUAL EFFORT',
    },
    {
      slideNumber: 4,
      role: 'BENEFIT',
      eyebrow: '04 • HOW YOU CAN BENEFIT',
      headline: '3 Ways Creators & Businesses Win Today',
      subheadline: 'Turn this update into immediate leverage:',
      bullets: [
        `Creators: Produce higher-quality content in a fraction of the time.`,
        `Businesses: Automate repetitive ops without expanding headcount.`,
        `Builders: Ship smarter AI-native products & client workflows fast.`,
      ],
      highlightStat: '24/7',
      highlightLabel: 'AI LEVERAGE',
    },
    {
      slideNumber: 5,
      role: 'CTA',
      eyebrow: '05 • THE BOTTOM LINE',
      headline: `Will You Adapt to ${news.company}'s New Wave?`,
      subheadline:
        'Those who master AI workflows early lead the next decade of digital media & business.',
      bullets: [
        `Save this carousel so you don’t lose the breakdown.`,
        `Share with a founder or creator building with AI.`,
        `Follow for the Top 5 Viral AI Updates every day at 9 AM.`,
      ],
      ctaText: 'SAVE • SHARE • COMMENT 🔥',
    },
  ];

  const companyTag = news.company.replace(/[^a-zA-Z0-9]/g, '');
  const topicTag = news.topic.replace(/[^a-zA-Z0-9]/g, '');
  const hashtags = [
    '#AI',
    '#ArtificialIntelligence',
    '#AINews',
    '#AITools',
    '#AIAgents',
    '#AIAutomation',
    `#${companyTag}`,
    `#${topicTag}`,
    '#FutureOfWork',
    '#TechTrends',
    '#AICreators',
    '#ProductivityHacks',
    '#TechNews',
    '#GenerativeAI',
    '#BuildWithAI',
  ].join(' ');

  const ctaOptions = [
    'Would you use this AI tool in your daily workflow? Drop a 🔥 below!',
    'Which AI update excites you most right now? Tell us in the comments 👇',
    'Would you trust an AI agent to run this for your business? Yes or No? 💬',
  ];

  const caption = [
    `🚨 ${shortTitle}`,
    '',
    `${news.company} just made a huge move in ${news.topic} — and most creators haven't noticed yet.`,
    '',
    `Here is the fast breakdown:`,
    `⚡ What happened: ${corePoint}`,
    `🌍 Why it matters: ${secondPoint}`,
    `💡 Who wins: Solo creators, founders, and lean teams automating smarter workflows.`,
    '',
    ctaOptions[(rank - 1) % ctaOptions.length],
    `📌 Save this for later 🚀`,
    `📲 Tag someone who needs to see this today.`,
    '',
    hashtags,
  ].join('\n');

  return {
    slides,
    caption,
    hashtags,
    themePreset,
  };
}

/**
 * Generates 5-slide viral carousel copy, Instagram caption, and hashtags.
 * Uses Gemini API automatically when GEMINI_API_KEY is present, otherwise uses
 * the high-retention copywriting synthesizer.
 */
export async function generateCarouselContent(
  news: {
    title: string;
    company: string;
    topic: string;
    summary: string;
    source: string;
  },
  rank: number
): Promise<GeneratedCarouselContent> {
  const fallback = generateRuleBasedContent(news, rank);
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!geminiKey) {
    return fallback;
  }

  try {
    const prompt = `You are a world-class viral AI media creative director & Instagram copywriter.
Turn this AI news update into a 5-slide Instagram carousel + viral caption.
News Title: ${news.title}
Company: ${news.company}
Topic: ${news.topic}
Summary: ${news.summary}

Rules:
- Writing tone: Modern, exciting, viral, easy to understand, creator-friendly, business-focused, short impactful sentences. Avoid boring technical jargon.
- Return STRICT JSON matching:
{
  "slides": [
    { "slideNumber": 1, "role": "HOOK", "eyebrow": "...", "headline": "max 55 chars", "subheadline": "max 100 chars", "bullets": ["...", "...", "..."], "highlightStat": "...", "highlightLabel": "...", "ctaText": "SWIPE →" },
    { "slideNumber": 2, "role": "WHAT", "eyebrow": "02 • WHAT IS THE UPDATE?", "headline": "...", "subheadline": "...", "bullets": ["...", "...", "..."], "highlightStat": "...", "highlightLabel": "..." },
    { "slideNumber": 3, "role": "WHY", "eyebrow": "03 • WHY THIS MATTERS", "headline": "...", "subheadline": "...", "bullets": ["...", "...", "..."], "highlightStat": "...", "highlightLabel": "..." },
    { "slideNumber": 4, "role": "BENEFIT", "eyebrow": "04 • HOW YOU BENEFIT", "headline": "...", "subheadline": "...", "bullets": ["...", "...", "..."], "highlightStat": "...", "highlightLabel": "..." },
    { "slideNumber": 5, "role": "CTA", "eyebrow": "05 • THE BOTTOM LINE", "headline": "...", "subheadline": "...", "bullets": ["...", "...", "..."], "ctaText": "SAVE • SHARE • COMMENT 🔥" }
  ],
  "caption": "Strong hook, short summary, why it matters, save/share/comment CTAs, and 12-15 trending hashtags",
  "hashtags": "#AI #AINews ..."
}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        geminiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.75,
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (!res.ok) return fallback;
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return fallback;

    const parsed = JSON.parse(rawText);
    if (Array.isArray(parsed?.slides) && parsed.slides.length === 5 && parsed?.caption) {
      return {
        slides: parsed.slides,
        caption: String(parsed.caption),
        hashtags: String(parsed.hashtags || fallback.hashtags),
        themePreset: fallback.themePreset,
      };
    }
    return fallback;
  } catch {
    return fallback;
  }
}
