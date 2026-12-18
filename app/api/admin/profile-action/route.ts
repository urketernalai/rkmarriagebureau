import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const { profileId, action, notes } = body;
    // action: 'verify' | 'unverify' | 'approve' | 'reject' | 'suspend' | 'activate' | 'delete'

    if (!profileId || !action) {
      return NextResponse.json({ success: false, message: 'profileId and action are required' }, { status: 400 });
    }

    const profile = await prisma.matrimonyProfile.findUnique({
      where: { id: profileId },
      include: { user: true },
    });

    if (!profile) {
      return NextResponse.json({ success: false, message: 'Profile not found' }, { status: 404 });
    }

    let updatedProfile = null;
    let auditAction = action.toUpperCase();

    if (action === 'verify') {
      updatedProfile = await prisma.matrimonyProfile.update({
        where: { id: profileId },
        data: { isVerified: true },
      });
    } else if (action === 'unverify') {
      updatedProfile = await prisma.matrimonyProfile.update({
        where: { id: profileId },
        data: { isVerified: false },
      });
    } else if (action === 'approve') {
      updatedProfile = await prisma.matrimonyProfile.update({
        where: { id: profileId },
        data: { isApproved: true, isPublished: true },
      });
    } else if (action === 'reject') {
      updatedProfile = await prisma.matrimonyProfile.update({
        where: { id: profileId },
        data: { isApproved: false, isPublished: false },
      });
    } else if (action === 'suspend') {
      await prisma.user.update({
        where: { id: profile.userId },
        data: { accountStatus: 'SUSPENDED' },
      });
      updatedProfile = await prisma.matrimonyProfile.update({
        where: { id: profileId },
        data: { isPublished: false },
      });
    } else if (action === 'activate') {
      await prisma.user.update({
        where: { id: profile.userId },
        data: { accountStatus: 'ACTIVE' },
      });
      updatedProfile = await prisma.matrimonyProfile.update({
        where: { id: profileId },
        data: { isPublished: true },
      });
    } else if (action === 'delete') {
      await prisma.$transaction(async (tx) => {
        if (profile.user?.role === 'ADMIN') {
          await tx.matrimonyProfile.delete({
            where: { id: profileId },
          });
        } else {
          await tx.otpSession.deleteMany({
            where: { phoneNumber: profile.user.phoneNumber },
          });
          await tx.user.delete({
            where: { id: profile.userId },
          });
        }
      });

      await prisma.adminAuditLog.create({
        data: {
          adminUserId: admin.id,
          action: `PROFILE_${auditAction}`,
          entityType: 'MatrimonyProfile',
          entityId: profile.id,
          details: `Permanently deleted profile ${profile.fullName} (${profile.matrimonyId}) completely from website & database. Notes: ${notes || 'Admin Delete'}`,
        },
      });

      return NextResponse.json({
        success: true,
        deletedProfileId: profileId,
        message: `Profile ${profile.matrimonyId} (${profile.fullName}) deleted completely.`,
      });
    }

    // Record Administrator Audit Log
    await prisma.adminAuditLog.create({
      data: {
        adminUserId: admin.id,
        action: `PROFILE_${auditAction}`,
        entityType: 'MatrimonyProfile',
        entityId: profile.id,
        details: `Action: ${action} on ${profile.fullName} (${profile.matrimonyId}). Notes: ${notes || 'None'}`,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Profile status updated to ${action}.`,
      profile: updatedProfile,
    });
  } catch (error: any) {
    if (error.message === 'FORBIDDEN_ADMIN_ONLY' || error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Admin access required' }, { status: 403 });
    }
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
