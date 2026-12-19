import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { signAuthToken, shouldUseSecureCookie } from '@/lib/auth';
import {
  normalizePhoneNumber,
  isValidIndianMobile,
  sendOtp,
  verifyOtp,
  verifyFirebasePhoneOtp,
} from '@/lib/otp';

const AUTHORIZED_ADMIN_PHONES = new Set([
  '+918977718577',
  normalizePhoneNumber(process.env.ADMIN_MOBILE || '+918977718577'),
]);

async function isPhoneAuthorizedAdmin(normalized: string): Promise<boolean> {
  if (AUTHORIZED_ADMIN_PHONES.has(normalized)) return true;
  const dbAdmin = await prisma.user.findFirst({
    where: { phoneNumber: normalized, role: 'ADMIN' },
    select: { id: true },
  });
  return Boolean(dbAdmin);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, phoneNumber, otp, firebaseIdToken } = body;

    if (action === 'verify-firebase') {
      if (!firebaseIdToken || typeof firebaseIdToken !== 'string') {
        return NextResponse.json(
          { success: false, message: 'Firebase ID token is required.' },
          { status: 400 }
        );
      }

      const verifyRes = await verifyFirebasePhoneOtp(firebaseIdToken);
      if (!verifyRes.success || !verifyRes.user) {
        return NextResponse.json(
          { success: false, message: verifyRes.message },
          { status: 401 }
        );
      }

      const normalized = verifyRes.user.phoneNumber;
      const authorized = await isPhoneAuthorizedAdmin(normalized);
      if (!authorized) {
        return NextResponse.json(
          { success: false, message: 'This mobile number is not authorized for Administrator OTP login.' },
          { status: 403 }
        );
      }

      let adminUser = verifyRes.user;
      if (adminUser.role !== 'ADMIN') {
        adminUser = await prisma.user.update({
          where: { id: adminUser.id },
          data: { role: 'ADMIN' },
        });
      }

      await prisma.adminAuditLog.create({
        data: {
          adminUserId: adminUser.id,
          action: 'ADMIN_FIREBASE_OTP_LOGIN',
          entityType: 'User',
          entityId: adminUser.id,
          details: `Administrator authenticated via Firebase Phone OTP (${normalized})`,
        },
      });

      const token = signAuthToken({
        userId: adminUser.id,
        phoneNumber: adminUser.phoneNumber,
        role: 'ADMIN',
      });

      const response = NextResponse.json({
        success: true,
        message: 'Administrator authenticated via Firebase Phone OTP successfully.',
        user: { id: adminUser.id, phoneNumber: adminUser.phoneNumber, role: 'ADMIN' },
      });

      response.cookies.set({
        name: 'mb_auth_token',
        value: token,
        httpOnly: true,
        secure: shouldUseSecureCookie(request),
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
      });

      return response;
    }

    if (!phoneNumber || !isValidIndianMobile(phoneNumber)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid 10-digit Indian mobile number.' },
        { status: 400 }
      );
    }

    const normalized = normalizePhoneNumber(phoneNumber);
    const authorized = await isPhoneAuthorizedAdmin(normalized);
    if (!authorized) {
      return NextResponse.json(
        {
          success: false,
          message: 'This mobile number is not authorized for Administrator OTP login.',
        },
        { status: 403 }
      );
    }

    if (action === 'send') {
      const result = await sendOtp(normalized);
      if (!result.success) {
        return NextResponse.json(result, { status: 429 });
      }
      return NextResponse.json({
        success: true,
        message: result.message,
        cooldownSeconds: result.cooldownSeconds,
        devOtp: result.devOtp,
      });
    }

    if (action === 'verify') {
      if (!otp || typeof otp !== 'string') {
        return NextResponse.json(
          { success: false, message: 'Please enter the 6-digit OTP code.' },
          { status: 400 }
        );
      }

      const verifyRes = await verifyOtp(normalized, otp);
      if (!verifyRes.success || !verifyRes.user) {
        return NextResponse.json(
          { success: false, message: verifyRes.message },
          { status: 401 }
        );
      }

      let adminUser = verifyRes.user;
      if (adminUser.role !== 'ADMIN') {
        adminUser = await prisma.user.update({
          where: { id: adminUser.id },
          data: { role: 'ADMIN' },
          include: { profile: true, memberships: true },
        });
      }

      await prisma.adminAuditLog.create({
        data: {
          adminUserId: adminUser.id,
          action: 'ADMIN_OTP_LOGIN',
          entityType: 'User',
          entityId: adminUser.id,
          details: `Administrator authenticated via mobile OTP (${normalized})`,
        },
      });

      const token = signAuthToken({
        userId: adminUser.id,
        phoneNumber: adminUser.phoneNumber,
        role: 'ADMIN',
      });

      const response = NextResponse.json({
        success: true,
        message: 'Administrator authenticated via Mobile OTP successfully.',
        user: {
          id: adminUser.id,
          phoneNumber: adminUser.phoneNumber,
          role: 'ADMIN',
        },
      });

      response.cookies.set({
        name: 'mb_auth_token',
        value: token,
        httpOnly: true,
        secure: shouldUseSecureCookie(request),
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
      });

      return response;
    }

    return NextResponse.json(
      { success: false, message: 'Invalid action. Use "send", "verify", or "verify-firebase".' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Admin OTP Login Error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error during admin OTP login.' },
      { status: 500 }
    );
  }
}
