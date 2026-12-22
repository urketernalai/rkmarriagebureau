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
    const rate = checkRateLimit(`auth:register:${ip}`, 15, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, message: `Too many registration attempts. Please wait ${rate.retryAfterSeconds} seconds.` },
        { status: 429 }
      );
    }

    await ensureDatabaseReady();
    const body = await request.json();
    const { phoneNumber, password, confirmPassword } = body;

    if (!phoneNumber || typeof phoneNumber !== 'string' || !isValidIndianMobile(phoneNumber)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid 10-digit Indian mobile number (+91).' },
        { status: 400 }
      );
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { success: false, message: 'Password and Confirm Password do not match.' },
        { status: 400 }
      );
    }

    const normalized = normalizePhoneNumber(phoneNumber);

    const existingUser = await prisma.user.findUnique({
      where: { phoneNumber: normalized },
      include: { profile: true },
    });

    if (existingUser) {
      if (existingUser.accountStatus === 'DELETED') {
        return NextResponse.json(
          { success: false, message: 'This mobile number was previously deactivated. Please contact bureau support.' },
          { status: 403 }
        );
      }
      if (existingUser.accountStatus === 'SUSPENDED') {
        return NextResponse.json(
          { success: false, message: 'This account is suspended. Please contact RK Marriage Bureau support.' },
          { status: 403 }
        );
      }
      if (existingUser.passwordHash) {
        return NextResponse.json(
          {
            success: false,
            message: 'This mobile number is already registered. Please sign in with your password.',
          },
          { status: 409 }
        );
      }

      // Legacy OTP account with no password set yet: allow setting initial password once
      const passwordHash = await bcrypt.hash(password, 10);
      const updatedUser = await prisma.user.update({
        where: { id: existingUser.id },
        data: { passwordHash },
        include: {
          profile: true,
          memberships: {
            where: { status: 'ACTIVE', endDate: { gte: new Date() } },
            orderBy: { endDate: 'desc' },
          },
        },
      });

      const token = signAuthToken({
        userId: updatedUser.id,
        phoneNumber: updatedUser.phoneNumber,
        role: updatedUser.role,
        matrimonyId: updatedUser.profile?.matrimonyId || null,
        profileId: updatedUser.profile?.id || null,
      });

      const redirectTo = updatedUser.profile?.isCompleted ? '/dashboard' : '/register/profile';
      const response = NextResponse.json({
        success: true,
        isNewUser: !updatedUser.profile?.isCompleted,
        redirectTo,
        user: {
          id: updatedUser.id,
          phoneNumber: updatedUser.phoneNumber,
          role: updatedUser.role,
          hasProfile: !!updatedUser.profile?.isCompleted,
          matrimonyId: updatedUser.profile?.matrimonyId || null,
        },
        message: 'Password set and account signed in successfully!',
      });

      response.cookies.set('mb_auth_token', token, {
        httpOnly: true,
        secure: shouldUseSecureCookie(request),
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
      });
      return response;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const createdUser = await prisma.user.create({
      data: {
        phoneNumber: normalized,
        passwordHash,
        accountStatus: 'ACTIVE',
        role: 'MEMBER',
      },
    });

    const token = signAuthToken({
      userId: createdUser.id,
      phoneNumber: createdUser.phoneNumber,
      role: createdUser.role,
      matrimonyId: null,
      profileId: null,
    });

    const response = NextResponse.json({
      success: true,
      isNewUser: true,
      redirectTo: '/register/profile',
      user: {
        id: createdUser.id,
        phoneNumber: createdUser.phoneNumber,
        role: createdUser.role,
        hasProfile: false,
        matrimonyId: null,
      },
      message: 'Account registered successfully! Complete your matrimonial profile next.',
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
    console.error('Error in register API:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error during registration.' },
      { status: 500 }
    );
  }
}
