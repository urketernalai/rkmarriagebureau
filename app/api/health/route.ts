import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ensureDatabaseReady } from '@/lib/dbBootstrap';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureDatabaseReady();
    const [usersCount, profilesCount, plansCount, adminUser] = await Promise.all([
      prisma.user.count(),
      prisma.matrimonyProfile.count(),
      prisma.membershipPlan.count(),
      prisma.user.findFirst({ where: { role: 'ADMIN' }, select: { id: true } }),
    ]);

    return NextResponse.json({
      ok: true,
      databaseReady: true,
      usersCount,
      profilesCount,
      plansCount,
      hasAdmin: Boolean(adminUser),
    });
  } catch (error: any) {
    console.error('[health] Database health check failed:', error);
    return NextResponse.json(
      {
        ok: false,
        databaseReady: false,
        message: error?.message || 'Database check failed',
      },
      { status: 500 }
    );
  }
}
