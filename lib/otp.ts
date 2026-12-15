import { prisma } from './prisma';

const OTP_EXPIRY_MINUTES = 5;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_VERIFICATION_ATTEMPTS = 5;

export interface SendOtpResult {
  success: boolean;
  message: string;
  cooldownSeconds?: number;
  devOtp?: string; // provided in dev/testing mode for instant testing
}

export interface VerifyOtpResult {
  success: boolean;
  message: string;
  isNewUser?: boolean;
  user?: any;
}

/**
 * Normalizes Indian phone number to standard +91XXXXXXXXXX format
 */
export function normalizePhoneNumber(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+${digits}`;
  }
  if (digits.length > 10 && input.startsWith('+')) {
    return `+${digits}`;
  }
  return `+91${digits.slice(-10)}`;
}

/**
 * Validates Indian 10-digit mobile number
 */
export function isValidIndianMobile(phone: string): boolean {
  const normalized = normalizePhoneNumber(phone);
  return /^\+91[6-9]\d{9}$/.test(normalized);
}

/**
 * Sends or generates an OTP for a given mobile number
 */
export async function sendOtp(rawPhone: string): Promise<SendOtpResult> {
  const phone = normalizePhoneNumber(rawPhone);

  if (!isValidIndianMobile(phone)) {
    return {
      success: false,
      message: 'Please enter a valid 10-digit Indian mobile number starting with 6-9.',
    };
  }

  const now = new Date();

  // Check recent OTP session for resend cooldown
  const latestSession = await prisma.otpSession.findFirst({
    where: { phoneNumber: phone },
    orderBy: { createdAt: 'desc' },
  });

  if (latestSession) {
    const elapsedSeconds = Math.floor((now.getTime() - latestSession.lastSentAt.getTime()) / 1000);
    if (elapsedSeconds < RESEND_COOLDOWN_SECONDS) {
      const waitTime = RESEND_COOLDOWN_SECONDS - elapsedSeconds;
      return {
        success: false,
        message: `Please wait ${waitTime} seconds before requesting a new OTP.`,
        cooldownSeconds: waitTime,
      };
    }
  }

  // Generate 6-digit random cryptographic OTP
  // In dev mode, if DEFAULT_DEV_OTP is specified or default test number, can use predictable OTP or random
  let otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  if (process.env.DEFAULT_DEV_OTP && process.env.SMS_PROVIDER === 'MOCK') {
    otpCode = process.env.DEFAULT_DEV_OTP;
  }

  const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000);

  // Clean old expired sessions
  await prisma.otpSession.deleteMany({
    where: {
      phoneNumber: phone,
      expiresAt: { lt: now },
    },
  });

  // Create new OTP session
  await prisma.otpSession.create({
    data: {
      phoneNumber: phone,
      otpCode,
      expiresAt,
      attempts: 0,
      isVerified: false,
      lastSentAt: now,
    },
  });

  // Dispatch via SMS provider
  const smsProvider = (process.env.SMS_PROVIDER || 'MOCK').toUpperCase();
  if (
    smsProvider === 'TWILIO' &&
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_PHONE_NUMBER
  ) {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_PHONE_NUMBER;
    const auth = Buffer.from(`${sid}:${token}`).toString('base64');

    const bodyParams = new URLSearchParams({
      To: phone,
      From: from,
      Body: `Your RK Marriage Bureau verification OTP is ${otpCode}. Valid for ${OTP_EXPIRY_MINUTES} minutes. Do not share this code.`,
    });

    const smsRes = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: bodyParams.toString(),
    });

    if (!smsRes.ok) {
      const errText = await smsRes.text();
      console.error('Twilio SMS error:', errText);
      return {
        success: false,
        message: 'Failed to dispatch SMS via Twilio. Please verify Twilio configuration.',
      };
    }
  } else if (smsProvider === 'FAST2SMS' && process.env.FAST2SMS_API_KEY) {
    const mobile10 = phone.replace(/^\+91/, '');
    const smsRes = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: {
        authorization: process.env.FAST2SMS_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        route: 'otp',
        variables_values: otpCode,
        numbers: mobile10,
      }),
    });

    if (!smsRes.ok) {
      const errText = await smsRes.text();
      console.error('Fast2SMS error:', errText);
      return {
        success: false,
        message: 'Failed to dispatch SMS via Fast2SMS. Please verify API key.',
      };
    }
  } else if (smsProvider === 'MSG91' && process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID) {
    const mobileDigits = phone.replace(/^\+/, '');
    const smsRes = await fetch('https://control.msg91.com/api/v5/otp', {
      method: 'POST',
      headers: {
        authkey: process.env.MSG91_AUTH_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        template_id: process.env.MSG91_TEMPLATE_ID,
        mobile: mobileDigits,
        otp: otpCode,
      }),
    });

    if (!smsRes.ok) {
      const errText = await smsRes.text();
      console.error('MSG91 error:', errText);
      return {
        success: false,
        message: 'Failed to dispatch SMS via MSG91. Please verify API key and template.',
      };
    }
  } else {
    // Mock / Local Dev mode
    console.log(`\n========================================`);
    console.log(`[MATRIMONY OTP DISPATCH - MOCK MODE]`);
    console.log(`Phone: ${phone}`);
    console.log(`OTP Code: ${otpCode}`);
    console.log(`Valid for: ${OTP_EXPIRY_MINUTES} minutes`);
    console.log(`========================================\n`);
  }

  return {
    success: true,
    message: `Verification code sent to ${phone.slice(0, 5)}XXXX${phone.slice(-3)}.`,
    cooldownSeconds: RESEND_COOLDOWN_SECONDS,
    ...(smsProvider === 'MOCK' ? { devOtp: otpCode } : {}),
  };
}

/**
 * Verifies the OTP entered by the user
 */
export async function verifyOtp(rawPhone: string, inputOtp: string): Promise<VerifyOtpResult> {
  const phone = normalizePhoneNumber(rawPhone);
  const trimmedOtp = inputOtp.trim();
  const now = new Date();

  // Find active OTP session
  const session = await prisma.otpSession.findFirst({
    where: {
      phoneNumber: phone,
      isVerified: false,
      expiresAt: { gte: now },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!session) {
    return {
      success: false,
      message: 'OTP has expired or is invalid. Please request a new OTP.',
    };
  }

  if (session.attempts >= MAX_VERIFICATION_ATTEMPTS) {
    return {
      success: false,
      message: 'Maximum verification attempts exceeded. Please request a new OTP.',
    };
  }

  // Increment attempt count
  await prisma.otpSession.update({
    where: { id: session.id },
    data: { attempts: session.attempts + 1 },
  });

  // Verify match (allow DEFAULT_DEV_OTP only in MOCK mode)
  const isMockMode = (process.env.SMS_PROVIDER || 'MOCK').toUpperCase() === 'MOCK';
  const isMatch =
    session.otpCode === trimmedOtp ||
    (isMockMode && Boolean(process.env.DEFAULT_DEV_OTP) && trimmedOtp === process.env.DEFAULT_DEV_OTP);

  if (!isMatch) {
    const remaining = MAX_VERIFICATION_ATTEMPTS - (session.attempts + 1);
    return {
      success: false,
      message: `Invalid OTP code. ${remaining} attempts remaining.`,
    };
  }

  // Mark session verified
  await prisma.otpSession.update({
    where: { id: session.id },
    data: { isVerified: true },
  });

  // Check if phone belongs to authorized Admin mobile
  const authorizedAdminPhone = normalizePhoneNumber(process.env.ADMIN_MOBILE || '+918977718577');
  const isAuthorizedAdminMobile = phone === '+918977718577' || phone === authorizedAdminPhone;

  // Find or create User
  let user = await prisma.user.findUnique({
    where: { phoneNumber: phone },
    include: {
      profile: true,
      memberships: {
        where: { status: 'ACTIVE', endDate: { gte: now } },
        orderBy: { endDate: 'desc' },
      },
    },
  });

  let isNewUser = false;

  if (!user) {
    isNewUser = true;
    user = await prisma.user.create({
      data: {
        phoneNumber: phone,
        accountStatus: 'ACTIVE',
        role: isAuthorizedAdminMobile ? 'ADMIN' : 'MEMBER',
      },
      include: {
        profile: true,
        memberships: true,
      },
    });

    // Create a welcome notification
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: 'Welcome to RK Marriage Bureau',
        message: 'Your account has been verified. Please complete your registration form to get matched.',
        type: 'SYSTEM',
        link: '/register/profile',
      },
    });
  } else if (isAuthorizedAdminMobile && user.role !== 'ADMIN') {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { role: 'ADMIN' },
      include: {
        profile: true,
        memberships: {
          where: { status: 'ACTIVE', endDate: { gte: now } },
          orderBy: { endDate: 'desc' },
        },
      },
    });
  }

  return {
    success: true,
    message: 'Mobile number verified successfully!',
    isNewUser,
    user,
  };
}
