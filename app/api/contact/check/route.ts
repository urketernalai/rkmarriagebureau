import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { checkContactAccess } from '@/lib/contactUnlock';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const profileId = searchParams.get('profileId');

    if (!profileId) {
      return NextResponse.json({ success: false, message: 'profileId is required' }, { status: 400 });
    }

    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({
        success: true,
        isUnlocked: false,
        phoneNumber: null,
        requiresCredentialPrompt: true,
        reason: 'Enter your registered phone number and password to view this contact number.',
        canUnlock: false,
        unlockFee: 0,
        requiresPayment: false,
      });
    }

    const target = await prisma.matrimonyProfile.findUnique({
      where: { id: profileId },
      select: { userId: true },
    });

    // Admins and own-profile viewers can inspect contact status directly;
    // all other members must verify their registered phone & password via POST /api/contact/verify-reveal.
    if (session && (session.role === 'ADMIN' || (target && target.userId === session.id))) {
      const result = await checkContactAccess(session.id, profileId);
      return NextResponse.json({
        success: true,
        ...result,
      });
    }

    return NextResponse.json({
      success: true,
      isUnlocked: false,
      phoneNumber: null,
      requiresCredentialPrompt: true,
      reason: 'Enter your registered phone number and password to view this contact number.',
      canUnlock: false,
      unlockFee: 0,
      requiresPayment: false,
    });
  } catch (error: any) {
    console.error('Error checking contact access:', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
