import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { getFreeRegistrationStatus } from '@/lib/membership';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireAdmin();
    const [plans, offers, freeRegistration] = await Promise.all([
      prisma.membershipPlan.findMany({ orderBy: { durationMonths: 'asc' } }),
      prisma.membershipOffer.findMany({ orderBy: { createdAt: 'desc' } }),
      getFreeRegistrationStatus(),
    ]);

    return NextResponse.json({
      success: true,
      plans,
      offers,
      freeRegistration,
    });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED' || err.message === 'FORBIDDEN_ADMIN_ONLY') {
      return NextResponse.json({ success: false, message: 'Admin access required.' }, { status: 403 });
    }
    return NextResponse.json({ success: false, message: 'Failed to fetch plans & offers.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const {
      title,
      description,
      discountPercent,
      applicablePlan = 'ALL',
      startDate,
      endDate,
      isActive = true,
    } = body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return NextResponse.json({ success: false, message: 'Offer title is required.' }, { status: 400 });
    }

    const pct = Number(discountPercent);
    if (!Number.isFinite(pct) || pct < 1 || pct > 90) {
      return NextResponse.json(
        { success: false, message: 'Discount percentage must be between 1% and 90%.' },
        { status: 400 }
      );
    }

    const start = startDate ? new Date(startDate) : new Date();
    const end = endDate ? new Date(endDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) {
      return NextResponse.json(
        { success: false, message: 'End date/time must be after start date/time.' },
        { status: 400 }
      );
    }

    const validPlans = ['ALL', 'basic', 'premium', 'extended'];
    const planScope = validPlans.includes(applicablePlan) ? applicablePlan : 'ALL';

    const offer = await prisma.membershipOffer.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        discountPercent: Math.round(pct),
        applicablePlan: planScope,
        startDate: start,
        endDate: end,
        isActive: Boolean(isActive),
      },
    });

    await prisma.adminAuditLog.create({
      data: {
        adminUserId: admin.id,
        action: 'CREATE_MEMBERSHIP_OFFER',
        entityType: 'MembershipOffer',
        entityId: offer.id,
        details: `Created offer "${offer.title}" (${offer.discountPercent}% OFF on ${offer.applicablePlan}) valid ${start.toISOString()} to ${end.toISOString()} [Active=${offer.isActive}]`,
      },
    });

    return NextResponse.json({ success: true, offer });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED' || err.message === 'FORBIDDEN_ADMIN_ONLY') {
      return NextResponse.json({ success: false, message: 'Admin access required.' }, { status: 403 });
    }
    console.error('Create offer error:', err);
    return NextResponse.json({ success: false, message: 'Failed to create offer.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();

    if (body.type === 'FREE_REGISTRATION') {
      const {
        freeRegEnabled,
        freeRegTitle,
        freeRegPlanId = 'basic',
        freeRegStartDate,
        freeRegEndDate,
      } = body;

      // Only Basic (₹100 unlock) or Premium (₹50 unlock) permitted — contact unlock fee stays mandatory!
      const safePlanId = freeRegPlanId === 'premium' ? 'premium' : 'basic';
      const parsedStart = freeRegStartDate ? new Date(freeRegStartDate) : null;
      const parsedEnd = freeRegEndDate ? new Date(freeRegEndDate) : null;

      if (parsedStart && isNaN(parsedStart.getTime())) {
        return NextResponse.json({ success: false, message: 'Invalid start date.' }, { status: 400 });
      }
      if (parsedEnd && isNaN(parsedEnd.getTime())) {
        return NextResponse.json({ success: false, message: 'Invalid end date.' }, { status: 400 });
      }
      if (parsedStart && parsedEnd && parsedEnd <= parsedStart) {
        return NextResponse.json(
          { success: false, message: 'End date/time must be after start date/time.' },
          { status: 400 }
        );
      }

      const titleStr =
        typeof freeRegTitle === 'string' && freeRegTitle.trim()
          ? freeRegTitle.trim()
          : 'Limited-Time FREE Profile Registration';

      await prisma.siteConfig.upsert({
        where: { id: 'default' },
        update: {
          freeRegEnabled: Boolean(freeRegEnabled),
          freeRegTitle: titleStr,
          freeRegPlanId: safePlanId,
          freeRegStartDate: parsedStart,
          freeRegEndDate: parsedEnd,
        },
        create: {
          id: 'default',
          freeRegEnabled: Boolean(freeRegEnabled),
          freeRegTitle: titleStr,
          freeRegPlanId: safePlanId,
          freeRegStartDate: parsedStart,
          freeRegEndDate: parsedEnd,
        },
      });

      const updatedStatus = await getFreeRegistrationStatus();

      await prisma.adminAuditLog.create({
        data: {
          adminUserId: admin.id,
          action: 'UPDATE_FREE_REGISTRATION_PROMO',
          entityType: 'SiteConfig',
          entityId: 'default',
          details: `Free Profile Registration set to ${updatedStatus.statusLabel} (enabled=${updatedStatus.enabled}, plan=${updatedStatus.planId}, mandatoryUnlockFee=₹${updatedStatus.contactUnlockPrice})`,
        },
      });

      return NextResponse.json({ success: true, freeRegistration: updatedStatus });
    }

    if (body.type === 'PLAN') {
      const { planId, price, contactUnlockPrice, contactUnlockDays, durationMonths, description } = body;
      if (!planId || !['basic', 'premium', 'extended'].includes(planId)) {
        return NextResponse.json({ success: false, message: 'Invalid planId.' }, { status: 400 });
      }
      const parsedPrice = Number(price);
      if (!Number.isFinite(parsedPrice) || parsedPrice < 100) {
        return NextResponse.json({ success: false, message: 'Plan price must be at least ₹100.' }, { status: 400 });
      }
      const updatedPlan = await prisma.membershipPlan.update({
        where: { id: planId },
        data: {
          price: Math.round(parsedPrice),
          ...(contactUnlockPrice !== undefined && {
            contactUnlockPrice: Math.max(0, Math.round(Number(contactUnlockPrice))),
          }),
          ...(contactUnlockDays !== undefined && {
            contactUnlockDays: Math.max(1, Math.min(365, Math.round(Number(contactUnlockDays)))),
          }),
          ...(durationMonths !== undefined && {
            durationMonths: Math.max(1, Math.round(Number(durationMonths))),
          }),
          ...(description !== undefined && { description: String(description) }),
        },
      });

      await prisma.adminAuditLog.create({
        data: {
          adminUserId: admin.id,
          action: 'UPDATE_MEMBERSHIP_PLAN',
          entityType: 'MembershipPlan',
          entityId: planId,
          details: `Updated plan ${planId}: price=₹${updatedPlan.price}, unlockFee=₹${updatedPlan.contactUnlockPrice}, unlockDays=${updatedPlan.contactUnlockDays}d`,
        },
      });

      return NextResponse.json({ success: true, plan: updatedPlan });
    }

    // Default: update MembershipOffer
    const { id, title, description, discountPercent, applicablePlan, startDate, endDate, isActive } = body;
    if (!id) {
      return NextResponse.json({ success: false, message: 'Offer ID is required.' }, { status: 400 });
    }

    const updateData: any = {};
    if (title !== undefined) updateData.title = String(title).trim();
    if (description !== undefined) updateData.description = description ? String(description).trim() : null;
    if (discountPercent !== undefined) {
      const pct = Number(discountPercent);
      if (!Number.isFinite(pct) || pct < 1 || pct > 90) {
        return NextResponse.json({ success: false, message: 'Discount % must be 1–90.' }, { status: 400 });
      }
      updateData.discountPercent = Math.round(pct);
    }
    if (applicablePlan !== undefined && ['ALL', 'basic', 'premium', 'extended'].includes(applicablePlan)) {
      updateData.applicablePlan = applicablePlan;
    }
    if (startDate !== undefined) updateData.startDate = new Date(startDate);
    if (endDate !== undefined) updateData.endDate = new Date(endDate);
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);

    const updatedOffer = await prisma.membershipOffer.update({
      where: { id },
      data: updateData,
    });

    await prisma.adminAuditLog.create({
      data: {
        adminUserId: admin.id,
        action: 'UPDATE_MEMBERSHIP_OFFER',
        entityType: 'MembershipOffer',
        entityId: updatedOffer.id,
        details: `Updated offer "${updatedOffer.title}" (${updatedOffer.discountPercent}% OFF, isActive=${updatedOffer.isActive})`,
      },
    });

    return NextResponse.json({ success: true, offer: updatedOffer });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED' || err.message === 'FORBIDDEN_ADMIN_ONLY') {
      return NextResponse.json({ success: false, message: 'Admin access required.' }, { status: 403 });
    }
    console.error('Update offer/plan error:', err);
    return NextResponse.json({ success: false, message: 'Failed to update plan or offer.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await requireAdmin();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, message: 'Offer ID query parameter is required.' }, { status: 400 });
    }

    const deleted = await prisma.membershipOffer.delete({ where: { id } });

    await prisma.adminAuditLog.create({
      data: {
        adminUserId: admin.id,
        action: 'DELETE_MEMBERSHIP_OFFER',
        entityType: 'MembershipOffer',
        entityId: deleted.id,
        details: `Deleted membership offer "${deleted.title}" (${deleted.discountPercent}% OFF)`,
      },
    });

    return NextResponse.json({ success: true, message: 'Offer deleted.' });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED' || err.message === 'FORBIDDEN_ADMIN_ONLY') {
      return NextResponse.json({ success: false, message: 'Admin access required.' }, { status: 403 });
    }
    return NextResponse.json({ success: false, message: 'Failed to delete offer.' }, { status: 500 });
  }
}
