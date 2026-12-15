import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { normalizePhoneNumber, isValidIndianMobile } from '@/lib/otp';

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();

    const {
      profileId,
      // Words & Content
      fullName,
      profession,
      highestQualification,
      jobTitle,
      employer,
      annualIncomeRange,
      bio,
      personality,
      motherTongue,
      religion,
      caste,
      subCaste,
      maritalStatus,
      // Phone Number
      phoneNumber,
      // Address & Location
      country,
      state,
      district,
      city,
      residentialLocation,
      // Images
      photos,
      // Status
      isVerified,
      isApproved,
    } = body;

    if (!profileId) {
      return NextResponse.json({ success: false, message: 'profileId is required.' }, { status: 400 });
    }

    const profile = await prisma.matrimonyProfile.findUnique({
      where: { id: profileId },
      include: { user: true },
    });

    if (!profile) {
      return NextResponse.json({ success: false, message: 'Profile not found.' }, { status: 404 });
    }

    // 1. If phone number is updated by Admin, validate and update on User model
    if (phoneNumber && phoneNumber !== profile.user.phoneNumber) {
      const normalized = normalizePhoneNumber(phoneNumber);
      if (!isValidIndianMobile(normalized)) {
        return NextResponse.json(
          { success: false, message: 'Please provide a valid 10-digit Indian mobile number.' },
          { status: 400 }
        );
      }

      // Check for conflict
      const existingUser = await prisma.user.findUnique({
        where: { phoneNumber: normalized },
      });

      if (existingUser && existingUser.id !== profile.userId) {
        return NextResponse.json(
          { success: false, message: 'This phone number is already registered to another member.' },
          { status: 400 }
        );
      }

      await prisma.user.update({
        where: { id: profile.userId },
        data: { phoneNumber: normalized },
      });
    }

    // 2. Update MatrimonyProfile words, location, and status
    const updateData: any = {};
    if (fullName !== undefined) updateData.fullName = fullName;
    if (profession !== undefined) updateData.profession = profession;
    if (highestQualification !== undefined) updateData.highestQualification = highestQualification;
    if (jobTitle !== undefined) updateData.jobTitle = jobTitle;
    if (employer !== undefined) updateData.employer = employer;
    if (annualIncomeRange !== undefined) updateData.annualIncomeRange = annualIncomeRange;
    if (bio !== undefined) updateData.bio = bio;
    if (personality !== undefined) updateData.personality = personality;
    if (motherTongue !== undefined) updateData.motherTongue = motherTongue;
    if (religion !== undefined) updateData.religion = religion;
    if (caste !== undefined) updateData.caste = caste;
    if (subCaste !== undefined) updateData.subCaste = subCaste;
    if (maritalStatus !== undefined) updateData.maritalStatus = maritalStatus;

    if (country !== undefined) updateData.country = country;
    if (state !== undefined) updateData.state = state;
    if (district !== undefined) updateData.district = district;
    if (city !== undefined) updateData.city = city;
    if (residentialLocation !== undefined) updateData.residentialLocation = residentialLocation;

    if (isVerified !== undefined) updateData.isVerified = Boolean(isVerified);
    if (isApproved !== undefined) updateData.isApproved = Boolean(isApproved);

    const updatedProfile = await prisma.matrimonyProfile.update({
      where: { id: profileId },
      data: updateData,
    });

    // 3. Update photos if provided
    if (Array.isArray(photos)) {
      // Remove old photos and set new
      await prisma.profilePhoto.deleteMany({
        where: { profileId },
      });

      for (let i = 0; i < photos.length; i++) {
        const photoUrl = typeof photos[i] === 'string' ? photos[i] : photos[i].photoUrl;
        if (photoUrl) {
          await prisma.profilePhoto.create({
            data: {
              profileId,
              photoUrl,
              isPrimary: i === 0,
              displayOrder: i + 1,
            },
          });
        }
      }
    }

    // Record audit log
    await prisma.adminAuditLog.create({
      data: {
        adminUserId: admin.id,
        action: 'ADMIN_EDIT_MEMBER_PROFILE',
        entityType: 'MatrimonyProfile',
        entityId: profileId,
        details: `Admin modified details for member ${updatedProfile.fullName} (${updatedProfile.matrimonyId}).`,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Profile ${updatedProfile.matrimonyId} updated successfully by administrator.`,
      profile: updatedProfile,
    });
  } catch (err: any) {
    if (err.message === 'FORBIDDEN_ADMIN_ONLY' || err.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Admin access required.' }, { status: 403 });
    }
    console.error('Error in admin edit-profile:', err);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
