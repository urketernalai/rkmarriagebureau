import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { checkContactAccess } from '@/lib/contactUnlock';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const profileId = searchParams.get('profileId');

    if (!profileId) {
      return NextResponse.json({ success: false, message: 'profileId is required' }, { status: 400 });
    }

    const session = await getSessionUser();
    const result = await checkContactAccess(session?.id, profileId);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error: any) {
    console.error('Error checking contact access:', error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
