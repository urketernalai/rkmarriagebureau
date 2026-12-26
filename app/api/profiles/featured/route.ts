import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ensureDatabaseReady } from '@/lib/dbBootstrap';

export const dynamic = 'force-dynamic';

/**
 * Returns eligible, published, active profiles from the database for homepage preview (8 cards shown, all active profiles slideable).
 * Strictly hides phone numbers and respects photoPrivacy settings.
 */
export async function GET() {
  try {
    await ensureDatabaseReady();
    const profiles = await prisma.matrimonyProfile.findMany({
      where: {
        isCompleted: true,
        isApproved: true,
        isPublished: true,
        age: { gte: 18 },
        user: {
          accountStatus: 'ACTIVE',
        },
      },
      include: {
        photos: {
          orderBy: [{ isPrimary: 'desc' }, { displayOrder: 'asc' }],
        },
      },
      orderBy: [{ isVerified: 'desc' }, { createdAt: 'desc' }, { matrimonyId: 'asc' }],
      take: 100,
    });

    const items = profiles.map((p) => ({
      id: p.id,
      matrimonyId: p.matrimonyId,
      fullName: p.fullName,
      age: p.age,
      height: p.height,
      gender: p.gender,
      religion: p.caste ? `${p.religion}, ${p.caste}` : p.religion,
      location: `${p.city}, ${p.state}`,
      profession: p.jobTitle || p.profession,
      qualification: p.college ? `${p.highestQualification}, ${p.college}` : p.highestQualification,
      isVerified: p.isVerified,
      photo: !p.photoPrivacy || p.photoPrivacy === 'ALL' ? p.photos[0]?.photoUrl || null : null,
      photos: !p.photoPrivacy || p.photoPrivacy === 'ALL' ? p.photos.map((ph) => ph.photoUrl) : [],
      photoPrivacy: p.photoPrivacy,
    }));

    return NextResponse.json({
      success: true,
      totalActive: items.length,
      profiles: items,
    });
  } catch (err) {
    console.error('Error loading featured profiles:', err);
    return NextResponse.json({ success: false, profiles: [] }, { status: 500 });
  }
}
