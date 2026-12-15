import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const { contactSharingConsent } = body;

    const updatedProfile = await prisma.matrimonyProfile.update({
      where: { userId: session.id },
      data: {
        contactSharingConsent: Boolean(contactSharingConsent),
      },
    });

    return NextResponse.json({
      success: true,
      message: contactSharingConsent
        ? 'Contact sharing enabled. Authorized members can unlock your phone number.'
        : 'Contact sharing paused. Your phone number will not be shared with any new requesters.',
      contactSharingConsent: updatedProfile.contactSharingConsent,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
