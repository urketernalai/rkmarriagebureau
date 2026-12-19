import crypto from 'crypto';
import Razorpay from 'razorpay';
import { prisma } from './prisma';
import {
  MEMBERSHIP_PLANS,
  addCalendarMonths,
  addDays,
  calculateMembershipPeriodFromRegistration,
  getUserActiveMembership,
  getLivePlanById,
} from './membership';
import { grantContactUnlock } from './contactUnlock';

const SANDBOX_TEST_KEY = 'rzp_test_MatrimonyKey123';
const SANDBOX_TEST_SECRET = 'rzp_test_secret_SecKey456';

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || SANDBOX_TEST_KEY;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || SANDBOX_TEST_SECRET;

export function isSandboxRazorpay(): boolean {
  return RAZORPAY_KEY_ID === SANDBOX_TEST_KEY || RAZORPAY_KEY_SECRET === SANDBOX_TEST_SECRET;
}

export interface CreateOrderParams {
  userId: string;
  paymentType: 'MEMBERSHIP' | 'CONTACT_UNLOCK';
  planId?: string; // required if MEMBERSHIP
  targetProfileId?: string; // required if CONTACT_UNLOCK
}

/**
 * Creates a unique payment order on backend for Razorpay checkout
 */
export async function createPaymentOrder(params: CreateOrderParams) {
  let amount = 0;
  let notes: Record<string, string> = {
    userId: params.userId,
    paymentType: params.paymentType,
  };

  if (params.paymentType === 'MEMBERSHIP') {
    if (!params.planId || !MEMBERSHIP_PLANS[params.planId]) {
      throw new Error('Invalid membership plan selected.');
    }
    const livePlan = await getLivePlanById(params.planId);
    if (!livePlan) {
      throw new Error('Membership plan is currently unavailable.');
    }
    amount = livePlan.finalPrice;
    notes.planId = livePlan.id;
    notes.planName = livePlan.name;
    notes.originalPrice = String(livePlan.originalPrice);
    notes.discountPercent = String(livePlan.discountPercent);
    if (livePlan.activeOffer) {
      notes.offerId = livePlan.activeOffer.id;
      notes.offerTitle = livePlan.activeOffer.title;
    }
  } else if (params.paymentType === 'CONTACT_UNLOCK') {
    if (!params.targetProfileId) {
      throw new Error('Target profile ID is required.');
    }

    const activeMembership = await getUserActiveMembership(params.userId);
    if (!activeMembership) {
      throw new Error('Please complete your Registration Payment to view contact details.');
    }

    // Contact unlock fees and validity have been removed — active registered members view consented contacts directly
    const entitlement = await grantContactUnlock(params.userId, params.targetProfileId, {
      membershipId: activeMembership.id,
      accessType: 'EXTENDED_FREE_BENEFIT',
    });
    return {
      isFreeUnlock: true,
      entitlement,
      message: 'Contact number unlocked with your active Registration!',
    };
  }

  // Create unique orderId (use live Razorpay SDK if real keys are configured)
  let uniqueOrderId = `order_mb_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
  const sandboxMode = isSandboxRazorpay();

  if (!sandboxMode) {
    const razorpay = new Razorpay({
      key_id: RAZORPAY_KEY_ID,
      key_secret: RAZORPAY_KEY_SECRET,
    });
    const rzpOrder = await razorpay.orders.create({
      amount: amount * 100,
      currency: 'INR',
      receipt: `mb_rcpt_${Date.now()}`,
      notes,
    });
    uniqueOrderId = rzpOrder.id;
  }

  // Store Pending Payment record in Database
  const paymentRecord = await prisma.payment.create({
    data: {
      userId: params.userId,
      orderId: uniqueOrderId,
      paymentType: params.paymentType,
      amount: amount,
      currency: 'INR',
      status: 'PENDING',
      planId: params.planId,
      targetProfileId: params.targetProfileId,
      notes: JSON.stringify(notes),
    },
  });

  return {
    isFreeUnlock: false,
    isSandboxMode: sandboxMode,
    orderId: uniqueOrderId,
    amount: amount,
    amountInPaise: amount * 100,
    currency: 'INR',
    keyId: RAZORPAY_KEY_ID,
    paymentRecordId: paymentRecord.id,
    notes,
  };
}

/**
 * Verifies Razorpay payment signature
 */
export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string): boolean {
  // Allow test signatures ONLY when running in sandbox evaluation mode
  if (isSandboxRazorpay() && (signature.startsWith('sandbox_sig_') || signature === 'test_mock_verified')) {
    return true;
  }

  const generatedSignature = crypto
    .createHmac('sha256', RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  return generatedSignature === signature;
}

/**
 * Confirms payment and activates membership or contact unlock
 */
export async function confirmPayment(params: {
  userId: string;
  orderId: string;
  gatewayTxnId: string;
  signature: string;
  method?: string;
}) {
  const isSignatureValid = verifyRazorpaySignature(params.orderId, params.gatewayTxnId, params.signature);

  if (!isSignatureValid) {
    throw new Error('Payment verification failed. Invalid cryptographic signature.');
  }

  // Fetch payment record
  const payment = await prisma.payment.findUnique({
    where: { orderId: params.orderId },
  });

  if (!payment) {
    throw new Error('Payment order not found in database.');
  }

  if (payment.status === 'SUCCESS') {
    // Idempotent: already processed
    return { success: true, alreadyProcessed: true, payment };
  }

  const now = new Date();

  // Process transaction atomically
  return await prisma.$transaction(async (tx) => {
    // 1. Update Payment Record to SUCCESS
    const updatedPayment = await tx.payment.update({
      where: { id: payment.id },
      data: {
        gatewayTxnId: params.gatewayTxnId,
        status: 'SUCCESS',
        method: params.method || 'UPI',
      },
    });

    if (payment.paymentType === 'MEMBERSHIP') {
      const dbPlan = await tx.membershipPlan.findUnique({ where: { id: payment.planId || 'basic' } });
      const plan = dbPlan || MEMBERSHIP_PLANS[payment.planId || 'basic'];
      const memberRecord = await tx.user.findUnique({
        where: { id: params.userId },
        select: { createdAt: true, profile: { select: { createdAt: true } } },
      });
      const regDate = memberRecord?.profile?.createdAt || memberRecord?.createdAt || now;
      const { startDate, endDate } = calculateMembershipPeriodFromRegistration(regDate, plan.durationMonths, now);

      // Deactivate any previous active memberships
      await tx.membership.updateMany({
        where: { userId: params.userId, status: 'ACTIVE' },
        data: { status: 'EXPIRED' },
      });

      // Create new Membership
      const newMembership = await tx.membership.create({
        data: {
          userId: params.userId,
          planId: plan.id,
          paymentId: updatedPayment.id,
          startDate,
          endDate,
          status: 'ACTIVE',
        },
      });

      // Notification
      await tx.notification.create({
        data: {
          userId: params.userId,
          title: `${plan.name} Activated!`,
          message: `Your ${plan.name} has been activated (${plan.durationMonths} months validity from registration date until ${endDate.toLocaleDateString('en-IN')}).`,
          type: 'MEMBERSHIP',
          link: '/dashboard',
        },
      });

      return {
        success: true,
        type: 'MEMBERSHIP',
        membership: newMembership,
        payment: updatedPayment,
      };
    } else if (payment.paymentType === 'CONTACT_UNLOCK') {
      if (!payment.targetProfileId) {
        throw new Error('Missing target profile for contact unlock payment.');
      }

      // Days-wise Contact Unlock Pass (configurable by Admin, default 30 days)
      const activeMem = await getUserActiveMembership(params.userId);
      const unlockDays = activeMem?.plan?.contactUnlockDays || 30;
      const endDate = addDays(now, unlockDays);

      // Upsert entitlement as PAID_CONTACT_PASS
      const entitlement = await tx.contactEntitlement.upsert({
        where: {
          requestingUserId_targetProfileId: {
            requestingUserId: params.userId,
            targetProfileId: payment.targetProfileId,
          },
        },
        update: {
          paymentId: updatedPayment.id,
          membershipId: activeMem?.id || null,
          accessType: 'PAID_CONTACT_PASS',
          startDate: now,
          endDate: endDate,
          consentStatus: 'GRANTED',
          isRevoked: false,
        },
        create: {
          requestingUserId: params.userId,
          targetProfileId: payment.targetProfileId,
          paymentId: updatedPayment.id,
          membershipId: activeMem?.id || null,
          accessType: 'PAID_CONTACT_PASS',
          startDate: now,
          endDate: endDate,
          consentStatus: 'GRANTED',
          isRevoked: false,
        },
      });

      // Fetch target profile phone
      const target = await tx.matrimonyProfile.findUnique({
        where: { id: payment.targetProfileId },
        include: { user: true },
      });

      // Notification
      await tx.notification.create({
        data: {
          userId: params.userId,
          title: 'Contact Unlock Pass Activated',
          message: `Your Contact Unlock Pass is active for ${unlockDays} days! Unlocked ${target?.fullName || 'profile'} (${target?.matrimonyId || ''}).`,
          type: 'UNLOCK',
          link: `/profile/${target?.matrimonyId}`,
        },
      });

      return {
        success: true,
        type: 'CONTACT_UNLOCK',
        entitlement,
        payment: updatedPayment,
        unlockedPhoneNumber: target?.user?.phoneNumber || null,
      };
    }

    return { success: true, payment: updatedPayment };
  });
}
