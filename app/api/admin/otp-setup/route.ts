import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { getEffectiveOtpSettings, OtpProviderType } from '@/lib/otp';
import { getFirebaseConfig } from '@/lib/firebaseRest';

export const dynamic = 'force-dynamic';

function maskSecret(val: string | null | undefined): string {
  if (!val) return '';
  if (val.length <= 6) return '••••••';
  return `${val.slice(0, 3)}••••${val.slice(-4)}`;
}

export async function GET() {
  try {
    await requireAdmin();
    const settings = await getEffectiveOtpSettings();
    const fb = getFirebaseConfig();

    return NextResponse.json({
      success: true,
      provider: settings.provider,
      defaultTestCode: settings.defaultTestCode,
      firebase: {
        projectId: fb.projectId,
        authDomain: fb.authDomain,
        hasApiKey: Boolean(fb.apiKey),
      },
      credentialsStatus: {
        hasFast2smsKey: Boolean(settings.fast2smsApiKey),
        fast2smsMasked: maskSecret(settings.fast2smsApiKey),
        hasMsg91Key: Boolean(settings.msg91AuthKey),
        msg91KeyMasked: maskSecret(settings.msg91AuthKey),
        msg91TemplateId: settings.msg91TemplateId || '',
        hasTwilioCreds: Boolean(
          settings.twilioAccountSid && settings.twilioAuthToken && settings.twilioPhoneNumber
        ),
        twilioSidMasked: maskSecret(settings.twilioAccountSid),
        twilioPhoneNumber: settings.twilioPhoneNumber || '',
      },
    });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED' || err.message === 'FORBIDDEN_ADMIN_ONLY') {
      return NextResponse.json({ success: false, message: 'Admin access required.' }, { status: 403 });
    }
    return NextResponse.json({ success: false, message: 'Failed to load OTP setup.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();

    if (body.action === 'test-firebase') {
      const fb = getFirebaseConfig();
      if (!fb.apiKey) {
        return NextResponse.json({ success: false, message: 'Firebase API Key missing.' }, { status: 400 });
      }
      // Verify Google Identity Toolkit endpoint responds with our API key
      const checkRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(fb.projectId)}?key=${encodeURIComponent(fb.apiKey)}`
      ).catch(() => null);

      const authLookupRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(fb.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: 'connectivity_probe' }),
        }
      );
      const lookupData = await authLookupRes.json().catch(() => ({}));

      const apiKeyRejected =
        lookupData?.error?.message?.includes('API_KEY_INVALID') ||
        lookupData?.error?.message?.includes('API key not valid');

      if (apiKeyRejected) {
        return NextResponse.json(
          {
            success: false,
            message: 'Firebase API key was rejected by Google Identity Toolkit. Verify FIREBASE_API_KEY in .env.',
          },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        statusCode: checkRes?.status || authLookupRes.status,
        message: `Firebase Phone Auth API reachable for project "${fb.projectId}" (Auth Domain: ${fb.authDomain}). Ensure Phone sign-in is enabled in Firebase Console → Authentication → Sign-in method.`,
      });
    }

    const allowed: OtpProviderType[] = ['MOCK', 'FIREBASE', 'FAST2SMS', 'MSG91', 'TWILIO'];
    const otpProvider = allowed.includes(body.otpProvider) ? (body.otpProvider as OtpProviderType) : 'MOCK';

    const updateData: any = {
      otpProvider,
    };

    if (typeof body.otpDefaultTestCode === 'string' && /^\d{4,6}$/.test(body.otpDefaultTestCode.trim())) {
      updateData.otpDefaultTestCode = body.otpDefaultTestCode.trim();
    }
    if (typeof body.fast2smsApiKey === 'string' && body.fast2smsApiKey.trim()) {
      updateData.fast2smsApiKey = body.fast2smsApiKey.trim();
    }
    if (typeof body.msg91AuthKey === 'string' && body.msg91AuthKey.trim()) {
      updateData.msg91AuthKey = body.msg91AuthKey.trim();
    }
    if (typeof body.msg91TemplateId === 'string' && body.msg91TemplateId.trim()) {
      updateData.msg91TemplateId = body.msg91TemplateId.trim();
    }
    if (typeof body.twilioAccountSid === 'string' && body.twilioAccountSid.trim()) {
      updateData.twilioAccountSid = body.twilioAccountSid.trim();
    }
    if (typeof body.twilioAuthToken === 'string' && body.twilioAuthToken.trim()) {
      updateData.twilioAuthToken = body.twilioAuthToken.trim();
    }
    if (typeof body.twilioPhoneNumber === 'string' && body.twilioPhoneNumber.trim()) {
      updateData.twilioPhoneNumber = body.twilioPhoneNumber.trim();
    }

    await prisma.siteConfig.upsert({
      where: { id: 'default' },
      update: updateData,
      create: {
        id: 'default',
        ...updateData,
      },
    });

    await prisma.adminAuditLog.create({
      data: {
        adminUserId: admin.id,
        action: 'UPDATE_PHONE_OTP_SETUP',
        entityType: 'SiteConfig',
        entityId: 'default',
        details: `Updated Phone OTP Login provider to ${otpProvider}`,
      },
    });

    return NextResponse.json({
      success: true,
      provider: otpProvider,
      message: `Phone OTP Login provider saved and activated: ${otpProvider}`,
    });
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED' || err.message === 'FORBIDDEN_ADMIN_ONLY') {
      return NextResponse.json({ success: false, message: 'Admin access required.' }, { status: 403 });
    }
    console.error('Save OTP setup error:', err);
    return NextResponse.json({ success: false, message: 'Failed to save OTP setup.' }, { status: 500 });
  }
}
