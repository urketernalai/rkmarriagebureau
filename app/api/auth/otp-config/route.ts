import { NextResponse } from 'next/server';
import { getEffectiveOtpSettings } from '@/lib/otp';
import { getFirebaseConfig } from '@/lib/firebaseRest';

export const dynamic = 'force-dynamic';

/**
 * Returns ONLY public non-secret Phone OTP provider mode for the login UI.
 */
export async function GET() {
  try {
    const settings = await getEffectiveOtpSettings();
    const fb = getFirebaseConfig();

    const firebaseReady = Boolean(fb.apiKey && fb.projectId && fb.authDomain);
    const smsGatewayReady =
      (settings.provider === 'FAST2SMS' && Boolean(settings.fast2smsApiKey)) ||
      (settings.provider === 'MSG91' && Boolean(settings.msg91AuthKey && settings.msg91TemplateId)) ||
      (settings.provider === 'TWILIO' &&
        Boolean(settings.twilioAccountSid && settings.twilioAuthToken && settings.twilioPhoneNumber));

    return NextResponse.json({
      success: true,
      provider: settings.provider,
      firebaseReady,
      smsGatewayReady,
      firebaseProjectId: fb.projectId || null,
    });
  } catch (err) {
    return NextResponse.json({
      success: true,
      provider: 'MOCK',
      firebaseReady: false,
      smsGatewayReady: false,
    });
  }
}
