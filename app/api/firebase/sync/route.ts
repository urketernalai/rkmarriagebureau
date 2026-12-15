import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { isFirebaseConfigured, saveFirestoreDocument } from '@/lib/firebaseRest';
import { getSiteConfig } from '@/lib/siteConfig';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();

    if (!isFirebaseConfigured()) {
      return NextResponse.json({
        success: false,
        message: 'Firebase Project ID is not configured in .env. Please set FIREBASE_PROJECT_ID first.',
      }, { status: 400 });
    }

    let syncedProfiles = 0;
    let syncedPlans = 0;
    let syncedConfig = false;

    // 1. Sync Site Configuration to Firestore
    try {
      const siteConfig = await getSiteConfig();
      const cfgRes = await saveFirestoreDocument('site_config', 'default', {
        ...siteConfig,
        syncedAt: new Date(),
      });
      if (cfgRes.success) syncedConfig = true;
    } catch (e) {
      console.error('Error syncing site config to Firebase:', e);
    }

    // 2. Sync Membership Plans to Firestore
    try {
      const plans = await prisma.membershipPlan.findMany();
      for (const p of plans) {
        const res = await saveFirestoreDocument('membership_plans', p.id, {
          id: p.id,
          name: p.name,
          price: p.price,
          durationMonths: p.durationMonths,
          contactUnlockPrice: p.contactUnlockPrice,
          isFreeContactUnlock: p.isFreeContactUnlock,
          description: p.description,
          features: p.features,
          isActive: p.isActive,
          syncedAt: new Date(),
        });
        if (res.success) syncedPlans++;
      }
    } catch (e) {
      console.error('Error syncing plans to Firebase:', e);
    }

    // 3. Sync Matrimony Profiles to Firestore
    try {
      const profiles = await prisma.matrimonyProfile.findMany({
        include: {
          user: {
            select: {
              id: true,
              phoneNumber: true,
              accountStatus: true,
              role: true,
            },
          },
          photos: true,
        },
      });

      for (const prof of profiles) {
        const res = await saveFirestoreDocument('profiles', prof.matrimonyId, {
          matrimonyId: prof.matrimonyId,
          fullName: prof.fullName,
          gender: prof.gender,
          age: prof.age,
          maritalStatus: prof.maritalStatus,
          height: prof.height,
          motherTongue: prof.motherTongue,
          religion: prof.religion,
          caste: prof.caste || '',
          subCaste: prof.subCaste || '',
          highestQualification: prof.highestQualification || '',
          profession: prof.profession || '',
          annualIncomeRange: prof.annualIncomeRange || '',
          city: prof.city || '',
          state: prof.state || '',
          country: prof.country || 'India',
          bio: prof.bio || '',
          isVerified: prof.isVerified,
          isApproved: prof.isApproved,
          contactSharingConsent: prof.contactSharingConsent,
          photos: prof.photos.map((ph) => ({
            photoUrl: ph.photoUrl,
            isPrimary: ph.isPrimary,
            displayOrder: ph.displayOrder,
          })),
          syncedAt: new Date(),
        });
        if (res.success) syncedProfiles++;
      }
    } catch (e) {
      console.error('Error syncing profiles to Firebase:', e);
    }

    // Record audit log
    await prisma.adminAuditLog.create({
      data: {
        adminUserId: admin.id,
        action: 'SYNC_FIREBASE',
        entityType: 'FirebaseSync',
        details: `Admin synced ${syncedProfiles} profiles, ${syncedPlans} plans, and site config to Firebase Firestore.`,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Firebase Firestore Sync Complete: ${syncedProfiles} profiles, ${syncedPlans} plans, and site config synchronized!`,
      syncedProfiles,
      syncedPlans,
      syncedConfig,
    });
  } catch (err: any) {
    if (err.message === 'FORBIDDEN_ADMIN_ONLY' || err.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Admin authentication required' }, { status: 403 });
    }
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
