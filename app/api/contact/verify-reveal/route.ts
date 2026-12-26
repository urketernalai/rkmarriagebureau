import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { ensureDatabaseReady } from '@/lib/dbBootstrap';
import { getSessionUser, signAuthToken, shouldUseSecureCookie } from '@/lib/auth';
import { checkContactAccess } from '@/lib/contactUnlock';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { normalizePhoneNumber, isValidIndianMobile } from '@/lib/phone';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`contact:reveal:${ip}`, 25, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Too many verification attempts. Please wait ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { targetProfileId, phoneNumber, password } = body;

    if (!targetProfileId || typeof targetProfileId !== 'string') {
      return NextResponse.json(
        { success: false, message: 'Target profile is required.' },
        { status: 400 }
      );
    }

    if (!phoneNumber || typeof phoneNumber !== 'string' || !isValidIndianMobile(phoneNumber)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Please enter a valid 10-digit registered Indian mobile number (+91).',
        },
        { status: 400 }
      );
    }

    if (!password || typeof password !== 'string') {
      return NextResponse.json(
        { success: false, message: 'Please enter your account password.' },
        { status: 400 }
      );
    }

    await ensureDatabaseReady();

    const normalized = normalizePhoneNumber(phoneNumber);
    const verifiedUser = await prisma.user.findUnique({
      where: { phoneNumber: normalized },
      include: {
        profile: true,
        memberships: {
          where: { status: 'ACTIVE', endDate: { gte: new Date() } },
          orderBy: { endDate: 'desc' },
        },
      },
    });

    if (!verifiedUser || verifiedUser.accountStatus === 'DELETED') {
      return NextResponse.json(
        { success: false, message: 'Invalid registered mobile number or password.' },
        { status: 401 }
      );
    }

    if (verifiedUser.accountStatus === 'SUSPENDED') {
      return NextResponse.json(
        {
          success: false,
          message: 'This account is currently suspended. Please contact RK Marriage Bureau support.',
        },
        { status: 403 }
      );
    }

    if (!verifiedUser.passwordHash) {
      return NextResponse.json(
        {
          success: false,
          message: 'No password has been set for this mobile number yet. Please register first.',
        },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(password, verifiedUser.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, message: 'Invalid registered mobile number or password.' },
        { status: 401 }
      );
    }

    // If a member is already signed in, ensure credentials belong to their signed-in account
    const currentSession = await getSessionUser();
    if (currentSession && currentSession.role !== 'ADMIN' && currentSession.id !== verifiedUser.id) {
      return NextResponse.json(
        {
          success: false,
          message: 'Please enter the registered mobile number and password of your signed-in account.',
        },
        { status: 403 }
      );
    }

    const contactStatus = await checkContactAccess(verifiedUser.id, targetProfileId);

    const response = NextResponse.json({
      success: true,
      ...contactStatus,
    });

    // If the visitor was not yet logged in, establish their authenticated session cookie cleanly
    if (!currentSession) {
      const token = signAuthToken({
        userId: verifiedUser.id,
        phoneNumber: verifiedUser.phoneNumber,
        role: verifiedUser.role,
        matrimonyId: verifiedUser.profile?.matrimonyId || null,
        profileId: verifiedUser.profile?.id || null,
      });

      response.cookies.set('mb_auth_token', token, {
        httpOnly: true,
        secure: shouldUseSecureCookie(request),
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return response;
  } catch (error) {
    console.error('Error in contact verify-reveal:', error);
    return NextResponse.json(
      { success: false, message: 'Server error verifying credentials.' },
      { status: 500 }
    );
  }
}
