import { NextResponse } from 'next/server';
import { verifyOtp } from '@/lib/otp';
import { signAuthToken } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`auth:verify-otp:${ip}`, 25, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, message: `Too many verification attempts. Wait ${rate.retryAfterSeconds} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { phoneNumber, otpCode } = body;

    if (!phoneNumber || !otpCode) {
      return NextResponse.json(
        { success: false, message: 'Phone number and OTP code are required.' },
        { status: 400 }
      );
    }

    const result = await verifyOtp(phoneNumber, otpCode);

    if (!result.success || !result.user) {
      return NextResponse.json(result, { status: 400 });
    }

    const user = result.user;
    const token = signAuthToken({
      userId: user.id,
      phoneNumber: user.phoneNumber,
      role: user.role,
      profileId: user.profile?.id || null,
      matrimonyId: user.profile?.matrimonyId || null,
    });

    const response = NextResponse.json({
      success: true,
      message: result.message,
      isNewUser: result.isNewUser,
      user: {
        id: user.id,
        phoneNumber: user.phoneNumber,
        role: user.role,
        hasProfile: !!user.profile,
        isCompleted: user.profile?.isCompleted || false,
        matrimonyId: user.profile?.matrimonyId || null,
        activeMembership: user.memberships?.[0] || null,
      },
    });

    // Set secure HTTP-only session cookie
    response.cookies.set({
      name: 'mb_auth_token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });

    return response;
  } catch (error: any) {
    console.error('Error in verify-otp API:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error while verifying OTP.' },
      { status: 500 }
    );
  }
}
