import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const { targetProfileId, action } = body; // action: 'add' | 'remove'

    if (!targetProfileId) {
      return NextResponse.json({ success: false, message: 'targetProfileId is required' }, { status: 400 });
    }

    if (action === 'remove') {
      await prisma.shortlist.deleteMany({
        where: {
          userId: session.id,
          targetProfileId,
        },
      });
      return NextResponse.json({ success: true, isShortlisted: false, message: 'Removed from shortlist.' });
    }

    // Add to shortlist
    await prisma.shortlist.upsert({
      where: {
        userId_targetProfileId: {
          userId: session.id,
          targetProfileId,
        },
      },
      update: {},
      create: {
        userId: session.id,
        targetProfileId,
      },
    });

    return NextResponse.json({ success: true, isShortlisted: true, message: 'Profile added to shortlist.' });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
