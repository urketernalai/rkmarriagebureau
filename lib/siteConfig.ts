import { prisma } from './prisma';

export interface HeroPosterSlide {
  imageUrl: string;
  title: string;
  subtitle: string;
  badge: string;
}

export interface TestimonialBannerSlide {
  imageUrl: string;
  quote: string;
  authorName: string;
  location: string;
  badge: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface SiteConfigData {
  siteTitle: string;
  siteTagline: string;
  heroHeading: string;
  heroSubheading: string;
  heroDescription: string;
  heroCtaText: string;
  aboutTitle: string;
  aboutContent: string;
  footerAboutText: string;
  howItWorksTitle: string;
  howItWorksSubtitle: string;
  membershipTitle: string;
  membershipSubtitle: string;
  contactTitle: string;
  contactSubtitle: string;
  faqs: FaqItem[];
  heroImageUrl: string;
  logoImageUrl?: string | null;
  aboutImageUrl?: string | null;
  bannerImageUrl?: string | null;
  heroPosters: HeroPosterSlide[];
  bottomTestimonials: TestimonialBannerSlide[];
  showHeroPostersSlider: boolean;
  showBottomTestimonialsSlider: boolean;
  showQuickSearch: boolean;
  showFeaturedProfiles: boolean;
  showHowItWorks: boolean;
  showMembershipSection: boolean;
  showFaqsSection: boolean;
  helplinePhone: string;
  supportPhone: string;
  whatsappNumber: string;
  supportEmail: string;
  officeHours: string;
  officeAddress: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  mapLocationUrl?: string | null;
  primaryMaroon: string;
  royalGold: string;
  creamBg: string;
  darkMaroon: string;
  accentGold: string;
  freeRegEnabled: boolean;
  freeRegTitle: string;
  freeRegPlanId: string;
  freeRegStartDate: string | null;
  freeRegEndDate: string | null;
}

export const DEFAULT_HERO_POSTERS: HeroPosterSlide[] = [
  {
    imageUrl: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=1600&auto=format&fit=crop&q=80',
    badge: 'Premier Indian Matrimonial Bureau',
    title: 'Find Your Perfect Life Partner',
    subtitle: 'Trusted Profiles. Meaningful Matches. Beautiful Beginnings.',
  },
  {
    imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1600&auto=format&fit=crop&q=80',
    badge: 'Permanent Unique Matrimony ID',
    title: 'Sacred Traditions & Modern Trust',
    subtitle: 'Verified adult profiles with instant Matrimony ID lookup across India.',
  },
  {
    imageUrl: 'https://images.unsplash.com/photo-1610173827002-62c0f1f05d04?w=1600&auto=format&fit=crop&q=80',
    badge: '100% Phone Number Privacy',
    title: 'Meaningful Matches with Full Consent',
    subtitle: 'Phone numbers stay hidden by default and are shared only with registered members upon consent.',
  },
];

export const DEFAULT_BOTTOM_TESTIMONIALS: TestimonialBannerSlide[] = [
  {
    imageUrl: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=1400&auto=format&fit=crop&q=80',
    badge: 'Verified Couple Story • 01',
    quote: 'Having a permanent Matrimony ID made family discussions simple and respectful, while keeping phone numbers completely private until we were ready to connect.',
    authorName: 'Raghav & Meera',
    location: 'Mumbai, Maharashtra • 2026',
  },
  {
    imageUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1400&auto=format&fit=crop&q=80',
    badge: 'Verified Couple Story • 02',
    quote: 'The Extended Plan gave our family complete peace of mind with transparent registration pricing and direct, consent-based contact sharing.',
    authorName: 'Siddharth & Kavya',
    location: 'Bengaluru, Karnataka • 2026',
  },
  {
    imageUrl: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1400&auto=format&fit=crop&q=80',
    badge: 'Verified Couple Story • 03',
    quote: 'Every profile detail—education, profession, and family background—was clearly structured so both families could evaluate compatibility respectfully.',
    authorName: 'Aditya & Shreya',
    location: 'Pune, Maharashtra • 2026',
  },
  {
    imageUrl: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1400&auto=format&fit=crop&q=80',
    badge: 'Verified Couple Story • 04',
    quote: 'Secure password login and strict administrator moderation ensured we only interacted with genuine, serious families.',
    authorName: 'Karan & Niharika',
    location: 'New Delhi • 2026',
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    q: 'How does the Unique Matrimony ID work?',
    a: 'Upon completing your registration, a permanent sequential Matrimony ID (such as MB100001) is assigned to your profile so families can look up details without exposing private phone numbers.',
  },
  {
    q: 'Why are phone numbers hidden by default?',
    a: 'Registered numbers are never shown on public listings. Only registered members with active membership access can view contact numbers, subject to profile-owner consent.',
  },
  {
    q: 'What are the Membership Registration amounts and validity?',
    a: 'We offer three transparent membership plans with zero extra contact fees: Basic Registration (₹4,999 — 3 months validity from registration date), Premium Registration (₹7,999 — 6 months validity from registration date), and Extended Registration (₹9,999 — 12 months validity from registration date).',
  },
  {
    q: 'Can I withdraw contact sharing consent later?',
    a: 'Yes. Toggle Contact Sharing Consent anytime in Dashboard Privacy Settings to stop sharing your contact number immediately.',
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfigData = {
  siteTitle: 'RK Marriage Bureau',
  siteTagline: 'Sacred Unions • Trusted Matches',
  heroHeading: 'Find Your Perfect Life Partner',
  heroSubheading: 'Trusted Profiles. Meaningful Matches. Beautiful Beginnings.',
  heroDescription: 'Connect with eligible, cultured adults through secure mobile and password authentication, permanent unique Matrimony IDs, transparent memberships, and strict phone number privacy.',
  heroCtaText: 'Register Now',
  aboutTitle: 'About RK Marriage Bureau',
  aboutContent: 'RK Marriage Bureau is India\'s premier matrimonial bureau bringing together eligible singles and families through verified profiles, respectful traditions, and state-of-the-art contact privacy.',
  footerAboutText: 'RK Marriage Bureau is India\'s premier matrimonial bureau bringing together eligible singles and families through verified profiles, respectful traditions, and state-of-the-art contact privacy.',
  howItWorksTitle: 'How It Works — Simple & Transparent',
  howItWorksSubtitle: 'Trusted Indian matrimony designed with verified privacy and dedicated personal care.',
  membershipTitle: 'Transparent Membership Plans',
  membershipSubtitle: 'Transparent registration amounts with 3, 6, or 12 months validity from registration date and zero extra charges.',
  contactTitle: 'Contact Us & Bureau Help Desk',
  contactSubtitle: 'Our dedicated relationship managers and verification team are available to assist you.',
  faqs: DEFAULT_FAQS,
  heroImageUrl: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=1000&auto=format&fit=crop&q=80',
  logoImageUrl: null,
  aboutImageUrl: null,
  bannerImageUrl: null,
  heroPosters: DEFAULT_HERO_POSTERS,
  bottomTestimonials: DEFAULT_BOTTOM_TESTIMONIALS,
  showHeroPostersSlider: true,
  showBottomTestimonialsSlider: true,
  showQuickSearch: true,
  showFeaturedProfiles: true,
  showHowItWorks: true,
  showMembershipSection: true,
  showFaqsSection: true,
  helplinePhone: '+91 89777 18577',
  supportPhone: '+91 89777 18577',
  whatsappNumber: '+91 89777 18577',
  supportEmail: 'support@marriagebureau.org.in',
  officeHours: 'Mon - Sat, 9:00 AM - 7:00 PM IST',
  officeAddress: 'Heritage Towers, Level 8, Nariman Point, Mumbai, Maharashtra 400021, India',
  city: 'Mumbai',
  state: 'Maharashtra',
  pincode: '400021',
  country: 'India',
  mapLocationUrl: null,
  primaryMaroon: '#6B21A8',
  royalGold: '#EC4899',
  creamBg: '#FDF7FA',
  darkMaroon: '#4C1D95',
  accentGold: '#F97316',
  freeRegEnabled: false,
  freeRegTitle: 'Limited-Time FREE Profile Registration',
  freeRegPlanId: 'basic',
  freeRegStartDate: null,
  freeRegEndDate: null,
};

function safeParseArray<T>(raw: string | null | undefined, fallback: T[], expectedLength: number): T[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const normalized = [...parsed];
      while (normalized.length < expectedLength) {
        normalized.push(fallback[normalized.length % fallback.length]);
      }
      return normalized.slice(0, expectedLength);
    }
  } catch {
    // fallback below
  }
  return fallback;
}

function hydrateSiteConfig(row: any): SiteConfigData {
  return {
    siteTitle: row.siteTitle ?? DEFAULT_SITE_CONFIG.siteTitle,
    siteTagline: row.siteTagline ?? DEFAULT_SITE_CONFIG.siteTagline,
    heroHeading: row.heroHeading ?? DEFAULT_SITE_CONFIG.heroHeading,
    heroSubheading: row.heroSubheading ?? DEFAULT_SITE_CONFIG.heroSubheading,
    heroDescription: row.heroDescription ?? DEFAULT_SITE_CONFIG.heroDescription,
    heroCtaText: row.heroCtaText ?? DEFAULT_SITE_CONFIG.heroCtaText,
    aboutTitle: row.aboutTitle ?? DEFAULT_SITE_CONFIG.aboutTitle,
    aboutContent: row.aboutContent ?? DEFAULT_SITE_CONFIG.aboutContent,
    footerAboutText: row.footerAboutText ?? DEFAULT_SITE_CONFIG.footerAboutText,
    howItWorksTitle: row.howItWorksTitle ?? DEFAULT_SITE_CONFIG.howItWorksTitle,
    howItWorksSubtitle: row.howItWorksSubtitle ?? DEFAULT_SITE_CONFIG.howItWorksSubtitle,
    membershipTitle: row.membershipTitle ?? DEFAULT_SITE_CONFIG.membershipTitle,
    membershipSubtitle: row.membershipSubtitle ?? DEFAULT_SITE_CONFIG.membershipSubtitle,
    contactTitle: row.contactTitle ?? DEFAULT_SITE_CONFIG.contactTitle,
    contactSubtitle: row.contactSubtitle ?? DEFAULT_SITE_CONFIG.contactSubtitle,
    faqs: safeParseArray<FaqItem>(row.faqsJson, DEFAULT_FAQS, DEFAULT_FAQS.length),
    heroImageUrl: row.heroImageUrl ?? DEFAULT_SITE_CONFIG.heroImageUrl,
    logoImageUrl: row.logoImageUrl ?? null,
    aboutImageUrl: row.aboutImageUrl ?? null,
    bannerImageUrl: row.bannerImageUrl ?? null,
    heroPosters: safeParseArray<HeroPosterSlide>(row.heroPostersJson, DEFAULT_HERO_POSTERS, 3),
    bottomTestimonials: safeParseArray<TestimonialBannerSlide>(
      row.bottomTestimonialsJson,
      DEFAULT_BOTTOM_TESTIMONIALS,
      4
    ),
    showHeroPostersSlider:
      typeof row.showHeroPostersSlider === 'boolean' ? row.showHeroPostersSlider : true,
    showBottomTestimonialsSlider:
      typeof row.showBottomTestimonialsSlider === 'boolean'
        ? row.showBottomTestimonialsSlider
        : true,
    showQuickSearch: typeof row.showQuickSearch === 'boolean' ? row.showQuickSearch : true,
    showFeaturedProfiles:
      typeof row.showFeaturedProfiles === 'boolean' ? row.showFeaturedProfiles : true,
    showHowItWorks: typeof row.showHowItWorks === 'boolean' ? row.showHowItWorks : true,
    showMembershipSection:
      typeof row.showMembershipSection === 'boolean' ? row.showMembershipSection : true,
    showFaqsSection: typeof row.showFaqsSection === 'boolean' ? row.showFaqsSection : true,
    helplinePhone: row.helplinePhone ?? DEFAULT_SITE_CONFIG.helplinePhone,
    supportPhone: row.supportPhone ?? DEFAULT_SITE_CONFIG.supportPhone,
    whatsappNumber: row.whatsappNumber ?? DEFAULT_SITE_CONFIG.whatsappNumber,
    supportEmail: row.supportEmail ?? DEFAULT_SITE_CONFIG.supportEmail,
    officeHours: row.officeHours ?? DEFAULT_SITE_CONFIG.officeHours,
    officeAddress: row.officeAddress ?? DEFAULT_SITE_CONFIG.officeAddress,
    city: row.city ?? DEFAULT_SITE_CONFIG.city,
    state: row.state ?? DEFAULT_SITE_CONFIG.state,
    pincode: row.pincode ?? DEFAULT_SITE_CONFIG.pincode,
    country: row.country ?? DEFAULT_SITE_CONFIG.country,
    mapLocationUrl: row.mapLocationUrl ?? null,
    primaryMaroon: row.primaryMaroon ?? DEFAULT_SITE_CONFIG.primaryMaroon,
    royalGold: row.royalGold ?? DEFAULT_SITE_CONFIG.royalGold,
    creamBg: row.creamBg ?? DEFAULT_SITE_CONFIG.creamBg,
    darkMaroon: row.darkMaroon ?? DEFAULT_SITE_CONFIG.darkMaroon,
    accentGold: row.accentGold ?? DEFAULT_SITE_CONFIG.accentGold,
    freeRegEnabled: Boolean(row.freeRegEnabled),
    freeRegTitle: row.freeRegTitle ?? DEFAULT_SITE_CONFIG.freeRegTitle,
    freeRegPlanId: row.freeRegPlanId ?? DEFAULT_SITE_CONFIG.freeRegPlanId,
    freeRegStartDate: row.freeRegStartDate ? new Date(row.freeRegStartDate).toISOString() : null,
    freeRegEndDate: row.freeRegEndDate ? new Date(row.freeRegEndDate).toISOString() : null,
  };
}

function buildPrismaPayload(data: Partial<SiteConfigData>): Record<string, any> {
  const scalarFields = [
    'siteTitle',
    'siteTagline',
    'heroHeading',
    'heroSubheading',
    'heroDescription',
    'heroCtaText',
    'aboutTitle',
    'aboutContent',
    'footerAboutText',
    'howItWorksTitle',
    'howItWorksSubtitle',
    'membershipTitle',
    'membershipSubtitle',
    'contactTitle',
    'contactSubtitle',
    'heroImageUrl',
    'logoImageUrl',
    'aboutImageUrl',
    'bannerImageUrl',
    'showHeroPostersSlider',
    'showBottomTestimonialsSlider',
    'showQuickSearch',
    'showFeaturedProfiles',
    'showHowItWorks',
    'showMembershipSection',
    'showFaqsSection',
    'helplinePhone',
    'supportPhone',
    'whatsappNumber',
    'supportEmail',
    'officeHours',
    'officeAddress',
    'city',
    'state',
    'pincode',
    'country',
    'mapLocationUrl',
    'primaryMaroon',
    'royalGold',
    'creamBg',
    'darkMaroon',
    'accentGold',
    'freeRegEnabled',
    'freeRegTitle',
    'freeRegPlanId',
  ] as const;

  const payload: Record<string, any> = {};
  for (const field of scalarFields) {
    if (data[field] !== undefined) {
      payload[field] = data[field];
    }
  }

  if (Array.isArray(data.heroPosters)) {
    payload.heroPostersJson = JSON.stringify(data.heroPosters.slice(0, 3));
    if (data.heroPosters[0]?.imageUrl) {
      payload.heroImageUrl = data.heroPosters[0].imageUrl;
    }
  }

  if (Array.isArray(data.bottomTestimonials)) {
    payload.bottomTestimonialsJson = JSON.stringify(data.bottomTestimonials.slice(0, 4));
  }

  if (Array.isArray(data.faqs)) {
    payload.faqsJson = JSON.stringify(data.faqs);
  }

  if (data.freeRegStartDate !== undefined) {
    payload.freeRegStartDate = data.freeRegStartDate ? new Date(data.freeRegStartDate) : null;
  }

  if (data.freeRegEndDate !== undefined) {
    payload.freeRegEndDate = data.freeRegEndDate ? new Date(data.freeRegEndDate) : null;
  }

  return payload;
}

export async function getSiteConfig(): Promise<SiteConfigData> {
  try {
    let config = await prisma.siteConfig.findUnique({
      where: { id: 'default' },
    });

    if (!config) {
      config = await prisma.siteConfig.create({
        data: {
          id: 'default',
          ...buildPrismaPayload(DEFAULT_SITE_CONFIG),
        },
      });
    }

    return hydrateSiteConfig(config);
  } catch (err) {
    console.error('Error fetching site config:', err);
    return DEFAULT_SITE_CONFIG;
  }
}

export async function updateSiteConfig(data: Partial<SiteConfigData>): Promise<SiteConfigData> {
  const updatePayload = buildPrismaPayload(data);
  const createPayload = buildPrismaPayload({ ...DEFAULT_SITE_CONFIG, ...data });

  const updated = await prisma.siteConfig.upsert({
    where: { id: 'default' },
    update: updatePayload,
    create: {
      id: 'default',
      ...createPayload,
    },
  });

  return hydrateSiteConfig(updated);
}
