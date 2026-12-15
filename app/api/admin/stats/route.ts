import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireAdmin();

    const now = new Date();

    const [
      totalMembers,
      maleCount,
      femaleCount,
      completedProfiles,
      incompleteProfiles,
      verifiedProfiles,
      unverifiedProfiles,
      pendingApprovalCount,
      activeMemberships,
      expiredMemberships,
      reportedAccountsCount,
      membershipPayments,
      contactUnlockPayments,
      allPayments,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'MEMBER' } }),
      prisma.matrimonyProfile.count({ where: { gender: 'Male' } }),
      prisma.matrimonyProfile.count({ where: { gender: 'Female' } }),
      prisma.matrimonyProfile.count({ where: { isCompleted: true } }),
      prisma.matrimonyProfile.count({ where: { isCompleted: false } }),
      prisma.matrimonyProfile.count({ where: { isVerified: true } }),
      prisma.matrimonyProfile.count({ where: { isVerified: false } }),
      prisma.matrimonyProfile.count({ where: { isApproved: false } }),
      prisma.membership.count({ where: { status: 'ACTIVE', endDate: { gte: now } } }),
      prisma.membership.count({ where: { OR: [{ status: 'EXPIRED' }, { endDate: { lt: now } }] } }),
      prisma.report.count({ where: { status: 'PENDING' } }),
      prisma.payment.findMany({
        where: { paymentType: 'MEMBERSHIP', status: 'SUCCESS' },
        select: { amount: true },
      }),
      prisma.payment.findMany({
        where: { paymentType: 'CONTACT_UNLOCK', status: 'SUCCESS' },
        select: { amount: true },
      }),
      prisma.payment.groupBy({
        by: ['status'],
        _count: { id: true },
      }),
    ]);

    const membershipRevenue = membershipPayments.reduce((acc, p) => acc + p.amount, 0);
    const contactUnlockRevenue = contactUnlockPayments.reduce((acc, p) => acc + p.amount, 0);
    const totalRevenue = membershipRevenue + contactUnlockRevenue;

    const paymentStatusCounts = {
      SUCCESS: 0,
      PENDING: 0,
      FAILED: 0,
      REFUNDED: 0,
    };
    allPayments.forEach((p) => {
      if (p.status in paymentStatusCounts) {
        (paymentStatusCounts as any)[p.status] = p._count.id;
      }
    });

    return NextResponse.json({
      success: true,
      stats: {
        totalMembers,
        maleCount,
        femaleCount,
        completedProfiles,
        incompleteProfiles,
        verifiedProfiles,
        unverifiedProfiles,
        pendingApprovalCount,
        activeMemberships,
        expiredMemberships,
        reportedAccountsCount,
        financials: {
          totalRevenue,
          membershipRevenue,
          contactUnlockRevenue,
          membershipPaymentsCount: membershipPayments.length,
          contactUnlockPaymentsCount: contactUnlockPayments.length,
        },
        payments: paymentStatusCounts,
      },
    });
  } catch (error: any) {
    if (error.message === 'FORBIDDEN_ADMIN_ONLY' || error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Admin access required' }, { status: 403 });
    }
    console.error('Error fetching admin stats:', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
