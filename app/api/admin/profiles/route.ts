import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { normalizeMatrimonyId } from '@/lib/matrimonyId';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const admin = await requireAdmin();
    const { searchParams } = new URL(request.url);

    const query = searchParams.get('q'); // Matrimony ID or name or phone
    const filter = searchParams.get('filter'); // all, unverified, pendingApproval, suspended
    const page = Math.max(1, Number(searchParams.get('page') || '1'));
    const limit = Math.max(1, Math.min(50, Number(searchParams.get('limit') || '20')));
    const skip = (page - 1) * limit;

    const whereClause: any = {};

    if (query && query.trim()) {
      const trimmed = query.trim();
      const normalized = normalizeMatrimonyId(trimmed);

      whereClause.OR = [
        { matrimonyId: { contains: normalized } },
        { fullName: { contains: trimmed } },
        { user: { phoneNumber: { contains: trimmed } } },
      ];
    }

    if (filter === 'unverified') {
      whereClause.isVerified = false;
    } else if (filter === 'pendingApproval') {
      whereClause.isApproved = false;
    } else if (filter === 'suspended') {
      whereClause.user = { accountStatus: 'SUSPENDED' };
    }

    const [totalCount, profiles] = await Promise.all([
      prisma.matrimonyProfile.count({ where: whereClause }),
      prisma.matrimonyProfile.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              phoneNumber: true,
              accountStatus: true,
              role: true,
              createdAt: true,
              memberships: {
                orderBy: { createdAt: 'desc' },
                take: 3,
                include: { plan: true },
              },
            },
          },
          partnerPreferences: true,
          photos: {
            orderBy: [{ isPrimary: 'desc' }, { displayOrder: 'asc' }],
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    // Record audit log for admin search / access
    if (query) {
      await prisma.adminAuditLog.create({
        data: {
          adminUserId: admin.id,
          action: 'SEARCH_PROFILES',
          entityType: 'MatrimonyProfile',
          details: `Admin searched with query: ${query}`,
        },
      });
    }

    return NextResponse.json({
      success: true,
      totalCount,
      page,
      limit,
      totalPages: Math.ceil(totalCount / limit),
      profiles,
    });
  } catch (error: any) {
    if (error.message === 'FORBIDDEN_ADMIN_ONLY' || error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Admin access required' }, { status: 403 });
    }
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
