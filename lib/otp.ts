import { prisma } from './prisma';
import { getFirebaseConfig } from './firebaseRest';

const OTP_EXPIRY_MINUTES = 5;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_VERIFICATION_ATTEMPTS = 5;

export type OtpProviderType = 'MOCK' | 'FIREBASE' | 'FAST2SMS' | 'MSG91' | 'TWILIO';

export interface EffectiveOtpSettings {
  provider: OtpProviderType;
  defaultTestCode: string;
  twilioAccountSid: string;
  twilioAuthToken: string;
  twilioPhoneNumber: string;
  fast2smsApiKey: string;
  msg91AuthKey: string;
  msg91TemplateId: string;
}

export interface SendOtpResult {
  success: boolean;
  message: string;
  cooldownSeconds?: number;
  devOtp?: string;
}

export interface VerifyOtpResult {
  success: boolean;
  message: string;
  isNewUser?: boolean;
  user?: any;
}

const VALID_PROVIDERS: OtpProviderType[] = ['MOCK', 'FIREBASE', 'FAST2SMS', 'MSG91', 'TWILIO'];

/**
 * Loads live OTP configuration from SiteConfig DB with .env fallbacks
 */
export async function getEffectiveOtpSettings(): Promise<EffectiveOtpSettings> {
  const cfg = await prisma.siteConfig.findUnique({ where: { id: 'default' } }).catch(() => null);
  const envProvider = (process.env.SMS_PROVIDER || 'MOCK').toUpperCase();
  const dbProvider = (cfg?.otpProvider || '').toUpperCase();

  let provider: OtpProviderType = 'MOCK';
  if (dbProvider && VALID_PROVIDERS.includes(dbProvider as OtpProviderType)) {
    if (dbProvider === 'MOCK' && VALID_PROVIDERS.includes(envProvider as OtpProviderType) && envProvider !== 'MOCK') {
      provider = envProvider as OtpProviderType;
    } else {
      provider = dbProvider as OtpProviderType;
    }
  } else if (VALID_PROVIDERS.includes(envProvider as OtpProviderType)) {
    provider = envProvider as OtpProviderType;
  }

  return {
    provider,
    defaultTestCode: (cfg?.otpDefaultTestCode || process.env.DEFAULT_DEV_OTP || '123456').trim(),
    twilioAccountSid: (cfg?.twilioAccountSid || process.env.TWILIO_ACCOUNT_SID || '').trim(),
    twilioAuthToken: (cfg?.twilioAuthToken || process.env.TWILIO_AUTH_TOKEN || '').trim(),
    twilioPhoneNumber: (cfg?.twilioPhoneNumber || process.env.TWILIO_PHONE_NUMBER || '').trim(),
    fast2smsApiKey: (cfg?.fast2smsApiKey || process.env.FAST2SMS_API_KEY || '').trim(),
    msg91AuthKey: (cfg?.msg91AuthKey || process.env.MSG91_AUTH_KEY || '').trim(),
    msg91TemplateId: (cfg?.msg91TemplateId || process.env.MSG91_TEMPLATE_ID || '').trim(),
  };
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
 * Finds or creates a User account after mobile OTP verification succeeds
 */
export async function findOrCreateVerifiedUser(normalizedPhone: string) {
  const now = new Date();
  const authorizedAdminPhone = normalizePhoneNumber(process.env.ADMIN_MOBILE || '+918977718577');
  const isAuthorizedAdminMobile = normalizedPhone === '+918977718577' || normalizedPhone === authorizedAdminPhone;

  let user = await prisma.user.findUnique({
    where: { phoneNumber: normalizedPhone },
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
        phoneNumber: normalizedPhone,
        accountStatus: 'ACTIVE',
        role: isAuthorizedAdminMobile ? 'ADMIN' : 'MEMBER',
      },
      include: {
        profile: true,
        memberships: true,
      },
    });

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

  return { user, isNewUser };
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

  const settings = await getEffectiveOtpSettings();
  const now = new Date();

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

  let otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  if (settings.provider === 'MOCK' && settings.defaultTestCode) {
    otpCode = settings.defaultTestCode;
  }

  const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await prisma.otpSession.deleteMany({
    where: {
      phoneNumber: phone,
      expiresAt: { lt: now },
    },
  });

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

  if (
    settings.provider === 'TWILIO' &&
    settings.twilioAccountSid &&
    settings.twilioAuthToken &&
    settings.twilioPhoneNumber
  ) {
    const auth = Buffer.from(`${settings.twilioAccountSid}:${settings.twilioAuthToken}`).toString('base64');
    const bodyParams = new URLSearchParams({
      To: phone,
      From: settings.twilioPhoneNumber,
      Body: `Your RK Marriage Bureau verification OTP is ${otpCode}. Valid for ${OTP_EXPIRY_MINUTES} minutes. Do not share this code.`,
    });

    const smsRes = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${settings.twilioAccountSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: bodyParams.toString(),
      }
    );

    if (!smsRes.ok) {
      const errText = await smsRes.text();
      console.error('Twilio SMS error:', errText);
      return {
        success: false,
        message: 'Failed to dispatch SMS via Twilio. Please verify Twilio credentials in Phone OTP Setup.',
      };
    }
  } else if (settings.provider === 'FAST2SMS' && settings.fast2smsApiKey) {
    const mobile10 = phone.replace(/^\+91/, '');
    const smsRes = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: {
        authorization: settings.fast2smsApiKey,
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
        message: 'Failed to dispatch SMS via Fast2SMS. Please verify your API key in Phone OTP Setup.',
      };
    }
  } else if (settings.provider === 'MSG91' && settings.msg91AuthKey && settings.msg91TemplateId) {
    const mobileDigits = phone.replace(/^\+/, '');
    const smsRes = await fetch('https://control.msg91.com/api/v5/otp', {
      method: 'POST',
      headers: {
        authkey: settings.msg91AuthKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        template_id: settings.msg91TemplateId,
        mobile: mobileDigits,
        otp: otpCode,
      }),
    });

    if (!smsRes.ok) {
      const errText = await smsRes.text();
      console.error('MSG91 error:', errText);
      return {
        success: false,
        message: 'Failed to dispatch SMS via MSG91. Please verify API key and Template ID in Phone OTP Setup.',
      };
    }
  } else if (settings.provider !== 'MOCK') {
    return {
      success: false,
      message: `${settings.provider} is selected, but required SMS API credentials are missing. Configure them in Admin Portal → Phone OTP Setup.`,
    };
  } else {
    console.log(`\n========================================`);
    console.log(`[RK MARRIAGE BUREAU OTP - TEST MODE]`);
    console.log(`Phone: ${phone} | OTP Code: ${otpCode}`);
    console.log(`========================================\n`);
  }

  return {
    success: true,
    message: `Verification code sent to ${phone.slice(0, 5)}XXXX${phone.slice(-3)}.`,
    cooldownSeconds: RESEND_COOLDOWN_SECONDS,
    ...(settings.provider === 'MOCK' ? { devOtp: otpCode } : {}),
  };
}

/**
 * Verifies a server-dispatched OTP code entered by the user
 */
export async function verifyOtp(rawPhone: string, inputOtp: string): Promise<VerifyOtpResult> {
  const phone = normalizePhoneNumber(rawPhone);
  const trimmedOtp = inputOtp.trim();
  const now = new Date();
  const settings = await getEffectiveOtpSettings();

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

  await prisma.otpSession.update({
    where: { id: session.id },
    data: { attempts: session.attempts + 1 },
  });

  const isMockMode = settings.provider === 'MOCK';
  const isMatch =
    session.otpCode === trimmedOtp ||
    (isMockMode && Boolean(settings.defaultTestCode) && trimmedOtp === settings.defaultTestCode);

  if (!isMatch) {
    const remaining = MAX_VERIFICATION_ATTEMPTS - (session.attempts + 1);
    return {
      success: false,
      message: `Invalid OTP code. ${remaining} attempts remaining.`,
    };
  }

  await prisma.otpSession.update({
    where: { id: session.id },
    data: { isVerified: true },
  });

  const { user, isNewUser } = await findOrCreateVerifiedUser(phone);

  return {
    success: true,
    message: 'Mobile number verified successfully!',
    isNewUser,
    user,
  };
}

/**
 * Verifies a Firebase Phone Authentication ID token server-side using Google Identity Toolkit
 */
export async function verifyFirebasePhoneOtp(idToken: string): Promise<VerifyOtpResult> {
  const { apiKey } = getFirebaseConfig();
  if (!apiKey) {
    return {
      success: false,
      message: 'Firebase API Key is not configured on the server.',
    };
  }

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );

    const data = await res.json();
    if (!res.ok || !Array.isArray(data?.users) || data.users.length === 0) {
      return {
        success: false,
        message: data?.error?.message || 'Invalid or expired Firebase Phone OTP verification token.',
      };
    }

    const rawPhone: string | undefined = data.users[0]?.phoneNumber;
    if (!rawPhone || !isValidIndianMobile(rawPhone)) {
      return {
        success: false,
        message: 'A valid +91 Indian mobile number is required from Firebase Phone Auth.',
      };
    }

    const normalizedPhone = normalizePhoneNumber(rawPhone);
    const { user, isNewUser } = await findOrCreateVerifiedUser(normalizedPhone);

    return {
      success: true,
      message: 'Mobile number verified via Firebase Phone Auth!',
      isNewUser,
      user,
    };
  } catch (err) {
    console.error('Firebase token verification error:', err);
    return {
      success: false,
      message: 'Unable to verify Firebase Phone Auth token with Google servers.',
    };
  }
}
