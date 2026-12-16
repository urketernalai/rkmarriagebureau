import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await requireAuth();

    const shortlists = await prisma.shortlist.findMany({
      where: { userId: session.id },
      include: {
        targetProfile: {
          include: {
            photos: {
              orderBy: [{ isPrimary: 'desc' }, { displayOrder: 'asc' }],
              take: 2,
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const items = shortlists.map((s) => ({
      shortlistId: s.id,
      addedAt: s.createdAt,
      profile: {
        id: s.targetProfile.id,
        matrimonyId: s.targetProfile.matrimonyId,
        fullName: s.targetProfile.fullName,
        age: s.targetProfile.age,
        gender: s.targetProfile.gender,
        height: s.targetProfile.height,
        maritalStatus: s.targetProfile.maritalStatus,
        city: s.targetProfile.city,
        state: s.targetProfile.state,
        highestQualification: s.targetProfile.highestQualification,
        profession: s.targetProfile.profession,
        annualIncomeRange: s.targetProfile.annualIncomeRange,
        photoUrl: s.targetProfile.photos[0]?.photoUrl || null,
        photos: s.targetProfile.photos.map((ph) => ph.photoUrl),
        isVerified: s.targetProfile.isVerified,
        contactStatusText: 'Contact Number Hidden — Complete Registration to Connect.',
      },
    }));

    return NextResponse.json({ success: true, count: items.length, items });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
