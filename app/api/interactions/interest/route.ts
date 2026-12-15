import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    if (!session.profile) {
      return NextResponse.json(
        { success: false, message: 'Please complete your matrimonial profile first.' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { targetProfileId, action, message } = body; // action: 'send' | 'accept' | 'decline'

    if (!targetProfileId) {
      return NextResponse.json({ success: false, message: 'targetProfileId is required' }, { status: 400 });
    }

    if (action === 'accept' || action === 'decline') {
      const status = action === 'accept' ? 'ACCEPTED' : 'DECLINED';
      const updated = await prisma.interest.updateMany({
        where: {
          senderProfileId: targetProfileId,
          receiverProfileId: session.profile.id,
        },
        data: { status },
      });

      // Notify sender
      const target = await prisma.matrimonyProfile.findUnique({
        where: { id: targetProfileId },
      });
      if (target) {
        await prisma.notification.create({
          data: {
            userId: target.userId,
            title: `Interest ${status === 'ACCEPTED' ? 'Accepted' : 'Declined'}`,
            message: `${session.profile.fullName} has ${status.toLowerCase()} your Expression of Interest.`,
            type: 'INTEREST',
            link: `/profile/${session.profile.matrimonyId}`,
          },
        });
      }

      return NextResponse.json({ success: true, status, message: `Interest ${status.toLowerCase()}.` });
    }

    // Send new interest
    const interest = await prisma.interest.upsert({
      where: {
        senderProfileId_receiverProfileId: {
          senderProfileId: session.profile.id,
          receiverProfileId: targetProfileId,
        },
      },
      update: {
        status: 'PENDING',
        message: message || 'I am interested in your profile and would like to connect.',
      },
      create: {
        senderProfileId: session.profile.id,
        receiverProfileId: targetProfileId,
        status: 'PENDING',
        message: message || 'I am interested in your profile and would like to connect.',
      },
    });

    // Notify receiver
    const receiver = await prisma.matrimonyProfile.findUnique({
      where: { id: targetProfileId },
    });
    if (receiver) {
      await prisma.notification.create({
        data: {
          userId: receiver.userId,
          title: 'New Expression of Interest Received',
          message: `${session.profile.fullName} (${session.profile.matrimonyId}) has expressed interest in your profile.`,
          type: 'INTEREST',
          link: `/profile/${session.profile.matrimonyId}`,
        },
      });
    }

    return NextResponse.json({
      success: true,
      status: 'PENDING',
      message: 'Expression of Interest sent successfully!',
      interest,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
