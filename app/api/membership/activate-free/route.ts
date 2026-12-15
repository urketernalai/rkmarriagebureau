import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { grantFreePromoMembershipIfEligible } from '@/lib/membership';

export async function POST() {
  try {
    const session = await requireAuth();

    const profile = await prisma.matrimonyProfile.findUnique({
      where: { userId: session.id },
    });

    if (!profile || !profile.isCompleted) {
      return NextResponse.json(
        {
          success: false,
          message: 'Please complete your Matrimony Profile registration first before activating membership.',
          requiresProfile: true,
        },
        { status: 400 }
      );
    }

    const result = await grantFreePromoMembershipIfEligible(session.id);

    if (!result.activated) {
      const msg =
        result.reason === 'ALREADY_ACTIVE_MEMBERSHIP'
          ? 'You already have an active membership plan.'
          : result.reason === 'ALREADY_CLAIMED_FREE_PROMO'
          ? 'You have already used the Free Registration promotional plan on this account.'
          : 'Free Profile Registration offer is not currently active.';
      return NextResponse.json({ success: false, message: msg }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: `${result.promo.title} activated! Search access is now active free of cost (₹0). Contact unlock fee remains mandatory at ₹${result.promo.contactUnlockPrice}/profile.`,
      membership: result.membership,
      contactUnlockFee: result.promo.contactUnlockPrice,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Please log in first.' }, { status: 401 });
    }
    console.error('Free activation error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to activate free registration membership.' },
      { status: 500 }
    );
  }
}
