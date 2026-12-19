import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`search:matches:${ip}`, 60, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Too many search requests. Please try again in ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const { searchParams } = new URL(request.url);
    const session = await getSessionUser();

    // Enforce authentication, completed profile, and active membership (Admins exempt)
    if (!session) {
      return NextResponse.json(
        {
          success: false,
          requiresAuth: true,
          message: 'Please sign in with your mobile number & password to access Advanced Matrimonial Match Search.',
        },
        { status: 401 }
      );
    }

    if (session.role !== 'ADMIN') {
      if (!session.profile || !session.profile.isCompleted) {
        return NextResponse.json(
          {
            success: false,
            requiresProfile: true,
            message: 'Please complete your matrimonial registration form before searching matches.',
          },
          { status: 403 }
        );
      }

      if (!session.profile.isApproved || !session.profile.isPublished) {
        return NextResponse.json(
          {
            success: false,
            requiresApproval: true,
            message: 'Your profile is awaiting publication or verification approval before Match Search is enabled.',
          },
          { status: 403 }
        );
      }

      if (!session.activeMembership) {
        return NextResponse.json(
          {
            success: false,
            requiresMembership: true,
            message: 'An active Membership Plan (Basic, Premium, or Extended) is required to search matches.',
          },
          { status: 403 }
        );
      }
    }

    // Query parameters
    const gender = searchParams.get('gender');
    const minAge = searchParams.get('minAge') ? Number(searchParams.get('minAge')) : 18;
    const maxAge = searchParams.get('maxAge') ? Number(searchParams.get('maxAge')) : 70;
    const maritalStatus = searchParams.get('maritalStatus');
    const religion = searchParams.get('religion');
    const caste = searchParams.get('caste');
    const motherTongue = searchParams.get('motherTongue');
    const state = searchParams.get('state');
    const city = searchParams.get('city');
    const education = searchParams.get('education');
    const profession = searchParams.get('profession');
    const incomeRange = searchParams.get('incomeRange');
    const verifiedOnly = searchParams.get('verifiedOnly') === 'true';
    const sortBy = searchParams.get('sortBy') || 'recent'; // recent, ageAsc, ageDesc
    const page = Math.max(1, Number(searchParams.get('page') || '1'));
    const limit = Math.max(1, Math.min(50, Number(searchParams.get('limit') || '12')));
    const skip = (page - 1) * limit;

    // Base filters: published, approved, adult, active user
    const whereClause: any = {
      isCompleted: true,
      isApproved: true,
      isPublished: true,
      user: {
        accountStatus: 'ACTIVE',
      },
      age: {
        gte: minAge,
        lte: maxAge,
      },
    };

    // Exclude logged in user's own profile & blocked profiles
    const blockedRecords = await prisma.blockedMember.findMany({
      where: { blockerUserId: session.id },
      select: { blockedProfileId: true },
    });
    const blockedIds = blockedRecords.map((b) => b.blockedProfileId);

    whereClause.userId = {
      not: session.id,
    };
    if (blockedIds.length > 0) {
      whereClause.id = {
        notIn: blockedIds,
      };
    }

    if (gender && gender !== 'ALL') {
      whereClause.gender = gender;
    } else if (session?.profile?.gender) {
      // Default to opposite gender if not explicitly specified
      whereClause.gender = session.profile.gender === 'Male' ? 'Female' : 'Male';
    }

    if (maritalStatus && maritalStatus !== 'Any') {
      whereClause.maritalStatus = maritalStatus;
    }

    if (religion && religion !== 'Any') {
      whereClause.religion = religion;
    }

    if (caste && caste !== 'Any') {
      whereClause.caste = { contains: caste };
    }

    if (motherTongue && motherTongue !== 'Any') {
      whereClause.motherTongue = motherTongue;
    }

    if (state && state !== 'Any') {
      whereClause.state = state;
    }

    if (city && city !== 'Any') {
      whereClause.city = { contains: city };
    }

    if (education && education !== 'Any') {
      whereClause.highestQualification = { contains: education };
    }

    if (profession && profession !== 'Any') {
      whereClause.profession = { contains: profession };
    }

    if (incomeRange && incomeRange !== 'Any') {
      whereClause.annualIncomeRange = { contains: incomeRange };
    }

    if (verifiedOnly) {
      whereClause.isVerified = true;
    }

    // Sorting
    let orderBy: any = { createdAt: 'desc' };
    if (sortBy === 'ageAsc') {
      orderBy = { age: 'asc' };
    } else if (sortBy === 'ageDesc') {
      orderBy = { age: 'desc' };
    } else if (sortBy === 'recent') {
      orderBy = { updatedAt: 'desc' };
    }

    // Execute queries in parallel
    const [totalCount, profiles] = await Promise.all([
      prisma.matrimonyProfile.count({ where: whereClause }),
      prisma.matrimonyProfile.findMany({
        where: whereClause,
        orderBy,
        skip,
        take: limit,
        include: {
          photos: {
            orderBy: [{ isPrimary: 'desc' }, { displayOrder: 'asc' }],
            take: 2,
          },
        },
      }),
    ]);

    // Check user's shortlists if logged in
    let userShortlistIds = new Set<string>();
    if (session) {
      const shortlists = await prisma.shortlist.findMany({
        where: { userId: session.id },
        select: { targetProfileId: true },
      });
      userShortlistIds = new Set(shortlists.map((s) => s.targetProfileId));
    }

    // Map profiles into safe public search card format:
    // STRICT PRIVACY: Phone number is NEVER sent in search listings!
    const items = profiles.map((p) => {
      const visiblePhotos = p.photoPrivacy === 'REQUEST_ONLY' ? [] : p.photos.map((ph) => ph.photoUrl);
      const primaryPhoto = visiblePhotos[0] || null;

      return {
        id: p.id,
        matrimonyId: p.matrimonyId,
        fullName: p.fullName,
        gender: p.gender,
        age: p.age,
        height: p.height,
        maritalStatus: p.maritalStatus,
        motherTongue: p.motherTongue,
        religion: p.religion,
        caste: p.caste,
        state: p.state,
        city: p.city,
        highestQualification: p.highestQualification,
        profession: p.profession,
        jobTitle: p.jobTitle,
        annualIncomeRange: p.annualIncomeRange,
        bio: p.bio ? (p.bio.length > 140 ? p.bio.slice(0, 140) + '...' : p.bio) : null,
        photoUrl: primaryPhoto,
        photos: visiblePhotos,
        isVerified: p.isVerified,
        contactStatusText: 'Contact Number Hidden — Complete Registration to Connect.',
        isShortlisted: userShortlistIds.has(p.id),
      };
    });

    return NextResponse.json({
      success: true,
      totalCount,
      page,
      limit,
      totalPages: Math.ceil(totalCount / limit),
      items,
    });
  } catch (error: any) {
    console.error('Error in search/matches:', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
