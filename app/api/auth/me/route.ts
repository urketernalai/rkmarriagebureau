import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ensureDatabaseReady } from '@/lib/dbBootstrap';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureDatabaseReady();
    const session = await getSessionUser();

    if (!session) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    // Get unread notification count
    const unreadNotifications = await prisma.notification.count({
      where: { userId: session.id, isRead: false },
    });

    return NextResponse.json({
      authenticated: true,
      user: {
        id: session.id,
        phoneNumber: session.phoneNumber,
        role: session.role,
        accountStatus: session.accountStatus,
        createdAt: session.createdAt,
        profile: session.profile,
        activeMembership: session.activeMembership,
        latestMembership: session.latestMembership,
        unreadNotifications,
      },
    });
  } catch (error) {
    console.error('Error fetching auth session:', error);
    return NextResponse.json({ authenticated: false, user: null }, { status: 500 });
  }
}
