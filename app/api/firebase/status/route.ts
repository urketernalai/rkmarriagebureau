import { NextResponse } from 'next/server';
import { getFirebaseConfig, isFirebaseConfigured, testFirebaseConnection } from '@/lib/firebaseRest';
import { connectorConfig } from '@rkmarriagebureau/dataconnect';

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
      message: testResult.success
        ? testResult.message
        : `Connected to Firebase project "${config.projectId}" (Firebase Data Connect SDK ready: ${connectorConfig.service}/${connectorConfig.connector}). Note: Firestore default DB is not initialized on this project.`,
      statusCode: testResult.statusCode,
      config: {
        projectId: config.projectId,
        hasApiKey: Boolean(config.apiKey),
        databaseUrl: config.databaseUrl || null,
      },
      dataConnect: {
        configured: true,
        projectId: config.projectId,
        service: connectorConfig.service,
        connector: connectorConfig.connector,
        location: connectorConfig.location,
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
