import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { ensureDatabaseReady } from '@/lib/dbBootstrap';
import { signAuthToken, shouldUseSecureCookie } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { normalizePhoneNumber, isValidIndianMobile } from '@/lib/phone';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`auth:login:${ip}`, 25, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, message: `Too many login attempts. Please wait ${rate.retryAfterSeconds} seconds.` },
        { status: 429 }
      );
    }

    await ensureDatabaseReady();
    const body = await request.json();
    const { phoneNumber, password } = body;

    if (!phoneNumber || typeof phoneNumber !== 'string' || !isValidIndianMobile(phoneNumber)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid 10-digit registered Indian mobile number (+91).' },
        { status: 400 }
      );
    }

    if (!password || typeof password !== 'string') {
      return NextResponse.json(
        { success: false, message: 'Please enter your password.' },
        { status: 400 }
      );
    }

    const normalized = normalizePhoneNumber(phoneNumber);
    const user = await prisma.user.findUnique({
      where: { phoneNumber: normalized },
      include: {
        profile: true,
        memberships: {
          where: { status: 'ACTIVE', endDate: { gte: new Date() } },
          orderBy: { endDate: 'desc' },
        },
      },
    });

    if (!user || user.accountStatus === 'DELETED') {
      return NextResponse.json(
        { success: false, message: 'Invalid phone number or password.' },
        { status: 401 }
      );
    }

    if (user.accountStatus === 'SUSPENDED') {
      return NextResponse.json(
        { success: false, message: 'This account is currently suspended. Please contact RK Marriage Bureau support.' },
        { status: 403 }
      );
    }

    if (!user.passwordHash) {
      return NextResponse.json(
        {
          success: false,
          message: 'No password has been set for this number yet. Please use New Registration to set your password.',
        },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, message: 'Invalid phone number or password.' },
        { status: 401 }
      );
    }

    const token = signAuthToken({
      userId: user.id,
      phoneNumber: user.phoneNumber,
      role: user.role,
      matrimonyId: user.profile?.matrimonyId || null,
      profileId: user.profile?.id || null,
    });

    const redirectTo =
      user.role === 'ADMIN'
        ? '/admin'
        : user.profile?.isCompleted
        ? '/dashboard'
        : '/register/profile';

    const response = NextResponse.json({
      success: true,
      redirectTo,
      user: {
        id: user.id,
        phoneNumber: user.phoneNumber,
        role: user.role,
        hasProfile: !!user.profile?.isCompleted,
        matrimonyId: user.profile?.matrimonyId || null,
        hasActiveMembership: user.memberships.length > 0,
      },
      message: 'Signed in successfully!',
    });

    response.cookies.set('mb_auth_token', token, {
      httpOnly: true,
      secure: shouldUseSecureCookie(request),
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch (error) {
    console.error('Error in login API:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error during sign in.' },
      { status: 500 }
    );
  }
}
