import { NextResponse } from 'next/server';
import { getSiteConfig, updateSiteConfig } from '@/lib/siteConfig';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ensureDatabaseReady } from '@/lib/dbBootstrap';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureDatabaseReady();
    const config = await getSiteConfig();
    return NextResponse.json({ success: true, config });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();

    const updated = await updateSiteConfig(body);

    // Audit log
    await prisma.adminAuditLog.create({
      data: {
        adminUserId: admin.id,
        action: 'UPDATE_SITE_CONFIG',
        entityType: 'SiteConfig',
        entityId: 'default',
        details: 'Admin modified website content, images, phone numbers, colors, or address locations.',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Website configuration updated successfully!',
      config: updated,
    });
  } catch (err: any) {
    if (err.message === 'FORBIDDEN_ADMIN_ONLY' || err.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Admin permission required.' }, { status: 403 });
    }
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
