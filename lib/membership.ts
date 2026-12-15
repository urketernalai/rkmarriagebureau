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
    name: 'Basic Membership',
    price: 4999,
    durationMonths: 2,
    contactUnlockPrice: 100,
    contactUnlockDays: 30,
    isFreeContactUnlock: false,
    description: 'Essential membership plan for serious singles and families exploring matches.',
    features: [
      'Full 2 months validity',
      'Advanced Matrimonial Match Search',
      'Matrimony ID Search',
      'Unlimited profile browsing',
      'Shortlist suitable profiles',
      'Send & receive Expressions of Interest',
      'Contact unlock recharge ₹100 valid up to 30 days',
      'Access verified contacts for configured unlock days',
      'Verified profile badge',
    ],
  },
  premium: {
    id: 'premium',
    name: 'Premium Membership',
    price: 7999,
    durationMonths: 6,
    contactUnlockPrice: 50,
    contactUnlockDays: 30,
    isFreeContactUnlock: false,
    description: 'Our most popular plan offering extended validity and discounted contact unlocks.',
    features: [
      'Full 6 months validity',
      'Advanced Matrimonial Match Search',
      'Matrimony ID Search',
      'Unlimited profile browsing',
      'Shortlist suitable profiles',
      'Send & receive Expressions of Interest',
      '50% Discount: Contact unlock recharge only ₹50 valid up to 30 days',
      'Access verified contacts for configured unlock days',
      'Priority customer support & profile boosting',
      'Verified profile badge',
    ],
  },
  extended: {
    id: 'extended',
    name: 'Extended Membership',
    price: 9999,
    durationMonths: 12,
    contactUnlockPrice: 0,
    contactUnlockDays: 365,
    isFreeContactUnlock: true,
    description: 'Comprehensive 1-year premium package with 100% FREE contact unlocks for eligible profiles.',
    features: [
      'Full 12 months (1 year) validity',
      'Advanced Matrimonial Match Search',
      'Matrimony ID Search',
      'Unlimited profile browsing',
      'Shortlist suitable profiles',
      'Send & receive Expressions of Interest',
      '100% FREE contact unlocks during active membership',
      'Zero contact unlock recharge fees (₹0)',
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
  const contactUnlockFee = isExtended
    ? 0
    : Math.max(50, membership.plan.contactUnlockPrice || 100);
  const contactUnlockDays = membership.plan.contactUnlockDays || (isExtended ? 365 : 30);

  return {
    ...membership,
    daysRemaining,
    isExtended,
    isFreePromoReg,
    contactUnlockFee,
    contactUnlockDays,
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
    contactUnlockPrice: Math.max(50, dbPlan?.contactUnlockPrice ?? fallback.contactUnlockPrice),
    contactUnlockDays: dbPlan?.contactUnlockDays ?? fallback.contactUnlockDays ?? 30,
    startDate: start ? start.toISOString() : null,
    endDate: end ? end.toISOString() : null,
  };
}

/**
 * Activates a ₹0 registration membership for an eligible user when the Admin's
 * Free Registration time period is active. Contact unlock fee remains mandatory.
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

  const endDate = addCalendarMonths(now, promo.durationMonths);
  const created = await prisma.membership.create({
    data: {
      userId,
      planId: promo.planId,
      paymentId: 'FREE_PROMO_REG',
      startDate: now,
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
      notes: `Free Registration (${promo.planName}) — Mandatory contact unlock fee: ₹${promo.contactUnlockPrice}`,
    },
  });

  await prisma.notification.create({
    data: {
      userId,
      title: `${promo.title} Activated!`,
      message: `Your profile registration & ${promo.planName} search access is active free of cost (₹0) for ${promo.durationMonths} months. Note: Contact unlock recharge of ₹${promo.contactUnlockPrice} (valid ${promo.contactUnlockDays} days) remains mandatory.`,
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
