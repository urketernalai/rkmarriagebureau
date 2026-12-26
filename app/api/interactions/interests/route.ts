import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await requireAuth();
    if (!session.profile) {
      return NextResponse.json({ success: true, received: [], sent: [] });
    }

    const [received, sent] = await Promise.all([
      prisma.interest.findMany({
        where: { receiverProfileId: session.profile.id },
        include: {
          senderProfile: {
            include: {
              photos: { orderBy: [{ isPrimary: 'desc' }, { displayOrder: 'asc' }] },
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.interest.findMany({
        where: { senderProfileId: session.profile.id },
        include: {
          receiverProfile: {
            include: {
              photos: { orderBy: [{ isPrimary: 'desc' }, { displayOrder: 'asc' }] },
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
      }),
    ]);

    return NextResponse.json({
      success: true,
      received: received.map((r) => ({
        id: r.id,
        status: r.status,
        message: r.message,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
        senderProfile: {
          id: r.senderProfile.id,
          matrimonyId: r.senderProfile.matrimonyId,
          fullName: r.senderProfile.fullName,
          age: r.senderProfile.age,
          gender: r.senderProfile.gender,
          location: `${r.senderProfile.city}, ${r.senderProfile.state}`,
          profession: r.senderProfile.profession,
          photoUrl: r.senderProfile.photos[0]?.photoUrl || null,
          photos: r.senderProfile.photos.map((ph) => ph.photoUrl),
        },
      })),
      sent: sent.map((s) => ({
        id: s.id,
        status: s.status,
        message: s.message,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
        receiverProfile: {
          id: s.receiverProfile.id,
          matrimonyId: s.receiverProfile.matrimonyId,
          fullName: s.receiverProfile.fullName,
          age: s.receiverProfile.age,
          gender: s.receiverProfile.gender,
          location: `${s.receiverProfile.city}, ${s.receiverProfile.state}`,
          profession: s.receiverProfile.profession,
          photoUrl: s.receiverProfile.photos[0]?.photoUrl || null,
          photos: s.receiverProfile.photos.map((ph) => ph.photoUrl),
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
