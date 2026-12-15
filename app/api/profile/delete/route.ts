import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = await request.json().catch(() => ({}));
    const reason = (body?.reason || 'Requested by member').toString().slice(0, 300);

    if (session.role === 'ADMIN') {
      return NextResponse.json(
        { success: false, message: 'Administrator accounts cannot be deleted via member self-service.' },
        { status: 403 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: session.id },
        data: { accountStatus: 'DELETED' },
      });

      if (session.profile) {
        await tx.matrimonyProfile.update({
          where: { id: session.profile.id },
          data: {
            isPublished: false,
            contactSharingConsent: false,
          },
        });
      }

      await tx.notification.create({
        data: {
          userId: session.id,
          title: 'Account Deletion Processed',
          message: `Your account has been unlisted and marked for deletion. Reason: ${reason}`,
          type: 'SYSTEM',
        },
      });
    });

    const response = NextResponse.json({
      success: true,
      message: 'Your profile has been unlisted immediately and your account deletion request has been processed.',
    });
    response.cookies.delete('mb_auth_token');
    return response;
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error deleting profile:', error);
    return NextResponse.json({ success: false, message: 'Server error while processing deletion.' }, { status: 500 });
  }
}
