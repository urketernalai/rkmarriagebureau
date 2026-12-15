import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireAdmin();

    const reports = await prisma.report.findMany({
      include: {
        reporterUser: {
          select: {
            phoneNumber: true,
            profile: { select: { fullName: true, matrimonyId: true } },
          },
        },
        reportedProfile: {
          select: {
            id: true,
            matrimonyId: true,
            fullName: true,
            gender: true,
            user: { select: { phoneNumber: true, accountStatus: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, reports });
  } catch (error: any) {
    if (error.message === 'FORBIDDEN_ADMIN_ONLY' || error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Admin access required' }, { status: 403 });
    }
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const { reportId, status, adminNotes } = body; // status: 'REVIEWED' | 'ACTION_TAKEN' | 'DISMISSED'

    if (!reportId || !status) {
      return NextResponse.json({ success: false, message: 'reportId and status are required' }, { status: 400 });
    }

    const updated = await prisma.report.update({
      where: { id: reportId },
      data: {
        status,
        adminNotes: adminNotes || null,
      },
    });

    await prisma.adminAuditLog.create({
      data: {
        adminUserId: admin.id,
        action: `REPORT_UPDATE_${status}`,
        entityType: 'Report',
        entityId: reportId,
        details: `Updated report status to ${status}. Notes: ${adminNotes || 'None'}`,
      },
    });

    return NextResponse.json({ success: true, report: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
