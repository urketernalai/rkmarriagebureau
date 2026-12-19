import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getUserActiveMembership } from '@/lib/membership';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await requireAuth();

    const profile = await prisma.matrimonyProfile.findUnique({
      where: { userId: session.id },
      include: {
        photos: {
          orderBy: [{ isPrimary: 'desc' }, { displayOrder: 'asc' }],
        },
        partnerPreferences: true,
      },
    });

    const [activeMembership, latestMembership] = await Promise.all([
      getUserActiveMembership(session.id),
      prisma.membership.findFirst({
        where: { userId: session.id },
        orderBy: { endDate: 'desc' },
        include: { plan: true },
      }),
    ]);

    return NextResponse.json({
      success: true,
      profile,
      activeMembership,
      latestMembership,
      registrationDate: profile?.createdAt || session.createdAt,
      phoneNumber: session.phoneNumber,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
