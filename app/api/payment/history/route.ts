import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await requireAuth();

    // Fetch payments, memberships, and contact entitlements separately
    const [payments, memberships, contactEntitlements] = await Promise.all([
      prisma.payment.findMany({
        where: { userId: session.id },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.membership.findMany({
        where: { userId: session.id },
        include: { plan: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.contactEntitlement.findMany({
        where: { requestingUserId: session.id },
        include: {
          targetProfile: {
            select: {
              id: true,
              matrimonyId: true,
              fullName: true,
              gender: true,
              city: true,
              state: true,
              profession: true,
              photos: { where: { isPrimary: true }, take: 1 },
              user: { select: { phoneNumber: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return NextResponse.json({
      success: true,
      payments,
      memberships,
      contactEntitlements: contactEntitlements.map((ce) => ({
        id: ce.id,
        accessType: ce.accessType,
        startDate: ce.startDate,
        endDate: ce.endDate,
        isExpired: new Date() > ce.endDate,
        targetProfile: {
          id: ce.targetProfile.id,
          matrimonyId: ce.targetProfile.matrimonyId,
          fullName: ce.targetProfile.fullName,
          gender: ce.targetProfile.gender,
          location: `${ce.targetProfile.city}, ${ce.targetProfile.state}`,
          profession: ce.targetProfile.profession,
          photoUrl: ce.targetProfile.photos[0]?.photoUrl || null,
          // Only show phoneNumber if not expired
          phoneNumber: new Date() <= ce.endDate ? ce.targetProfile.user.phoneNumber : 'Expired',
        },
      })),
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
