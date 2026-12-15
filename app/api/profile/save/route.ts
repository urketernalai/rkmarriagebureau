import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { generateNextMatrimonyId } from '@/lib/matrimonyId';
import { grantFreePromoMembershipIfEligible } from '@/lib/membership';
import { dispatchProfileIdWhatsAppNotification } from '@/lib/whatsapp';

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = await request.json();

    const {
      fullName,
      profileCreatedBy = 'Self',
      dateOfBirth,
      gender,
      maritalStatus,
      height,
      weight,
      motherTongue,
      religion,
      caste,
      subCaste,
      nationality = 'Indian',
      country = 'India',
      state,
      district,
      city,
      residentialLocation,
      highestQualification,
      degreeDetails,
      college,
      profession,
      jobTitle,
      employer,
      employmentType,
      workLocation,
      annualIncomeRange,
      workExperience,
      fatherName,
      fatherOccupation,
      motherName,
      motherOccupation,
      brothersCount = 0,
      sistersCount = 0,
      familyType = 'Nuclear',
      familyValues = 'Moderate',
      familyBackground,
      familyLocation,
      additionalFamilyInfo,
      languagesKnown,
      hobbies,
      dietaryPreference,
      bio,
      personality,
      additionalInfo,
      contactSharingConsent = true,
      partnerPreferences,
      photos = [],
    } = body;

    // Validate required fields
    if (!fullName || !dateOfBirth || !gender || !maritalStatus || !height || !motherTongue || !religion || !state || !city || !highestQualification || !profession || !annualIncomeRange) {
      return NextResponse.json(
        { success: false, message: 'Please fill in all mandatory profile fields.' },
        { status: 400 }
      );
    }

    // Validate adult age (18 or older)
    const dob = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      age--;
    }

    if (age < 18) {
      return NextResponse.json(
        { success: false, message: 'Only eligible adults aged 18 or older can register.' },
        { status: 400 }
      );
    }

    // Check if user already has a profile
    let profile = await prisma.matrimonyProfile.findUnique({
      where: { userId: session.id },
    });

    let matrimonyId: string;
    if (profile) {
      matrimonyId = profile.matrimonyId;
    } else {
      // Generate permanent, unique sequential Matrimony ID
      matrimonyId = await generateNextMatrimonyId();
    }

    const savedProfile = await prisma.matrimonyProfile.upsert({
      where: { userId: session.id },
      update: {
        fullName,
        profileCreatedBy,
        dateOfBirth: dob,
        age,
        gender,
        maritalStatus,
        height,
        weight: weight || null,
        motherTongue,
        religion,
        caste: caste || null,
        subCaste: subCaste || null,
        nationality,
        country,
        state,
        district: district || null,
        city,
        residentialLocation: residentialLocation || null,
        highestQualification,
        degreeDetails: degreeDetails || null,
        college: college || null,
        profession,
        jobTitle: jobTitle || null,
        employer: employer || null,
        employmentType: employmentType || null,
        workLocation: workLocation || null,
        annualIncomeRange,
        workExperience: workExperience || null,
        fatherName: fatherName || null,
        fatherOccupation: fatherOccupation || null,
        motherName: motherName || null,
        motherOccupation: motherOccupation || null,
        brothersCount: Number(brothersCount) || 0,
        sistersCount: Number(sistersCount) || 0,
        familyType,
        familyValues,
        familyBackground: familyBackground || null,
        familyLocation: familyLocation || null,
        additionalFamilyInfo: additionalFamilyInfo || null,
        languagesKnown: Array.isArray(languagesKnown) ? languagesKnown.join(', ') : languagesKnown || null,
        hobbies: hobbies || null,
        dietaryPreference: dietaryPreference || null,
        bio: bio || null,
        personality: personality || null,
        additionalInfo: additionalInfo || null,
        contactSharingConsent: Boolean(contactSharingConsent),
        isCompleted: true,
      },
      create: {
        userId: session.id,
        matrimonyId,
        fullName,
        profileCreatedBy,
        dateOfBirth: dob,
        age,
        gender,
        maritalStatus,
        height,
        weight: weight || null,
        motherTongue,
        religion,
        caste: caste || null,
        subCaste: subCaste || null,
        nationality,
        country,
        state,
        district: district || null,
        city,
        residentialLocation: residentialLocation || null,
        highestQualification,
        degreeDetails: degreeDetails || null,
        college: college || null,
        profession,
        jobTitle: jobTitle || null,
        employer: employer || null,
        employmentType: employmentType || null,
        workLocation: workLocation || null,
        annualIncomeRange,
        workExperience: workExperience || null,
        fatherName: fatherName || null,
        fatherOccupation: fatherOccupation || null,
        motherName: motherName || null,
        motherOccupation: motherOccupation || null,
        brothersCount: Number(brothersCount) || 0,
        sistersCount: Number(sistersCount) || 0,
        familyType,
        familyValues,
        familyBackground: familyBackground || null,
        familyLocation: familyLocation || null,
        additionalFamilyInfo: additionalFamilyInfo || null,
        languagesKnown: Array.isArray(languagesKnown) ? languagesKnown.join(', ') : languagesKnown || null,
        hobbies: hobbies || null,
        dietaryPreference: dietaryPreference || null,
        bio: bio || null,
        personality: personality || null,
        additionalInfo: additionalInfo || null,
        contactSharingConsent: Boolean(contactSharingConsent),
        isCompleted: true,
        isVerified: false,
        isApproved: true,
        isPublished: true,
      },
    });

    // Save or update Partner Preferences if provided
    if (partnerPreferences) {
      await prisma.partnerPreferences.upsert({
        where: { profileId: savedProfile.id },
        update: {
          preferredGender: partnerPreferences.preferredGender || (gender === 'Male' ? 'Female' : 'Male'),
          minAge: partnerPreferences.minAge ? Number(partnerPreferences.minAge) : 21,
          maxAge: partnerPreferences.maxAge ? Number(partnerPreferences.maxAge) : 38,
          maritalStatus: partnerPreferences.maritalStatus || 'Any',
          minHeight: partnerPreferences.minHeight || null,
          maxHeight: partnerPreferences.maxHeight || null,
          education: partnerPreferences.education || null,
          profession: partnerPreferences.profession || null,
          incomeRange: partnerPreferences.incomeRange || null,
          religion: partnerPreferences.religion || null,
          motherTongue: partnerPreferences.motherTongue || null,
          preferredCountry: partnerPreferences.preferredCountry || 'India',
          preferredState: partnerPreferences.preferredState || null,
          preferredDistrict: partnerPreferences.preferredDistrict || null,
          preferredCity: partnerPreferences.preferredCity || null,
          additionalExpectations: partnerPreferences.additionalExpectations || null,
        },
        create: {
          profileId: savedProfile.id,
          preferredGender: partnerPreferences.preferredGender || (gender === 'Male' ? 'Female' : 'Male'),
          minAge: partnerPreferences.minAge ? Number(partnerPreferences.minAge) : 21,
          maxAge: partnerPreferences.maxAge ? Number(partnerPreferences.maxAge) : 38,
          maritalStatus: partnerPreferences.maritalStatus || 'Any',
          minHeight: partnerPreferences.minHeight || null,
          maxHeight: partnerPreferences.maxHeight || null,
          education: partnerPreferences.education || null,
          profession: partnerPreferences.profession || null,
          incomeRange: partnerPreferences.incomeRange || null,
          religion: partnerPreferences.religion || null,
          motherTongue: partnerPreferences.motherTongue || null,
          preferredCountry: partnerPreferences.preferredCountry || 'India',
          preferredState: partnerPreferences.preferredState || null,
          preferredDistrict: partnerPreferences.preferredDistrict || null,
          preferredCity: partnerPreferences.preferredCity || null,
          additionalExpectations: partnerPreferences.additionalExpectations || null,
        },
      });
    }

    // Save photos if provided
    if (Array.isArray(photos) && photos.length > 0) {
      for (let i = 0; i < photos.length; i++) {
        const photoItem = photos[i];
        const photoUrl = typeof photoItem === 'string' ? photoItem : photoItem.photoUrl;
        if (photoUrl) {
          const isPrimary = i === 0;
          await prisma.profilePhoto.create({
            data: {
              profileId: savedProfile.id,
              photoUrl,
              isPrimary,
              displayOrder: i + 1,
            },
          });
        }
      }
    }

    // If Admin's Free Profile Registration promo is active right now, activate ₹0 registration membership
    // (Mandatory contact unlock recharge remains enforced per plan!)
    const promoResult = await grantFreePromoMembershipIfEligible(session.id);

    // Prepare WhatsApp notification / direct send URL for generated Matrimony ID -> +91 89777 18577
    const whatsappNotify = await dispatchProfileIdWhatsAppNotification({
      userId: session.id,
      matrimonyId: savedProfile.matrimonyId,
      fullName: savedProfile.fullName,
      phoneNumber: session.phoneNumber,
      city: savedProfile.city,
      state: savedProfile.state,
    });

    return NextResponse.json({
      success: true,
      message: 'Profile saved successfully!',
      matrimonyId: savedProfile.matrimonyId,
      profile: savedProfile,
      freeMembershipActivated: promoResult.activated,
      freePromoPlanName: promoResult.activated ? promoResult.promo.planName : null,
      contactUnlockFee: promoResult.activated ? promoResult.promo.contactUnlockPrice : null,
      contactUnlockDays: promoResult.activated ? promoResult.promo.contactUnlockDays : null,
      whatsappNotify,
    });
  } catch (error: any) {
    console.error('Error saving matrimony profile:', error);
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Please log in to continue.' }, { status: 401 });
    }
    return NextResponse.json(
      { success: false, message: 'Error saving profile: ' + (error.message || 'Server error') },
      { status: 500 }
    );
  }
}
