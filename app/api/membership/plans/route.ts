import { NextResponse } from 'next/server';
import { ensureDatabaseReady } from '@/lib/dbBootstrap';
import { getLivePlansWithOffers, getFreeRegistrationStatus } from '@/lib/membership';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureDatabaseReady();
    const [{ plans, activeOffers }, freeRegistration] = await Promise.all([
      getLivePlansWithOffers(),
      getFreeRegistrationStatus(),
    ]);
    return NextResponse.json({
      success: true,
      plans,
      activeOffers,
      freeRegistration,
    });
  } catch (error) {
    console.error('Error loading membership plans:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to load membership plans.' },
      { status: 500 }
    );
  }
}
