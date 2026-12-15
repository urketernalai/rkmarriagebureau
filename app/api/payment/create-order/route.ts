import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { createPaymentOrder } from '@/lib/payment';

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const { paymentType, planId, targetProfileId } = body;

    if (!paymentType || (paymentType !== 'MEMBERSHIP' && paymentType !== 'CONTACT_UNLOCK')) {
      return NextResponse.json(
        { success: false, message: 'Invalid payment type. Must be MEMBERSHIP or CONTACT_UNLOCK.' },
        { status: 400 }
      );
    }

    const orderData = await createPaymentOrder({
      userId: session.id,
      paymentType,
      planId,
      targetProfileId,
    });

    return NextResponse.json({
      success: true,
      ...orderData,
    });
  } catch (error: any) {
    console.error('Error creating payment order:', error);
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Please login to continue.' }, { status: 401 });
    }
    return NextResponse.json(
      { success: false, message: error.message || 'Error creating payment order.' },
      { status: 400 }
    );
  }
}
