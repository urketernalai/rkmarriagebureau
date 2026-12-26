import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { normalizeMatrimonyId, isValidMatrimonyIdFormat } from '@/lib/matrimonyId';
import { getSessionUser } from '@/lib/auth';
import { checkContactAccess } from '@/lib/contactUnlock';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`search:by-id:${ip}`, 30, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Too many Matrimony ID lookup attempts. Please wait ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const { searchParams } = new URL(request.url);
    const rawId = searchParams.get('id');

    if (!rawId || !rawId.trim()) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid Matrimony ID.' },
        { status: 400 }
      );
    }

    const session = await getSessionUser();

    // Enforce authentication & membership rules for Matrimony ID search
    if (!session) {
      return NextResponse.json(
        {
          success: false,
          requiresAuth: true,
          message: 'Please sign in with your mobile number & password and activate a membership plan to search members by Matrimony ID.',
        },
        { status: 401 }
      );
    }

    const normalizedId = normalizeMatrimonyId(rawId);

    // Check membership gate unless Admin or looking up own Matrimony ID
    const isOwnId = session.profile?.matrimonyId === normalizedId;
    if (session.role !== 'ADMIN' && !isOwnId) {
      if (!session.profile || !session.profile.isCompleted) {
        return NextResponse.json(
          {
            success: false,
            requiresProfile: true,
            message: 'Please complete your matrimonial registration form before searching by Matrimony ID.',
          },
          { status: 403 }
        );
      }

      if (!session.activeMembership) {
        return NextResponse.json(
          {
            success: false,
            requiresMembership: true,
            message: 'An active membership plan (Basic, Premium, or Extended) is required to view profiles by Matrimony ID.',
          },
          { status: 403 }
        );
      }
    }

    // Verify format
    if (!isValidMatrimonyIdFormat(normalizedId)) {
      return NextResponse.json({
        success: false,
        message: 'No matching profile found. Please check the Matrimony ID and try again.',
      });
    }

    // Backend exact match query
    const profile = await prisma.matrimonyProfile.findFirst({
      where: {
        matrimonyId: normalizedId,
        isCompleted: true,
        isApproved: true,
        isPublished: true,
        user: {
          accountStatus: 'ACTIVE',
        },
      },
      include: {
        photos: {
          orderBy: [{ isPrimary: 'desc' }, { displayOrder: 'asc' }],
        },
        partnerPreferences: true,
      },
    });

    if (!profile) {
      return NextResponse.json({
        success: false,
        message: 'No matching profile found. Please check the Matrimony ID and try again.',
      });
    }

    // Determine viewer session and contact access status
    // Strict member privacy: never return another member's phone number directly in search results.
    // Only Admin or the profile owner receives contact details directly; members must click Contact
    // and verify their registered mobile number + password via /api/contact/verify-reveal.
    const isAdminOrOwner = session.role === 'ADMIN' || session.id === profile.userId;
    const contactStatus = isAdminOrOwner
      ? await checkContactAccess(session.id, profile.id)
      : {
          isUnlocked: false,
          phoneNumber: null,
          canUnlock: false,
          unlockFee: 0,
          requiresPayment: false,
          reason:
            'Contact Number Hidden — Click Contact and verify your registered phone number & password to view.',
          entitlement: null,
        };

    // Check if shortlisted or interest sent by viewer
    let isShortlisted = false;
    let interestStatus: string | null = null;

    if (session && session.profile) {
      const shortlist = await prisma.shortlist.findUnique({
        where: {
          userId_targetProfileId: {
            userId: session.id,
            targetProfileId: profile.id,
          },
        },
      });
      isShortlisted = !!shortlist;

      const interest = await prisma.interest.findUnique({
        where: {
          senderProfileId_receiverProfileId: {
            senderProfileId: session.profile.id,
            receiverProfileId: profile.id,
          },
        },
      });
      if (interest) {
        interestStatus = interest.status;
      }
    }

    // Construct safe profile object — STRICT PRIVACY: phone number is NEVER sent unless contactStatus.isUnlocked is true
    const safeProfile = {
      id: profile.id,
      matrimonyId: profile.matrimonyId,
      fullName: profile.fullName,
      gender: profile.gender,
      age: profile.age,
      maritalStatus: profile.maritalStatus,
      height: profile.height,
      weight: profile.weight,
      motherTongue: profile.motherTongue,
      religion: profile.religion,
      caste: profile.caste,
      subCaste: profile.subCaste,
      state: profile.state,
      city: profile.city,
      residentialLocation: profile.residentialLocation,
      highestQualification: profile.highestQualification,
      degreeDetails: profile.degreeDetails,
      college: profile.college,
      profession: profile.profession,
      jobTitle: profile.jobTitle,
      employer: profile.employer,
      annualIncomeRange: profile.annualIncomeRange,
      workLocation: profile.workLocation,
      familyType: profile.familyType,
      familyValues: profile.familyValues,
      familyBackground: profile.familyBackground,
      languagesKnown: profile.languagesKnown,
      hobbies: profile.hobbies,
      dietaryPreference: profile.dietaryPreference,
      bio: profile.bio,
      isVerified: profile.isVerified,
      contactSharingConsent: profile.contactSharingConsent,
      photos:
        profile.photoPrivacy === 'REQUEST_ONLY' && session.id !== profile.userId && session.role !== 'ADMIN'
          ? []
          : profile.photos.map((p) => ({
              id: p.id,
              photoUrl: p.photoUrl,
              isPrimary: p.isPrimary,
            })),
      partnerPreferences: profile.partnerPreferences,
      isOwnProfile: session?.id === profile.userId,
      registrationDate: session?.id === profile.userId ? profile.createdAt : undefined,
      ownMembership: session?.id === profile.userId ? session.latestMembership : null,
    };

    return NextResponse.json({
      success: true,
      profile: safeProfile,
      contactStatus: {
        isUnlocked: contactStatus.isUnlocked,
        // Only return phone number if explicitly authorized and unlocked
        phoneNumber: contactStatus.isUnlocked ? contactStatus.phoneNumber : null,
        message: contactStatus.isUnlocked
          ? 'Contact details verified'
          : 'Contact Number Hidden — Complete Registration to Connect.',
        canUnlock: contactStatus.canUnlock,
        unlockFee: contactStatus.unlockFee,
        requiresPayment: contactStatus.requiresPayment,
        reason: contactStatus.reason,
        entitlement: contactStatus.entitlement,
      },
      social: {
        isShortlisted,
        interestStatus,
      },
    });
  } catch (error: any) {
    console.error('Error in search-by-id:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'No matching profile found. Please check the Matrimony ID and try again.',
      },
      { status: 500 }
    );
  }
}
