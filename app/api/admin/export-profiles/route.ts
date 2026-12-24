import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import ExcelJS from 'exceljs';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ensureDatabaseReady } from '@/lib/dbBootstrap';
import { normalizeMatrimonyId } from '@/lib/matrimonyId';

export const dynamic = 'force-dynamic';

type ExcelImg = {
  buffer: Buffer;
  extension: 'jpeg' | 'png' | 'gif';
};

function formatDateCell(val?: Date | string | null): string {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function safeCellText(val: unknown, maxLen = 30000): string {
  if (val === null || val === undefined) return '';
  const str = String(val);
  if (str.length > maxLen) {
    return str.slice(0, maxLen) + '...';
  }
  return str;
}

function safePhotoRefCell(photoUrl?: string | null): string {
  if (!photoUrl) return '';
  if (photoUrl.startsWith('data:')) {
    return 'Embedded Image (Uploaded Photo)';
  }
  return safeCellText(photoUrl, 1000);
}

async function normalizeBufferToExcelImage(
  rawBuf: Buffer,
  hintExt?: string
): Promise<ExcelImg | null> {
  if (!rawBuf || rawBuf.length === 0) return null;

  try {
    const req = eval('require') as NodeRequire;
    const sharpLib = req('sharp');
    const converted: Buffer = await sharpLib(rawBuf)
      .rotate()
      .resize(180, 220, { fit: 'cover', position: 'attention' })
      .jpeg({ quality: 82 })
      .toBuffer();
    return { buffer: converted, extension: 'jpeg' };
  } catch {
    if (hintExt === 'png' || hintExt === 'gif' || hintExt === 'jpeg') {
      return { buffer: rawBuf, extension: hintExt };
    }
    return null;
  }
}

async function loadExcelImage(
  photoUrl: string,
  cache: Map<string, ExcelImg | null>
): Promise<ExcelImg | null> {
  if (!photoUrl || typeof photoUrl !== 'string') return null;
  if (cache.has(photoUrl)) return cache.get(photoUrl) || null;

  let result: ExcelImg | null = null;
  try {
    if (photoUrl.startsWith('data:image/')) {
      const match = photoUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
      if (match) {
        const mimeSub = match[1].toLowerCase();
        const hintExt = mimeSub === 'png' ? 'png' : mimeSub === 'gif' ? 'gif' : mimeSub === 'jpeg' || mimeSub === 'jpg' ? 'jpeg' : undefined;
        const rawBuf = Buffer.from(match[2], 'base64');
        result = await normalizeBufferToExcelImage(rawBuf, hintExt);
      }
    } else if (photoUrl.startsWith('/')) {
      const absPath = path.join(process.cwd(), 'public', photoUrl.replace(/^\/+/, ''));
      if (absPath.startsWith(path.join(process.cwd(), 'public')) && fs.existsSync(absPath)) {
        const rawBuf = fs.readFileSync(absPath);
        result = await normalizeBufferToExcelImage(rawBuf);
      }
    } else if (photoUrl.startsWith('https://') || photoUrl.startsWith('http://')) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      try {
        const res = await fetch(photoUrl, { signal: controller.signal });
        if (res.ok) {
          const arrBuf = await res.arrayBuffer();
          const cType = (res.headers.get('content-type') || '').toLowerCase();
          const hintExt = cType.includes('png') ? 'png' : cType.includes('gif') ? 'gif' : cType.includes('jpeg') || cType.includes('jpg') ? 'jpeg' : undefined;
          result = await normalizeBufferToExcelImage(Buffer.from(arrBuf), hintExt);
        }
      } finally {
        clearTimeout(timer);
      }
    }
  } catch {
    result = null;
  }

  cache.set(photoUrl, result);
  return result;
}

export async function GET(request: Request) {
  try {
    await ensureDatabaseReady();
    const admin = await requireAdmin();
    const { searchParams } = new URL(request.url);

    const query = searchParams.get('q');
    const filter = searchParams.get('filter');
    const profileId = searchParams.get('profileId');

    const whereClause: any = {};

    if (profileId && profileId.trim()) {
      whereClause.id = profileId.trim();
    } else {
      if (query && query.trim()) {
        const trimmed = query.trim();
        const normalized = normalizeMatrimonyId(trimmed);
        whereClause.OR = [
          { matrimonyId: { contains: normalized } },
          { fullName: { contains: trimmed } },
          { user: { phoneNumber: { contains: trimmed } } },
        ];
      }

      if (filter === 'unverified') {
        whereClause.isVerified = false;
      } else if (filter === 'pendingApproval') {
        whereClause.isApproved = false;
      } else if (filter === 'suspended') {
        whereClause.user = { accountStatus: 'SUSPENDED' };
      }
    }

    const profiles = await prisma.matrimonyProfile.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            phoneNumber: true,
            accountStatus: true,
            role: true,
            createdAt: true,
            memberships: {
              orderBy: { endDate: 'desc' },
              take: 3,
              include: { plan: true },
            },
          },
        },
        partnerPreferences: true,
        photos: {
          orderBy: [{ isPrimary: 'desc' }, { displayOrder: 'asc' }],
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'RK Marriage Bureau Admin Portal';
    workbook.created = new Date();

    const sheet = workbook.addWorksheet('Member Profiles', {
      views: [{ state: 'frozen', ySplit: 1 }],
    });

    sheet.columns = [
      { header: 'Primary Photo', key: 'photo1Col', width: 16 },
      { header: 'Photo 2', key: 'photo2Col', width: 16 },
      { header: 'Matrimony ID', key: 'matrimonyId', width: 15 },
      { header: 'Full Name', key: 'fullName', width: 24 },
      { header: 'Gender', key: 'gender', width: 10 },
      { header: 'Age', key: 'age', width: 8 },
      { header: 'Date of Birth', key: 'dateOfBirth', width: 14 },
      { header: 'Profile Created By', key: 'profileCreatedBy', width: 16 },
      { header: 'Marital Status', key: 'maritalStatus', width: 16 },
      { header: 'Height', key: 'height', width: 16 },
      { header: 'Weight', key: 'weight', width: 12 },
      { header: 'Mother Tongue', key: 'motherTongue', width: 16 },
      { header: 'Religion', key: 'religion', width: 14 },
      { header: 'Caste', key: 'caste', width: 16 },
      { header: 'Sub-Caste', key: 'subCaste', width: 16 },
      { header: 'Login Phone Number', key: 'loginPhone', width: 18 },
      { header: 'Profile Phone Number', key: 'profilePhone', width: 18 },
      { header: 'Account Status', key: 'accountStatus', width: 15 },
      { header: 'Verified', key: 'isVerified', width: 12 },
      { header: 'Approved', key: 'isApproved', width: 12 },
      { header: 'Published', key: 'isPublished', width: 12 },
      { header: 'Contact Sharing Consent', key: 'contactConsent', width: 20 },
      { header: 'Registration Date', key: 'registrationDate', width: 16 },
      { header: 'Membership Plan', key: 'membershipPlan', width: 22 },
      { header: 'Membership Status', key: 'membershipStatus', width: 16 },
      { header: 'Membership Start Date', key: 'membershipStartDate', width: 18 },
      { header: 'Expiry Date', key: 'expiryDate', width: 16 },
      { header: 'Country', key: 'country', width: 14 },
      { header: 'State', key: 'state', width: 18 },
      { header: 'District', key: 'district', width: 18 },
      { header: 'City', key: 'city', width: 18 },
      { header: 'Residential Location', key: 'residentialLocation', width: 28 },
      { header: 'Highest Qualification', key: 'highestQualification', width: 24 },
      { header: 'Degree Details', key: 'degreeDetails', width: 24 },
      { header: 'College / University', key: 'college', width: 24 },
      { header: 'Profession', key: 'profession', width: 22 },
      { header: 'Job Title', key: 'jobTitle', width: 22 },
      { header: 'Employer / Company', key: 'employer', width: 22 },
      { header: 'Employment Type', key: 'employmentType', width: 16 },
      { header: 'Work Location', key: 'workLocation', width: 18 },
      { header: 'Annual Income Range', key: 'annualIncomeRange', width: 20 },
      { header: 'Work Experience', key: 'workExperience', width: 16 },
      { header: 'Father Name', key: 'fatherName', width: 20 },
      { header: 'Father Occupation', key: 'fatherOccupation', width: 22 },
      { header: 'Mother Name', key: 'motherName', width: 20 },
      { header: 'Mother Occupation', key: 'motherOccupation', width: 22 },
      { header: 'Brothers', key: 'brothersCount', width: 10 },
      { header: 'Sisters', key: 'sistersCount', width: 10 },
      { header: 'Family Type', key: 'familyType', width: 14 },
      { header: 'Family Values', key: 'familyValues', width: 14 },
      { header: 'Family Background', key: 'familyBackground', width: 32 },
      { header: 'Family Location', key: 'familyLocation', width: 18 },
      { header: 'Additional Family Info', key: 'additionalFamilyInfo', width: 28 },
      { header: 'Languages Known', key: 'languagesKnown', width: 24 },
      { header: 'Hobbies & Interests', key: 'hobbies', width: 28 },
      { header: 'Dietary Preference', key: 'dietaryPreference', width: 16 },
      { header: 'Bio / About', key: 'bio', width: 40 },
      { header: 'Personality', key: 'personality', width: 28 },
      { header: 'Additional Info', key: 'additionalInfo', width: 28 },
      { header: 'Partner Pref Gender', key: 'prefGender', width: 16 },
      { header: 'Partner Min Age', key: 'prefMinAge', width: 14 },
      { header: 'Partner Max Age', key: 'prefMaxAge', width: 14 },
      { header: 'Partner Marital Status', key: 'prefMaritalStatus', width: 20 },
      { header: 'Partner Education', key: 'prefEducation', width: 22 },
      { header: 'Partner Profession', key: 'prefProfession', width: 22 },
      { header: 'Partner Income Range', key: 'prefIncomeRange', width: 20 },
      { header: 'Partner Religion', key: 'prefReligion', width: 16 },
      { header: 'Partner Mother Tongue', key: 'prefMotherTongue', width: 18 },
      { header: 'Partner Country', key: 'prefCountry', width: 16 },
      { header: 'Partner State', key: 'prefState', width: 18 },
      { header: 'Partner City', key: 'prefCity', width: 18 },
      { header: 'Partner Expectations', key: 'prefExpectations', width: 34 },
      { header: 'Photo 1 Reference', key: 'photo1Ref', width: 28 },
      { header: 'Photo 2 Reference', key: 'photo2Ref', width: 28 },
    ];

    const headerRow = sheet.getRow(1);
    headerRow.height = 28;
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF6B21A8' },
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.border = {
        bottom: { style: 'medium', color: { argb: 'FFEC4899' } },
      };
    });

    const imageCache = new Map<string, ExcelImg | null>();
    const now = new Date();

    for (const p of profiles) {
      const latestMembership = p.user?.memberships?.[0] || null;
      const isMemActive =
        latestMembership &&
        latestMembership.status === 'ACTIVE' &&
        new Date(latestMembership.endDate) >= now;

      const photo1Url = p.photos?.[0]?.photoUrl || '';
      const photo2Url = p.photos?.[1]?.photoUrl || '';

      const row = sheet.addRow({
        photo1Col: photo1Url ? '' : 'No Photo',
        photo2Col: photo2Url ? '' : 'No Photo',
        matrimonyId: safeCellText(p.matrimonyId),
        fullName: safeCellText(p.fullName),
        gender: safeCellText(p.gender),
        age: p.age,
        dateOfBirth: formatDateCell(p.dateOfBirth),
        profileCreatedBy: safeCellText(p.profileCreatedBy),
        maritalStatus: safeCellText(p.maritalStatus),
        height: safeCellText(p.height),
        weight: safeCellText(p.weight),
        motherTongue: safeCellText(p.motherTongue),
        religion: safeCellText(p.religion),
        caste: safeCellText(p.caste),
        subCaste: safeCellText(p.subCaste),
        loginPhone: safeCellText(p.user?.phoneNumber),
        profilePhone: safeCellText(p.user?.phoneNumber),
        accountStatus: safeCellText(p.user?.accountStatus),
        isVerified: p.isVerified ? 'Verified' : 'Unverified',
        isApproved: p.isApproved ? 'Yes' : 'No',
        isPublished: p.isPublished ? 'Yes' : 'No',
        contactConsent: p.contactSharingConsent ? 'Enabled' : 'Paused',
        registrationDate: formatDateCell(p.createdAt || p.user?.createdAt),
        membershipPlan: latestMembership
          ? `${latestMembership.plan?.name || latestMembership.planId}${
              latestMembership.paymentId === 'FREE_PROMO_REG' ? ' (Free Reg)' : ''
            }`
          : 'No Plan',
        membershipStatus: latestMembership
          ? isMemActive
            ? 'Active'
            : 'Expired'
          : 'None',
        membershipStartDate: formatDateCell(latestMembership?.startDate),
        expiryDate: formatDateCell(latestMembership?.endDate),
        country: safeCellText(p.country),
        state: safeCellText(p.state),
        district: safeCellText(p.district),
        city: safeCellText(p.city),
        residentialLocation: safeCellText(p.residentialLocation),
        highestQualification: safeCellText(p.highestQualification),
        degreeDetails: safeCellText(p.degreeDetails),
        college: safeCellText(p.college),
        profession: safeCellText(p.profession),
        jobTitle: safeCellText(p.jobTitle),
        employer: safeCellText(p.employer),
        employmentType: safeCellText(p.employmentType),
        workLocation: safeCellText(p.workLocation),
        annualIncomeRange: safeCellText(p.annualIncomeRange),
        workExperience: safeCellText(p.workExperience),
        fatherName: safeCellText(p.fatherName),
        fatherOccupation: safeCellText(p.fatherOccupation),
        motherName: safeCellText(p.motherName),
        motherOccupation: safeCellText(p.motherOccupation),
        brothersCount: p.brothersCount ?? 0,
        sistersCount: p.sistersCount ?? 0,
        familyType: safeCellText(p.familyType),
        familyValues: safeCellText(p.familyValues),
        familyBackground: safeCellText(p.familyBackground),
        familyLocation: safeCellText(p.familyLocation),
        additionalFamilyInfo: safeCellText(p.additionalFamilyInfo),
        languagesKnown: safeCellText(p.languagesKnown),
        hobbies: safeCellText(p.hobbies),
        dietaryPreference: safeCellText(p.dietaryPreference),
        bio: safeCellText(p.bio),
        personality: safeCellText(p.personality),
        additionalInfo: safeCellText(p.additionalInfo),
        prefGender: safeCellText(p.partnerPreferences?.preferredGender),
        prefMinAge: p.partnerPreferences?.minAge ?? '',
        prefMaxAge: p.partnerPreferences?.maxAge ?? '',
        prefMaritalStatus: safeCellText(p.partnerPreferences?.maritalStatus),
        prefEducation: safeCellText(p.partnerPreferences?.education),
        prefProfession: safeCellText(p.partnerPreferences?.profession),
        prefIncomeRange: safeCellText(p.partnerPreferences?.incomeRange),
        prefReligion: safeCellText(p.partnerPreferences?.religion),
        prefMotherTongue: safeCellText(p.partnerPreferences?.motherTongue),
        prefCountry: safeCellText(p.partnerPreferences?.preferredCountry),
        prefState: safeCellText(p.partnerPreferences?.preferredState),
        prefCity: safeCellText(p.partnerPreferences?.preferredCity),
        prefExpectations: safeCellText(p.partnerPreferences?.additionalExpectations),
        photo1Ref: safePhotoRefCell(photo1Url),
        photo2Ref: safePhotoRefCell(photo2Url),
      });

      const hasAnyPhoto = Boolean(photo1Url || photo2Url);
      row.height = hasAnyPhoto ? 84 : 26;
      row.alignment = { vertical: 'middle', wrapText: true };

      const zeroBasedRow = row.number - 1;

      if (photo1Url) {
        const img1 = await loadExcelImage(photo1Url, imageCache);
        if (img1) {
          const imgId1 = workbook.addImage({
            buffer: img1.buffer as any,
            extension: img1.extension,
          });
          sheet.addImage(imgId1, {
            tl: { col: 0, row: zeroBasedRow } as any,
            ext: { width: 92, height: 102 },
            editAs: 'oneCell',
          });
        } else {
          row.getCell(1).value = 'Image Unavailable';
        }
      }

      if (photo2Url) {
        const img2 = await loadExcelImage(photo2Url, imageCache);
        if (img2) {
          const imgId2 = workbook.addImage({
            buffer: img2.buffer as any,
            extension: img2.extension,
          });
          sheet.addImage(imgId2, {
            tl: { col: 1, row: zeroBasedRow } as any,
            ext: { width: 92, height: 102 },
            editAs: 'oneCell',
          });
        } else {
          row.getCell(2).value = 'Image Unavailable';
        }
      }
    }

    await prisma.adminAuditLog.create({
      data: {
        adminUserId: admin.id,
        action: 'EXPORT_PROFILES_EXCEL',
        entityType: 'MatrimonyProfile',
        entityId: profileId || null,
        details: `Admin exported ${profiles.length} profile(s) with photos and full details to Excel (.xlsx).`,
      },
    });

    const outBuffer = await workbook.xlsx.writeBuffer();
    const fileLabel =
      profileId && profiles[0]?.matrimonyId
        ? `RK_Marriage_Bureau_${profiles[0].matrimonyId}.xlsx`
        : `RK_Marriage_Bureau_Profiles_${new Date().toISOString().slice(0, 10)}.xlsx`;

    return new NextResponse(Buffer.from(outBuffer), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${fileLabel}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error: any) {
    if (error?.message === 'FORBIDDEN_ADMIN_ONLY' || error?.message === 'UNAUTHORIZED') {
      return NextResponse.json(
        { success: false, message: 'Admin access required' },
        { status: 403 }
      );
    }
    console.error('Excel export error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to export Excel file.' },
      { status: 500 }
    );
  }
}
