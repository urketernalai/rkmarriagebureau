import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireAdmin();

    const logs = await prisma.adminAuditLog.findMany({
      include: {
        adminUser: {
          select: {
            phoneNumber: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json({ success: true, logs });
  } catch (error: any) {
    if (error.message === 'FORBIDDEN_ADMIN_ONLY' || error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Admin access required' }, { status: 403 });
    }
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
