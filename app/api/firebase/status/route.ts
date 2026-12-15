import { NextResponse } from 'next/server';
import { getFirebaseConfig, isFirebaseConfigured, testFirebaseConnection } from '@/lib/firebaseRest';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const config = getFirebaseConfig();
    const isConfigured = isFirebaseConfigured();

    if (!isConfigured) {
      return NextResponse.json({
        success: false,
        isConfigured: false,
        message: 'Firebase is not yet configured. Add FIREBASE_PROJECT_ID in your .env file.',
        config: {
          projectId: '',
          hasApiKey: Boolean(config.apiKey),
          databaseUrl: config.databaseUrl || null,
        },
      });
    }

    const testResult = await testFirebaseConnection();

    return NextResponse.json({
      success: testResult.success,
      isConfigured: true,
      message: testResult.message,
      statusCode: testResult.statusCode,
      config: {
        projectId: config.projectId,
        hasApiKey: Boolean(config.apiKey),
        databaseUrl: config.databaseUrl || null,
      },
    });
  } catch (err: any) {
    return NextResponse.json({
      success: false,
      isConfigured: false,
      message: err.message,
    }, { status: 500 });
  }
}
