import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * Allows a logged-in member to change ONLY their login password.
 * Registered login phone number is locked and cannot be modified here.
 */
export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const { currentPassword, newPassword, confirmNewPassword } = body;

    if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
      return NextResponse.json(
        { success: false, message: 'New password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    if (newPassword !== confirmNewPassword) {
      return NextResponse.json(
        { success: false, message: 'New password and Confirm New Password do not match.' },
        { status: 400 }
      );
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: session.id },
      select: { id: true, phoneNumber: true, passwordHash: true },
    });

    if (!dbUser) {
      return NextResponse.json({ success: false, message: 'Account not found.' }, { status: 404 });
    }

    if (dbUser.passwordHash) {
      if (!currentPassword || typeof currentPassword !== 'string') {
        return NextResponse.json(
          { success: false, message: 'Please enter your current password.' },
          { status: 400 }
        );
      }
      const isCurrentValid = await bcrypt.compare(currentPassword, dbUser.passwordHash);
      if (!isCurrentValid) {
        return NextResponse.json(
          { success: false, message: 'Current password is incorrect.' },
          { status: 401 }
        );
      }
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    // Explicitly update ONLY passwordHash — phoneNumber remains locked
    await prisma.user.update({
      where: { id: dbUser.id },
      data: { passwordHash: newHash },
    });

    return NextResponse.json({
      success: true,
      phoneNumber: dbUser.phoneNumber,
      message: 'Password updated successfully! Your registered phone number cannot be changed.',
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }
    console.error('Change password error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update password.' },
      { status: 500 }
    );
  }
}
