import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const { currentPassword, newPassword } = body;

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { success: false, message: 'Current password and new password are required.' },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { success: false, message: 'New password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    // Fetch fresh admin user record with passwordHash
    const adminUser = await prisma.user.findUnique({
      where: { id: admin.id },
    });

    if (!adminUser) {
      return NextResponse.json({ success: false, message: 'Admin not found.' }, { status: 404 });
    }

    const defaultAdminPin = process.env.ADMIN_PIN || 'undrasapu';

    // Verify current password: if passwordHash is set, check bcrypt hash first; otherwise check configured default
    let isValid = false;
    if (adminUser.passwordHash) {
      isValid = await bcrypt.compare(currentPassword, adminUser.passwordHash);
    } else {
      isValid = currentPassword === defaultAdminPin || currentPassword === 'undrasapu';
    }

    if (!isValid) {
      return NextResponse.json(
        { success: false, message: 'Current password or PIN is incorrect.' },
        { status: 400 }
      );
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const newPasswordHash = await bcrypt.hash(newPassword, salt);

    await prisma.user.update({
      where: { id: admin.id },
      data: { passwordHash: newPasswordHash },
    });

    // Record audit log
    await prisma.adminAuditLog.create({
      data: {
        adminUserId: admin.id,
        action: 'ADMIN_CHANGE_PASSWORD',
        entityType: 'User',
        entityId: admin.id,
        details: 'Admin successfully updated their password.',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Admin password changed successfully! Please use your new password for future logins.',
    });
  } catch (err: any) {
    if (err.message === 'FORBIDDEN_ADMIN_ONLY' || err.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Admin authentication required.' }, { status: 403 });
    }
    console.error('Error changing admin password:', err);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
