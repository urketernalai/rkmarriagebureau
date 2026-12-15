import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getUserActiveMembership } from '@/lib/membership';
import { grantContactUnlock } from '@/lib/contactUnlock';

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const { targetProfileId } = body;

    if (!targetProfileId) {
      return NextResponse.json({ success: false, message: 'targetProfileId is required' }, { status: 400 });
    }

    const activeMembership = await getUserActiveMembership(session.id);
    if (!activeMembership) {
      return NextResponse.json(
        { success: false, message: 'An active membership is required to unlock contact details.' },
        { status: 403 }
      );
    }

    // Check target profile consent
    const target = await prisma.matrimonyProfile.findUnique({
      where: { id: targetProfileId },
      include: { user: true },
    });

    if (!target) {
      return NextResponse.json({ success: false, message: 'Target profile not found.' }, { status: 404 });
    }

    if (!target.contactSharingConsent) {
      return NextResponse.json(
        { success: false, message: 'Profile owner has paused direct phone number sharing.' },
        { status: 403 }
      );
    }

    // If Extended Member: 100% Free unlock!
    if (activeMembership.planId === 'extended') {
      const entitlement = await grantContactUnlock(session.id, targetProfileId, {
        membershipId: activeMembership.id,
        accessType: 'EXTENDED_FREE_BENEFIT',
      });

      return NextResponse.json({
        success: true,
        isFreeUnlock: true,
        phoneNumber: target.user.phoneNumber,
        entitlement,
        message: 'Contact unlocked successfully with your 12-Month Extended Free Benefit!',
      });
    }

    // For Basic and Premium members, unlocking requires paid checkout
    return NextResponse.json({
      success: false,
      requiresPayment: true,
      unlockFee: activeMembership.plan.contactUnlockPrice,
      message: `Contact unlock requires payment of ₹${activeMembership.plan.contactUnlockPrice}. Please proceed to payment.`,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, message: error.message || 'Server error' }, { status: 500 });
  }
}
