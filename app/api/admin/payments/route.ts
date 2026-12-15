import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);

    const type = searchParams.get('type'); // all, MEMBERSHIP, CONTACT_UNLOCK, FREE_REGISTRATION
    const status = searchParams.get('status'); // all, SUCCESS, PENDING, FAILED, REFUNDED

    const whereClause: any = {};
    if (type && type !== 'all') {
      whereClause.paymentType = type;
    }
    if (status && status !== 'all') {
      whereClause.status = status;
    }

    const payments = await prisma.payment.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            phoneNumber: true,
            profile: {
              select: {
                id: true,
                matrimonyId: true,
                fullName: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    // Also include any FREE_PROMO_REG memberships that do not already have a Payment row
    let combinedPayments: any[] = [...payments];
    if ((!type || type === 'all' || type === 'FREE_REGISTRATION') && (!status || status === 'all' || status === 'SUCCESS')) {
      const freeMemberships = await prisma.membership.findMany({
        where: { paymentId: 'FREE_PROMO_REG' },
        include: {
          plan: true,
          user: {
            select: {
              id: true,
              phoneNumber: true,
              profile: {
                select: {
                  id: true,
                  matrimonyId: true,
                  fullName: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      const usersWithFreePayRow = new Set(
        payments
          .filter((p) => p.paymentType === 'FREE_REGISTRATION' || p.method === 'FREE_PROMO')
          .map((p) => p.userId)
      );

      for (const fm of freeMemberships) {
        if (!usersWithFreePayRow.has(fm.userId)) {
          combinedPayments.push({
            id: `free-mem-${fm.id}`,
            userId: fm.userId,
            orderId: `FREE_REG_${fm.id.slice(0, 8)}`,
            gatewayTxnId: 'Free Registration',
            paymentType: 'FREE_REGISTRATION',
            amount: 0,
            status: 'SUCCESS',
            method: 'FREE_PROMO',
            planId: fm.planId,
            createdAt: fm.createdAt,
            user: fm.user,
          });
        }
      }

      combinedPayments.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    const entitlements = await prisma.contactEntitlement.findMany({
      include: {
        requestingUser: {
          select: {
            phoneNumber: true,
            profile: { select: { fullName: true, matrimonyId: true } },
          },
        },
        targetProfile: {
          select: {
            fullName: true,
            matrimonyId: true,
            user: { select: { phoneNumber: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({
      success: true,
      payments: combinedPayments,
      entitlements,
    });
  } catch (error: any) {
    if (error.message === 'FORBIDDEN_ADMIN_ONLY' || error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Admin access required' }, { status: 403 });
    }
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
