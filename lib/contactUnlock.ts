import { prisma } from './prisma';
import { addDays, getUserActiveMembership } from './membership';

export interface ContactCheckResult {
  isUnlocked: boolean;
  phoneNumber: string | null;
  reason?: string;
  entitlement?: {
    id: string;
    accessType: string;
    endDate: Date;
    daysRemaining: number;
  } | null;
  canUnlock: boolean;
  unlockFee: number;
  unlockValidityDays?: number;
  membershipPlanId?: string;
  requiresPayment: boolean;
}

/**
 * Checks whether a viewer (requesting user) has active authorization to view
 * a target profile's phone number.
 */
export async function checkContactAccess(
  requestingUserId: string | null | undefined,
  targetProfileId: string
): Promise<ContactCheckResult> {
  // 1. If unauthenticated, cannot view
  if (!requestingUserId) {
    return {
      isUnlocked: false,
      phoneNumber: null,
      reason: 'Authentication required',
      canUnlock: false,
      unlockFee: 0,
      requiresPayment: false,
    };
  }

  // 2. Fetch target profile
  const target = await prisma.matrimonyProfile.findUnique({
    where: { id: targetProfileId },
    include: { user: true },
  });

  if (!target || !target.user) {
    return {
      isUnlocked: false,
      phoneNumber: null,
      reason: 'Profile not found or unavailable',
      canUnlock: false,
      unlockFee: 0,
      requiresPayment: false,
    };
  }

  // 3. If viewing own profile or requesting user is an Admin, unlocked directly
  const viewer = await prisma.user.findUnique({
    where: { id: requestingUserId },
    select: { role: true },
  });
  if (target.userId === requestingUserId || viewer?.role === 'ADMIN') {
    return {
      isUnlocked: true,
      phoneNumber: target.user.phoneNumber,
      canUnlock: false,
      unlockFee: 0,
      requiresPayment: false,
    };
  }

  // 4. Verify contact-sharing consent of the profile owner
  if (!target.contactSharingConsent) {
    return {
      isUnlocked: false,
      phoneNumber: null,
      reason: 'Profile owner has paused direct contact sharing. You may Express Interest instead.',
      canUnlock: false,
      unlockFee: 0,
      requiresPayment: false,
    };
  }

  const now = new Date();

  // 5. Check existing valid Contact Unlock Pass (not per-profile!) OR specific target entitlement
  const existingEntitlement = await prisma.contactEntitlement.findFirst({
    where: {
      requestingUserId,
      consentStatus: 'GRANTED',
      isRevoked: false,
      endDate: { gte: now },
      OR: [
        { accessType: 'PAID_CONTACT_PASS' },
        { targetProfileId },
      ],
    },
    include: {
      membership: true,
    },
    orderBy: { endDate: 'desc' },
  });

  if (existingEntitlement) {
    // If access was granted as EXTENDED_FREE_BENEFIT, check if membership is still active
    if (existingEntitlement.accessType === 'EXTENDED_FREE_BENEFIT') {
      const activeMembership = await getUserActiveMembership(requestingUserId);
      if (!activeMembership || activeMembership.planId !== 'extended') {
        // Free benefit has ended because extended membership expired
        // falls through to re-evaluate unlock options
      } else {
        const daysRemaining = Math.max(0, Math.ceil((existingEntitlement.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
        return {
          isUnlocked: true,
          phoneNumber: target.user.phoneNumber,
          entitlement: {
            id: existingEntitlement.id,
            accessType: existingEntitlement.accessType,
            endDate: existingEntitlement.endDate,
            daysRemaining,
          },
          canUnlock: false,
          unlockFee: 0,
          requiresPayment: false,
        };
      }
    } else {
      // PAID_PER_PROFILE: 1 calendar month validity stays valid even if membership expires
      const daysRemaining = Math.max(0, Math.ceil((existingEntitlement.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
      return {
        isUnlocked: true,
        phoneNumber: target.user.phoneNumber,
        entitlement: {
          id: existingEntitlement.id,
          accessType: existingEntitlement.accessType,
          endDate: existingEntitlement.endDate,
          daysRemaining,
        },
        canUnlock: false,
        unlockFee: 0,
        requiresPayment: false,
      };
    }
  }

  // 6. User does NOT have active entitlement yet.
  // Check user's current membership to determine unlock price and eligibility.
  const activeMembership = await getUserActiveMembership(requestingUserId);

  if (!activeMembership) {
    return {
      isUnlocked: false,
      phoneNumber: null,
      reason: 'Active membership required to unlock contact details.',
      canUnlock: false,
      unlockFee: 0,
      requiresPayment: false,
    };
  }

  // Active membership exists:
  // Basic: ₹100 / Premium: ₹50 for configured days (not per-profile). Free promo registrations NEVER grant free unlocks!
  const isExtended = activeMembership.planId === 'extended' && activeMembership.paymentId !== 'FREE_PROMO_REG';
  const fee = isExtended ? 0 : Math.max(50, activeMembership.plan.contactUnlockPrice || 100);
  const unlockValidityDays = activeMembership.plan.contactUnlockDays || (isExtended ? 365 : 30);

  return {
    isUnlocked: false,
    phoneNumber: null,
    canUnlock: true,
    unlockFee: fee,
    unlockValidityDays,
    membershipPlanId: activeMembership.planId,
    requiresPayment: !isExtended,
  };
}

/**
 * Executes a Contact Unlock Pass (for Extended free unlock or upon verified payment)
 */
export async function grantContactUnlock(
  requestingUserId: string,
  targetProfileId: string,
  options: {
    paymentId?: string;
    membershipId?: string;
    validityDays?: number;
    accessType: 'PAID_CONTACT_PASS' | 'PAID_PER_PROFILE' | 'EXTENDED_FREE_BENEFIT';
  }
) {
  const now = new Date();
  let endDate: Date;

  if (options.accessType === 'EXTENDED_FREE_BENEFIT') {
    // End date matches the active membership end date
    const activeMembership = await getUserActiveMembership(requestingUserId);
    if (!activeMembership) {
      throw new Error('Active Extended membership required for free contact unlock.');
    }
    endDate = activeMembership.endDate;
  } else {
    // Configurable days validity (default 30 days / up to 1 month)
    endDate = addDays(now, options.validityDays || 30);
  }

  // Upsert the entitlement record
  const entitlement = await prisma.contactEntitlement.upsert({
    where: {
      requestingUserId_targetProfileId: {
        requestingUserId,
        targetProfileId,
      },
    },
    update: {
      paymentId: options.paymentId,
      membershipId: options.membershipId,
      accessType: options.accessType,
      startDate: now,
      endDate: endDate,
      consentStatus: 'GRANTED',
      isRevoked: false,
    },
    create: {
      requestingUserId,
      targetProfileId,
      paymentId: options.paymentId,
      membershipId: options.membershipId,
      accessType: options.accessType,
      startDate: now,
      endDate: endDate,
      consentStatus: 'GRANTED',
      isRevoked: false,
    },
  });

  // Notify the target profile owner that someone unlocked their contact
  try {
    const target = await prisma.matrimonyProfile.findUnique({
      where: { id: targetProfileId },
      include: { user: true },
    });
    const requester = await prisma.user.findUnique({
      where: { id: requestingUserId },
      include: { profile: true },
    });

    if (target && requester && requester.profile) {
      await prisma.notification.create({
        data: {
          userId: target.userId,
          title: 'Contact Details Unlocked',
          message: `${requester.profile.fullName} (${requester.profile.matrimonyId}) has unlocked your verified contact details.`,
          type: 'UNLOCK',
          link: `/profile/${requester.profile.matrimonyId}`,
        },
      });
    }
  } catch (err) {
    console.error('Failed to send contact unlock notification:', err);
  }

  return entitlement;
}
