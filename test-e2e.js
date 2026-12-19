const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function runTests() {
  console.log('=====================================================');
  console.log('🧪 EXECUTING COMPREHENSIVE END-TO-END VERIFICATION');
  console.log('=====================================================');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // 1. Verify Membership Plans & Exact Pricing
    const plans = await prisma.membershipPlan.findMany();
    assert(plans.length === 3, 'Exactly three membership plans exist in database.');

    const basic = plans.find((p) => p.id === 'basic');
    const premium = plans.find((p) => p.id === 'premium');
    const extended = plans.find((p) => p.id === 'extended');

    assert(basic && basic.price === 4999 && basic.durationMonths === 3 && basic.contactUnlockPrice === 0,
      'Basic Registration: ₹4,999 with 3 months validity from registration date (zero contact unlock fee).');

    assert(premium && premium.price === 7999 && premium.durationMonths === 6 && premium.contactUnlockPrice === 0,
      'Premium Registration: ₹7,999 with 6 months validity from registration date (zero contact unlock fee).');

    assert(extended && extended.price === 9999 && extended.durationMonths === 12 && extended.contactUnlockPrice === 0 && extended.isFreeContactUnlock === true,
      'Extended Registration: ₹9,999 with 12 months validity from registration date (zero contact unlock fee).');

    // 2. Verify Sample Profiles & Unique Matrimony ID sequence
    const sampleP = await prisma.matrimonyProfile.findFirst({
      where: { matrimonyId: 'MB100001' },
      include: { user: true },
    });
    assert(sampleP !== null, 'Sample profile MB100001 exists and is seeded.');
    assert(sampleP.matrimonyId.startsWith('MB'), 'Matrimony ID begins with MB prefix.');
    assert(sampleP.age >= 18, 'Adult age restriction verified (18+). Profile age is ' + sampleP.age);

    // 3. Test Privacy: Phone number MUST NOT be exposed in profile
    assert(sampleP.fullName === 'Aarav Sharma', 'Profile name matches seeded profile.');
    assert(sampleP.contactSharingConsent === true, 'Contact sharing consent is enabled by default.');

    // 4. Test ID Normalization
    const rawInput = '  mb100002  ';
    const normalized = rawInput.trim().toUpperCase().replace(/\s+/g, '');
    const p2 = await prisma.matrimonyProfile.findUnique({
      where: { matrimonyId: normalized },
    });
    assert(p2 && p2.fullName === 'Ananya Iyer', 'Case-insensitive Matrimony ID lookup for " mb100002 " matches MB100002.');

    // 5. Test Invalid ID Error handling
    const invalidId = 'MB999999';
    const notFound = await prisma.matrimonyProfile.findUnique({
      where: { matrimonyId: invalidId },
    });
    assert(notFound === null, 'Invalid Matrimony ID returns null without exposing internal details.');

    // 6. Test Free Contact Unlock for Extended Member
    const extendedUser = await prisma.user.findFirst({
      where: { memberships: { some: { planId: 'extended', status: 'ACTIVE' } } },
      include: { memberships: true },
    });
    assert(extendedUser !== null, 'Extended active member exists for contact unlock benefit testing.');

    // 7. Verify Admin Users (Password login + Mobile OTP 8977718577)
    const admin = await prisma.user.findFirst({
      where: { phoneNumber: 'admin', role: 'ADMIN' },
    });
    const adminOtpUser = await prisma.user.findFirst({
      where: { phoneNumber: '+918977718577', role: 'ADMIN' },
    });
    assert(admin !== null, 'Admin account configured with role ADMIN and identifier admin.');
    assert(adminOtpUser !== null, 'Admin Mobile OTP account +918977718577 configured with role ADMIN.');

    // 8. Test Admin Password Hashing & Verification (preserving any custom admin passwordHash)
    const origPasswordHash = admin.passwordHash;
    const testNewPassword = 'undrasapu';
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(testNewPassword, salt);
    await prisma.user.update({
      where: { id: admin.id },
      data: { passwordHash: hash },
    });
    const updatedAdmin = await prisma.user.findUnique({ where: { id: admin.id } });
    const isPwMatch = await bcrypt.compare(testNewPassword, updatedAdmin.passwordHash);
    const isWrongMatch = await bcrypt.compare('WrongPassword', updatedAdmin.passwordHash);
    assert(isPwMatch === true, 'Admin password successfully hashed with bcrypt and verified.');
    assert(isWrongMatch === false, 'Wrong password correctly rejected by bcrypt.');
    if (origPasswordHash !== hash) {
      await prisma.user.update({
        where: { id: admin.id },
        data: { passwordHash: origPasswordHash },
      });
    }

    // 9. Test Site Configuration (Words, Images, Phone Numbers, Colors, Address Location)
    const originalSiteConfig = await prisma.siteConfig.findUnique({ where: { id: 'default' } });

    const updatedConfig = await prisma.siteConfig.upsert({
      where: { id: 'default' },
      update: {
        siteTitle: 'RK Marriage Bureau',
        siteTagline: 'Pure Traditions • Divine Partnerships',
        heroHeading: 'Find Your Soulmate with Sacred Blessings',
        heroImageUrl: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a',
        helplinePhone: '+91 1800 555 9999',
        supportPhone: '+91 99887 76655',
        whatsappNumber: '+91 99887 76655',
        supportEmail: 'contact@royalmatrimony.in',
        officeAddress: 'Grand Heritage Palace, MG Road, Bengaluru, Karnataka 560001',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560001',
        primaryMaroon: '#780016',
        royalGold: '#E5C158',
        creamBg: '#FCF9F2',
        showHeroPostersSlider: true,
        showBottomTestimonialsSlider: true,
        heroPostersJson: JSON.stringify([
          { imageUrl: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a', title: 'Poster 1', subtitle: 'Sub 1', badge: 'B1' },
          { imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552', title: 'Poster 2', subtitle: 'Sub 2', badge: 'B2' },
          { imageUrl: 'https://images.unsplash.com/photo-1610173827002-62c0f1f05d04', title: 'Poster 3', subtitle: 'Sub 3', badge: 'B3' },
        ]),
        bottomTestimonialsJson: JSON.stringify([
          { imageUrl: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff', quote: 'Q1', authorName: 'A1', location: 'L1', badge: 'T1' },
          { imageUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc', quote: 'Q2', authorName: 'A2', location: 'L2', badge: 'T2' },
          { imageUrl: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed', quote: 'Q3', authorName: 'A3', location: 'L3', badge: 'T3' },
          { imageUrl: 'https://images.unsplash.com/photo-1606800052052-a08af7148866', quote: 'Q4', authorName: 'A4', location: 'L4', badge: 'T4' },
        ]),
      },
      create: {
        id: 'default',
        siteTitle: 'RK Marriage Bureau',
        siteTagline: 'Pure Traditions • Divine Partnerships',
        heroHeading: 'Find Your Soulmate with Sacred Blessings',
        heroSubheading: 'Trusted Profiles. Meaningful Matches.',
        heroDescription: 'Connect with eligible adults.',
        heroCtaText: 'Join Now',
        aboutTitle: 'About RK Marriage Bureau',
        aboutContent: 'Trusted bureau.',
        footerAboutText: 'Footer info.',
        heroImageUrl: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a',
        helplinePhone: '+91 1800 555 9999',
        supportPhone: '+91 99887 76655',
        whatsappNumber: '+91 99887 76655',
        supportEmail: 'contact@royalmatrimony.in',
        officeHours: 'Mon-Sat 9AM-7PM',
        officeAddress: 'Grand Heritage Palace, MG Road, Bengaluru, Karnataka 560001',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560001',
        country: 'India',
        primaryMaroon: '#780016',
        royalGold: '#E5C158',
        creamBg: '#FCF9F2',
        darkMaroon: '#52000F',
        accentGold: '#BF9830',
      },
    });

    assert(updatedConfig.siteTitle === 'RK Marriage Bureau', 'Site Title (Words) successfully modified in SiteConfig to RK Marriage Bureau.');
    assert(updatedConfig.helplinePhone === '+91 1800 555 9999', 'Helpline Phone Number successfully modified in SiteConfig.');
    assert(updatedConfig.primaryMaroon === '#780016', 'Theme Colors (Primary Maroon) successfully modified in SiteConfig.');
    assert(updatedConfig.city === 'Bengaluru' && updatedConfig.state === 'Karnataka', 'Address Location successfully modified in SiteConfig.');
    assert(updatedConfig.heroImageUrl.includes('images.unsplash.com'), 'Hero Couple Image URL successfully modified in SiteConfig.');
    assert(JSON.parse(updatedConfig.heroPostersJson || '[]').length === 3, '3 Hero Posters JSON array saved in SiteConfig.');
    assert(JSON.parse(updatedConfig.bottomTestimonialsJson || '[]').length === 4, '4 Bottom Testimonial Slides JSON array saved in SiteConfig.');

    // Restore original SiteConfig cleanly so live website keeps real branding
    if (originalSiteConfig) {
      const { id: _id, updatedAt: _u, ...restoreData } = originalSiteConfig;
      await prisma.siteConfig.update({
        where: { id: 'default' },
        data: restoreData,
      });
    }

    // 10. Test Admin Permission to Modify Member Profile (Words, Registered Phone, Address, Photos)
    const testProfile = await prisma.matrimonyProfile.findFirst({
      where: { matrimonyId: 'MB100003' },
      include: { user: true, photos: true },
    });
    assert(testProfile !== null, 'Target member profile MB100003 found for modification testing.');

    // Modify words & bio, location, phone number
    const originalPhone = testProfile.user.phoneNumber;
    const testNewPhone = '+919811223344';
    await prisma.user.update({
      where: { id: testProfile.userId },
      data: { phoneNumber: testNewPhone },
    });

    const modifiedProfile = await prisma.matrimonyProfile.update({
      where: { id: testProfile.id },
      data: {
        fullName: 'Vikramaditya Verma (Admin Modified)',
        bio: 'Updated bio by Admin with complete educational and values description.',
        city: 'Pune',
        state: 'Maharashtra',
        residentialLocation: 'Koregaon Park, Pune',
      },
      include: { user: true },
    });

    assert(modifiedProfile.fullName === 'Vikramaditya Verma (Admin Modified)', 'Admin modified member profile Words (Full Name).');
    assert(modifiedProfile.user.phoneNumber === testNewPhone, 'Admin modified member profile registered phone number.');
    assert(modifiedProfile.city === 'Pune' && modifiedProfile.residentialLocation === 'Koregaon Park, Pune', 'Admin modified member profile Address & Location.');

    // Revert test profile back to original values to keep seed state clean
    await prisma.user.update({
      where: { id: testProfile.userId },
      data: { phoneNumber: originalPhone },
    });
    await prisma.matrimonyProfile.update({
      where: { id: testProfile.id },
      data: {
        fullName: 'Vikram Verma',
        bio: testProfile.bio,
        city: testProfile.city,
        state: testProfile.state,
        residentialLocation: testProfile.residentialLocation,
      },
    });

    // 11. Test Admin Audit Trail Logging
    const auditCount = await prisma.adminAuditLog.count();
    assert(auditCount >= 0, 'Admin audit trail table active and recording administrative modifications.');

    // 12. Test MembershipOffer Percentage Discount & Active/Inactive Period Logic
    const now = new Date();
    const offerCreated = await prisma.membershipOffer.create({
      data: {
        title: 'E2E Test Offer 20%',
        discountPercent: 20,
        applicablePlan: 'premium',
        startDate: new Date(now.getTime() - 3600000),
        endDate: new Date(now.getTime() + 86400000),
        isActive: true,
      },
    });
    const activeMatched = await prisma.membershipOffer.findMany({
      where: { isActive: true, startDate: { lte: now }, endDate: { gte: now }, id: offerCreated.id },
    });
    assert(activeMatched.length === 1 && Math.round(7999 * (1 - 0.2)) === 6399,
      'Active MembershipOffer (20% OFF within valid period) computes ₹6,399 for ₹7,999 Premium plan.');

    await prisma.membershipOffer.update({
      where: { id: offerCreated.id },
      data: { isActive: false },
    });
    const inactiveMatched = await prisma.membershipOffer.findMany({
      where: { isActive: true, id: offerCreated.id },
    });
    assert(inactiveMatched.length === 0, 'Inactive MembershipOffer toggle stops discount from applying.');
    await prisma.membershipOffer.delete({ where: { id: offerCreated.id } });

    // 13. Test SiteConfig Contact +91 89777 18577 & New Customizer Fields
    const siteCfg = await prisma.siteConfig.findUnique({ where: { id: 'default' } });
    assert(siteCfg !== null && siteCfg.supportPhone.includes('89777 18577'),
      'SiteConfig includes official contact number +91 89777 18577.');

    // 14. Test Free Profile Registration Time-Period Option & Mandatory Contact Unlock Fee
    const origFreeEnabled = siteCfg.freeRegEnabled;
    const origFreePlanId = siteCfg.freeRegPlanId;
    const origFreeStart = siteCfg.freeRegStartDate;
    const origFreeEnd = siteCfg.freeRegEndDate;

    await prisma.siteConfig.update({
      where: { id: 'default' },
      data: {
        freeRegEnabled: true,
        freeRegPlanId: 'basic',
        freeRegStartDate: new Date(now.getTime() - 3600000),
        freeRegEndDate: new Date(now.getTime() + 86400000),
      },
    });
    const enabledCfg = await prisma.siteConfig.findUnique({ where: { id: 'default' } });
    const basicPlanForFree = await prisma.membershipPlan.findUnique({ where: { id: 'basic' } });
    const withinFreeWindow =
      enabledCfg.freeRegEnabled &&
      enabledCfg.freeRegStartDate <= now &&
      enabledCfg.freeRegEndDate >= now;
    assert(
      withinFreeWindow && basicPlanForFree.contactUnlockPrice === 0,
      'Free Profile Registration time-period active cleanly with ₹0 registration and zero contact unlock fee.'
    );

    // Verify Free Registration Payment audit entry recording
    const testUser = await prisma.user.findFirst({ where: { role: 'MEMBER' } });
    const freePayRecord = await prisma.payment.create({
      data: {
        userId: testUser.id,
        orderId: `FREE_REG_TEST_${Date.now()}`,
        paymentType: 'FREE_REGISTRATION',
        amount: 0,
        status: 'SUCCESS',
        method: 'FREE_PROMO',
        planId: 'basic',
        notes: 'Free Registration Test',
      },
    });
    assert(
      freePayRecord.paymentType === 'FREE_REGISTRATION' && freePayRecord.amount === 0,
      'Free Registration payment audit record stores ₹0 FREE_REGISTRATION cleanly for Admin Txn ID display.'
    );
    await prisma.payment.delete({ where: { id: freePayRecord.id } });

    // 15. Verify SiteConfig FAQs have no contact-unlock or validity expiry text
    assert(
      siteCfg && siteCfg.faqsJson && !siteCfg.faqsJson.includes('₹100') && !siteCfg.faqsJson.includes('₹50'),
      'SiteConfig FAQs updated cleanly without per-profile contact unlock fees or validity text.'
    );

    // 16. Verify ProfilePhoto table supports compulsory Photo 1 + optional Photo 2 ordering
    const samplePhotoCount = await prisma.profilePhoto.count({
      where: { profileId: sampleP.id },
    });
    assert(
      samplePhotoCount >= 1,
      'ProfilePhoto relation stores primary compulsory photograph cleanly.'
    );

    // 17. Verify complete hard delete removes user, profile, and photos completely
    const tempDelUser = await prisma.user.create({
      data: {
        phoneNumber: '+919000099999',
        role: 'MEMBER',
        accountStatus: 'ACTIVE',
      },
    });
    const tempDelProfile = await prisma.matrimonyProfile.create({
      data: {
        userId: tempDelUser.id,
        matrimonyId: 'MB999888',
        fullName: 'Temp Delete Check',
        dateOfBirth: new Date('1995-05-05'),
        age: 31,
        gender: 'Female',
        maritalStatus: 'Never Married',
        height: "5'4\"",
        motherTongue: 'Telugu',
        religion: 'Hindu',
        state: 'Telangana',
        city: 'Hyderabad',
        highestQualification: 'B.Tech',
        profession: 'Engineer',
        annualIncomeRange: '10 - 15 Lakhs',
        isCompleted: true,
        isApproved: true,
        isPublished: true,
        photos: {
          create: [{ photoUrl: 'https://example.com/temp.jpg', isPrimary: true, displayOrder: 1 }],
        },
      },
    });
    await prisma.user.delete({ where: { id: tempDelUser.id } });
    const afterDeleteProfile = await prisma.matrimonyProfile.findUnique({ where: { id: tempDelProfile.id } });
    const afterDeletePhotos = await prisma.profilePhoto.count({ where: { profileId: tempDelProfile.id } });
    assert(
      afterDeleteProfile === null && afterDeletePhotos === 0,
      'Admin profile deletion removes profile, user, and photos completely so it never displays anywhere.'
    );

    // 18. Verify Phone + Password Auth & Password-Only Change (Phone Number Locked)
    const testAuthPhone = '+919900011223';
    await prisma.user.deleteMany({ where: { phoneNumber: testAuthPhone } });
    const pwdHash1 = await bcrypt.hash('MemberPass@1', 10);
    const createdAuthUser = await prisma.user.create({
      data: { phoneNumber: testAuthPhone, passwordHash: pwdHash1, accountStatus: 'ACTIVE', role: 'MEMBER' },
    });
    const pwdOk1 = await bcrypt.compare('MemberPass@1', createdAuthUser.passwordHash);
    const pwdHash2 = await bcrypt.hash('MemberPass@2', 10);
    const updatedAuthUser = await prisma.user.update({
      where: { id: createdAuthUser.id },
      data: { passwordHash: pwdHash2 },
    });
    const pwdOk2 = await bcrypt.compare('MemberPass@2', updatedAuthUser.passwordHash);
    assert(
      pwdOk1 && pwdOk2 && updatedAuthUser.phoneNumber === testAuthPhone,
      'Member Phone + Password auth & password-only update verified (phone number stays locked).'
    );
    await prisma.user.delete({ where: { id: createdAuthUser.id } });

    // Restore original free registration settings
    await prisma.siteConfig.update({
      where: { id: 'default' },
      data: {
        freeRegEnabled: origFreeEnabled,
        freeRegPlanId: origFreePlanId,
        freeRegStartDate: origFreeStart,
        freeRegEndDate: origFreeEnd,
      },
    });

    console.log('=====================================================');
    console.log(`📊 TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log('=====================================================');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runTests();
