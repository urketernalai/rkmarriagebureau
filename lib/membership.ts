import { prisma } from './prisma';

export interface PlanDefinition {
  id: 'basic' | 'premium' | 'extended';
  name: string;
  price: number;
  durationMonths: number;
  contactUnlockPrice: number;
  contactUnlockDays: number;
  isFreeContactUnlock: boolean;
  description: string;
  features: string[];
}

export interface ActiveOfferSummary {
  id: string;
  title: string;
  description: string | null;
  discountPercent: number;
  applicablePlan: string;
  startDate: string;
  endDate: string;
}

export interface LiveMembershipPlan extends PlanDefinition {
  originalPrice: number;
  finalPrice: number;
  discountPercent: number;
  savings: number;
  activeOffer: ActiveOfferSummary | null;
}

export const MEMBERSHIP_PLANS: Record<string, PlanDefinition> = {
  basic: {
    id: 'basic',
    name: 'Basic Registration',
    price: 4999,
    durationMonths: 3,
    contactUnlockPrice: 0,
    contactUnlockDays: 0,
    isFreeContactUnlock: true,
    description: 'Essential registration plan with 3 months validity from registration date.',
    features: [
      'Registration Amount: ₹4,999 (3 Months Validity from Registration Date)',
      'Advanced Matrimonial Match Search',
      'Matrimony ID Search',
      'Unlimited profile browsing',
      'Shortlist suitable profiles',
      'Send & receive Expressions of Interest',
      'View verified contact details with member consent',
      'Verified profile badge',
    ],
  },
  premium: {
    id: 'premium',
    name: 'Premium Registration',
    price: 7999,
    durationMonths: 6,
    contactUnlockPrice: 0,
    contactUnlockDays: 0,
    isFreeContactUnlock: true,
    description: 'Our most popular registration plan with 6 months validity from registration date and priority support.',
    features: [
      'Registration Amount: ₹7,999 (6 Months Validity from Registration Date)',
      'Advanced Matrimonial Match Search',
      'Matrimony ID Search',
      'Unlimited profile browsing',
      'Shortlist suitable profiles',
      'Send & receive Expressions of Interest',
      'View verified contact details with member consent',
      'Priority customer support & profile boosting',
      'Verified profile badge',
    ],
  },
  extended: {
    id: 'extended',
    name: 'Extended Registration',
    price: 9999,
    durationMonths: 12,
    contactUnlockPrice: 0,
    contactUnlockDays: 0,
    isFreeContactUnlock: true,
    description: 'Comprehensive registration package with 12 months validity from registration date and dedicated assistance.',
    features: [
      'Registration Amount: ₹9,999 (12 Months Validity from Registration Date)',
      'Advanced Matrimonial Match Search',
      'Matrimony ID Search',
      'Unlimited profile browsing',
      'Shortlist suitable profiles',
      'Send & receive Expressions of Interest',
      'View verified contact details with member consent',
      'Dedicated relationship manager assistance',
      'Top priority profile placement in search',
      'Verified profile badge',
    ],
  },
};

/**
 * Calculates calendar month addition accurately
 */
export function addCalendarMonths(fromDate: Date, months: number): Date {
  const result = new Date(fromDate);
  const currentMonth = result.getMonth();
  result.setMonth(currentMonth + months);
  return result;
}

/**
 * Calculates membership validity period anchored to the member's registration date.
 * Falls back to current date if adding durationMonths to registrationDate is already in the past (renewals).
 */
export function calculateMembershipPeriodFromRegistration(
  registrationDate: Date | string | null | undefined,
  durationMonths: number,
  now: Date = new Date()
): { startDate: Date; endDate: Date } {
  const baseDate = registrationDate ? new Date(registrationDate) : new Date(now);
  const candidateEnd = addCalendarMonths(baseDate, durationMonths);
  if (candidateEnd > now) {
    return { startDate: baseDate, endDate: candidateEnd };
  }
  return { startDate: now, endDate: addCalendarMonths(now, durationMonths) };
}

/**
 * Adds exact number of days for configurable days-wise contact unlock validity
 */
export function addDays(fromDate: Date, days: number): Date {
  const result = new Date(fromDate);
  result.setDate(result.getDate() + Math.max(1, days));
  return result;
}

/**
 * Checks if a user has an active membership and returns details
 */
export async function getUserActiveMembership(userId: string) {
  const now = new Date();
  const membership = await prisma.membership.findFirst({
    where: {
      userId,
      status: 'ACTIVE',
      endDate: { gte: now },
    },
    include: {
      plan: true,
    },
    orderBy: {
      endDate: 'desc',
    },
  });

  if (!membership) return null;

  const msRemaining = membership.endDate.getTime() - now.getTime();
  const daysRemaining = Math.max(0, Math.ceil(msRemaining / (1000 * 60 * 60 * 24)));
  const isFreePromoReg = membership.paymentId === 'FREE_PROMO_REG';
  const isExtended = membership.planId === 'extended' && !isFreePromoReg;

  return {
    ...membership,
    daysRemaining,
    isExtended,
    isFreePromoReg,
    contactUnlockFee: 0,
    contactUnlockDays: 0,
  };
}

export interface FreeRegistrationStatus {
  enabled: boolean;
  isActiveNow: boolean;
  statusLabel: 'ACTIVE_NOW' | 'SCHEDULED' | 'EXPIRED' | 'INACTIVE';
  title: string;
  planId: 'basic' | 'premium';
  planName: string;
  durationMonths: number;
  contactUnlockPrice: number;
  contactUnlockDays: number;
  startDate: string | null;
  endDate: string | null;
}

/**
 * Returns live status of the Admin-configured Free Profile Registration promo.
 * Strictly enforces mandatory per-plan contact unlock fees (Basic ₹100 or Premium ₹50).
 */
export async function getFreeRegistrationStatus(): Promise<FreeRegistrationStatus> {
  const now = new Date();
  const cfg = await prisma.siteConfig.findUnique({ where: { id: 'default' } });

  const enabled = Boolean(cfg?.freeRegEnabled);
  const planId: 'basic' | 'premium' = cfg?.freeRegPlanId === 'premium' ? 'premium' : 'basic';
  const dbPlan = await prisma.membershipPlan.findUnique({ where: { id: planId } });
  const fallback = MEMBERSHIP_PLANS[planId] || MEMBERSHIP_PLANS.basic;

  const start = cfg?.freeRegStartDate ? new Date(cfg.freeRegStartDate) : null;
  const end = cfg?.freeRegEndDate ? new Date(cfg.freeRegEndDate) : null;

  let statusLabel: FreeRegistrationStatus['statusLabel'] = 'INACTIVE';
  let isWithinWindow = false;

  if (enabled) {
    if (start && now < start) {
      statusLabel = 'SCHEDULED';
      isWithinWindow = false;
    } else if (end && now > end) {
      statusLabel = 'EXPIRED';
      isWithinWindow = false;
    } else {
      statusLabel = 'ACTIVE_NOW';
      isWithinWindow = true;
    }
  }

  return {
    enabled,
    isActiveNow: enabled && isWithinWindow,
    statusLabel,
    title: cfg?.freeRegTitle || 'Limited-Time FREE Profile Registration',
    planId,
    planName: dbPlan?.name || fallback.name,
    durationMonths: dbPlan?.durationMonths || fallback.durationMonths,
    contactUnlockPrice: 0,
    contactUnlockDays: 0,
    startDate: start ? start.toISOString() : null,
    endDate: end ? end.toISOString() : null,
  };
}

/**
 * Activates a ₹0 registration membership for an eligible user when the Admin's
 * Free Registration time period is active.
 */
export async function grantFreePromoMembershipIfEligible(userId: string) {
  const promo = await getFreeRegistrationStatus();
  if (!promo.isActiveNow) {
    return { activated: false, reason: 'PROMO_INACTIVE', promo };
  }

  const now = new Date();
  const existingActive = await prisma.membership.findFirst({
    where: { userId, status: 'ACTIVE', endDate: { gte: now } },
  });
  if (existingActive) {
    return { activated: false, reason: 'ALREADY_ACTIVE_MEMBERSHIP', promo, membership: existingActive };
  }

  const priorFreeClaim = await prisma.membership.findFirst({
    where: { userId, paymentId: 'FREE_PROMO_REG' },
  });
  if (priorFreeClaim) {
    return { activated: false, reason: 'ALREADY_CLAIMED_FREE_PROMO', promo };
  }

  const memberRecord = await prisma.user.findUnique({
    where: { id: userId },
    select: { createdAt: true, profile: { select: { createdAt: true } } },
  });
  const regDate = memberRecord?.profile?.createdAt || memberRecord?.createdAt || now;
  const { startDate, endDate } = calculateMembershipPeriodFromRegistration(regDate, promo.durationMonths, now);
  const created = await prisma.membership.create({
    data: {
      userId,
      planId: promo.planId,
      paymentId: 'FREE_PROMO_REG',
      startDate,
      endDate,
      status: 'ACTIVE',
    },
    include: { plan: true },
  });

  // Record a ₹0 Payment audit entry marked as "Free Registration"
  await prisma.payment.create({
    data: {
      userId,
      orderId: `FREE_REG_${Date.now()}_${userId.slice(0, 6)}`,
      paymentType: 'FREE_REGISTRATION',
      amount: 0,
      status: 'SUCCESS',
      method: 'FREE_PROMO',
      planId: promo.planId,
      notes: `Free Registration (${promo.planName}) — ₹0 Registration Fee (${promo.durationMonths} months validity from registration date)`,
    },
  });

  await prisma.notification.create({
    data: {
      userId,
      title: `${promo.title} Activated!`,
      message: `Your profile registration & ${promo.planName} access is active free of cost (₹0) with ${promo.durationMonths} months validity from registration date.`,
      type: 'MEMBERSHIP',
      link: '/dashboard',
    },
  });

  return { activated: true, promo, membership: created };
}

/**
 * Fetches live MembershipPlan pricing combined with any currently active
 * time-bounded percentage offers from the database.
 */
export async function getLivePlansWithOffers(): Promise<{
  plans: LiveMembershipPlan[];
  activeOffers: ActiveOfferSummary[];
}> {
  const now = new Date();

  const [dbPlans, dbOffers] = await Promise.all([
    prisma.membershipPlan.findMany({
      where: { isActive: true },
      orderBy: { durationMonths: 'asc' },
    }),
    prisma.membershipOffer.findMany({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
      orderBy: [{ discountPercent: 'desc' }, { createdAt: 'desc' }],
    }),
  ]);

  const activeOffers: ActiveOfferSummary[] = dbOffers.map((o) => ({
    id: o.id,
    title: o.title,
    description: o.description,
    discountPercent: o.discountPercent,
    applicablePlan: o.applicablePlan,
    startDate: o.startDate.toISOString(),
    endDate: o.endDate.toISOString(),
  }));

  const basePlans: PlanDefinition[] =
    dbPlans.length > 0
      ? dbPlans.map((p) => {
          let parsedFeatures: string[] = [];
          try {
            parsedFeatures = JSON.parse(p.features || '[]');
          } catch {
            parsedFeatures = MEMBERSHIP_PLANS[p.id]?.features || [];
          }
          return {
            id: p.id as 'basic' | 'premium' | 'extended',
            name: p.name,
            price: p.price,
            durationMonths: p.durationMonths,
            contactUnlockPrice: p.contactUnlockPrice,
            contactUnlockDays: p.contactUnlockDays || (p.id === 'extended' ? 365 : 30),
            isFreeContactUnlock: p.isFreeContactUnlock,
            description: p.description,
            features: parsedFeatures,
          };
        })
      : Object.values(MEMBERSHIP_PLANS);

  const plans: LiveMembershipPlan[] = basePlans.map((plan) => {
    const matchingOffer =
      activeOffers.find((o) => o.applicablePlan === plan.id) ||
      activeOffers.find((o) => o.applicablePlan === 'ALL') ||
      null;

    // Pick best discount among exact-plan and ALL offers
    const bestOffer = activeOffers
      .filter((o) => o.applicablePlan === 'ALL' || o.applicablePlan === plan.id)
      .sort((a, b) => b.discountPercent - a.discountPercent)[0] || matchingOffer;

    const discountPercent = bestOffer ? Math.min(90, Math.max(0, bestOffer.discountPercent)) : 0;
    const originalPrice = plan.price;
    const finalPrice =
      discountPercent > 0
        ? Math.max(1, Math.round(originalPrice * (1 - discountPercent / 100)))
        : originalPrice;
    const savings = Math.max(0, originalPrice - finalPrice);

    return {
      ...plan,
      originalPrice,
      finalPrice,
      discountPercent,
      savings,
      activeOffer: bestOffer,
    };
  });

  return { plans, activeOffers };
}

export async function getLivePlanById(planId: string): Promise<LiveMembershipPlan | null> {
  const { plans } = await getLivePlansWithOffers();
  return plans.find((p) => p.id === planId) || null;
}
