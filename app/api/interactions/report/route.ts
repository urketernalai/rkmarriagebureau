import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const { targetProfileId, reason, details } = body;

    if (!targetProfileId || !reason) {
      return NextResponse.json(
        { success: false, message: 'Target profile ID and reason are required.' },
        { status: 400 }
      );
    }

    const report = await prisma.report.create({
      data: {
        reporterUserId: session.id,
        reportedProfileId: targetProfileId,
        reason,
        details: details || null,
        status: 'PENDING',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Report submitted successfully. Our safety & moderation team will review it promptly.',
      reportId: report.id,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
