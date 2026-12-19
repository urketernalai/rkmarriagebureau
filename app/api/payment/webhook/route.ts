import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { MEMBERSHIP_PLANS, calculateMembershipPeriodFromRegistration } from '@/lib/membership';

/**
 * Verified Razorpay Webhook Handler
 * Processes server-to-server payment.captured, order.paid, and payment.failed events idempotently.
 */
export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature');
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || 'whsec_MatrimonyWebHookTestSecret';

    if (!signature) {
      return NextResponse.json({ success: false, message: 'Missing webhook signature' }, { status: 400 });
    }

    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expectedSignature, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json({ success: false, message: 'Invalid webhook signature' }, { status: 401 });
    }

    const event = JSON.parse(rawBody);
    const eventType = event?.event;
    const paymentEntity = event?.payload?.payment?.entity;
    const orderId = paymentEntity?.order_id;
    const gatewayTxnId = paymentEntity?.id;
    const method = paymentEntity?.method?.toUpperCase() || 'RAZORPAY';

    if (!orderId) {
      return NextResponse.json({ success: true, ignored: true });
    }

    const payment = await prisma.payment.findUnique({ where: { orderId } });
    if (!payment) {
      return NextResponse.json({ success: true, ignored: true });
    }

    if (eventType === 'payment.failed') {
      if (payment.status === 'PENDING') {
        await prisma.payment.update({
          where: { id: payment.id },
          data: { status: 'FAILED', gatewayTxnId: gatewayTxnId || payment.gatewayTxnId },
        });
      }
      return NextResponse.json({ success: true, status: 'FAILED' });
    }

    if (eventType === 'payment.captured' || eventType === 'order.paid') {
      if (payment.status === 'SUCCESS') {
        return NextResponse.json({ success: true, alreadyProcessed: true });
      }

      const now = new Date();
      await prisma.$transaction(async (tx) => {
        const updatedPayment = await tx.payment.update({
          where: { id: payment.id },
          data: {
            gatewayTxnId: gatewayTxnId || `wh_${Date.now()}`,
            status: 'SUCCESS',
            method,
          },
        });

        if (payment.paymentType === 'MEMBERSHIP') {
          const dbPlan = await tx.membershipPlan.findUnique({ where: { id: payment.planId || 'basic' } });
          const plan = dbPlan || MEMBERSHIP_PLANS[payment.planId || 'basic'];
          const memberRecord = await tx.user.findUnique({
            where: { id: payment.userId },
            select: { createdAt: true, profile: { select: { createdAt: true } } },
          });
          const regDate = memberRecord?.profile?.createdAt || memberRecord?.createdAt || now;
          const { startDate, endDate } = calculateMembershipPeriodFromRegistration(regDate, plan.durationMonths, now);

          await tx.membership.updateMany({
            where: { userId: payment.userId, status: 'ACTIVE' },
            data: { status: 'EXPIRED' },
          });

          await tx.membership.create({
            data: {
              userId: payment.userId,
              planId: plan.id,
              paymentId: updatedPayment.id,
              startDate,
              endDate,
              status: 'ACTIVE',
            },
          });
        }
      });

      return NextResponse.json({ success: true, status: 'PROCESSED' });
    }

    return NextResponse.json({ success: true, received: eventType });
  } catch (err) {
    console.error('Webhook processing error:', err);
    return NextResponse.json({ success: false, message: 'Webhook error' }, { status: 500 });
  }
}
