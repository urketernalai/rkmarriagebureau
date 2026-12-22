import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { ensureDatabaseReady } from '@/lib/dbBootstrap';
import { signAuthToken, shouldUseSecureCookie } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    await ensureDatabaseReady();
    const body = await request.json();
    const { adminLogin, username, login, phoneNumber, password, adminPin } = body;
    const rawLogin = (adminLogin || username || login || phoneNumber || '').trim();
    const inputLogin = rawLogin.replace(/\s+/g, '');
    const inputSecret = (password || adminPin || '').trim();
    const defaultPin = process.env.ADMIN_PIN || 'undrasapu';

    if (!inputLogin) {
      return NextResponse.json(
        { success: false, message: 'Please enter your Admin Login identifier (e.g. admin).' },
        { status: 400 }
      );
    }

    if (!inputSecret) {
      return NextResponse.json(
        { success: false, message: 'Please enter your Admin Password.' },
        { status: 400 }
      );
    }

    // Verify admin identifier: allows "admin" (case-insensitive) OR +918977718577 / 8977718577
    const lowerLogin = inputLogin.toLowerCase();
    const isAdminIdentifier =
      lowerLogin === 'admin' ||
      inputLogin === '+918977718577' ||
      inputLogin === '8977718577' ||
      inputLogin === '+919876543210' ||
      inputLogin === '9876543210' ||
      inputLogin === process.env.ADMIN_MOBILE;

    if (!isAdminIdentifier) {
      return NextResponse.json(
        { success: false, message: 'Invalid Admin Login identifier. Use "admin" or 8977718577.' },
        { status: 401 }
      );
    }

    // Locate the admin user
    let adminUser = await prisma.user.findFirst({
      where: {
        OR: [
          { phoneNumber: 'admin' },
          { phoneNumber: '+918977718577' },
          { role: 'ADMIN' },
        ],
      },
    });

    if (!adminUser) {
      adminUser = await prisma.user.create({
        data: {
          phoneNumber: 'admin',
          role: 'ADMIN',
          accountStatus: 'ACTIVE',
        },
      });
    }

    // Verify Password: if passwordHash is set, validate against bcrypt hash first; otherwise check configured default
    let isValid = false;
    if (adminUser.passwordHash) {
      isValid = await bcrypt.compare(inputSecret, adminUser.passwordHash);
    } else {
      isValid = inputSecret === defaultPin || inputSecret === 'undrasapu';
    }

    if (!isValid) {
      return NextResponse.json(
        { success: false, message: 'Invalid administrator password.' },
        { status: 401 }
      );
    }

    const token = signAuthToken({
      userId: adminUser.id,
      phoneNumber: adminUser.phoneNumber,
      role: 'ADMIN',
    });

    const response = NextResponse.json({
      success: true,
      message: 'Administrator authenticated successfully.',
      user: {
        id: adminUser.id,
        phoneNumber: adminUser.phoneNumber,
        role: adminUser.role,
      },
    });

    response.cookies.set({
      name: 'mb_auth_token',
      value: token,
      httpOnly: true,
      secure: shouldUseSecureCookie(request),
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    console.error('Error in admin-login:', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
