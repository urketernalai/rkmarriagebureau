import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { confirmPayment } from '@/lib/payment';

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const { orderId, gatewayTxnId, signature, method } = body;

    if (!orderId || !gatewayTxnId || !signature) {
      return NextResponse.json(
        { success: false, message: 'Missing payment confirmation parameters.' },
        { status: 400 }
      );
    }

    const result = await confirmPayment({
      userId: session.id,
      orderId,
      gatewayTxnId,
      signature,
      method,
    });

    return NextResponse.json({
      success: true,
      message: 'Payment verified and benefit activated successfully!',
      result,
    });
  } catch (error: any) {
    console.error('Error verifying payment:', error);
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json(
      { success: false, message: error.message || 'Payment verification failed.' },
      { status: 400 }
    );
  }
}
