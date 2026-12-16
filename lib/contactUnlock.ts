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

  const activeMembership = await getUserActiveMembership(requestingUserId);

  if (!activeMembership) {
    return {
      isUnlocked: false,
      phoneNumber: null,
      reason: 'Please complete your Registration Payment to view verified contact numbers.',
      canUnlock: false,
      unlockFee: 0,
      requiresPayment: false,
    };
  }

  // Active registered member gets direct access to consented contact number (no extra contact unlock fee or validity)
  return {
    isUnlocked: true,
    phoneNumber: target.user.phoneNumber,
    entitlement: null,
    canUnlock: false,
    unlockFee: 0,
    unlockValidityDays: 0,
    membershipPlanId: activeMembership.planId,
    requiresPayment: false,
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
