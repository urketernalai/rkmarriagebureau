import { NextRequest, NextResponse } from 'next/server';
import {
  getTodayBatchDate,
  runFullDailyPipeline,
  runGeneratePhase,
  runPreparePhase,
  runPublishPhase,
  runResearchPhase,
} from '@/lib/instagram/pipeline';
import { syncAnalyticsAndOptimizeWeights } from '@/lib/instagram/analyticsEngine';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const phase = String(body.phase || 'FULL_PIPELINE');
    const batchDate = String(body.batchDate || getTodayBatchDate());
    const publishMode = body.publishMode as
      | 'ZAPIER'
      | 'GRAPH_API'
      | 'SIMULATION'
      | undefined;

    let result: unknown;

    switch (phase) {
      case 'RESEARCH_800':
        result = await runResearchPhase(batchDate);
        break;
      case 'GENERATE_815':
        result = await runGeneratePhase(batchDate);
        break;
      case 'PREPARE_845':
        result = await runPreparePhase(batchDate);
        break;
      case 'PUBLISH_900':
        result = await runPublishPhase(batchDate, publishMode);
        break;
      case 'ANALYTICS_SYNC': {
        const log = await prisma.automationRunLog.create({
          data: {
            batchDate,
            phase: 'ANALYTICS_SYNC',
            status: 'RUNNING',
            message: 'Syncing post insights & updating AI scoring weights...',
          },
        });
        const syncRes = await syncAnalyticsAndOptimizeWeights();
        await prisma.automationRunLog.update({
          where: { id: log.id },
          data: {
            status: 'SUCCESS',
            message: `Synced analytics for ${syncRes.postsSynced} posts and tuned AI topic/company weights.`,
            itemsProcessed: syncRes.postsSynced,
            detailsJson: JSON.stringify(syncRes),
            completedAt: new Date(),
          },
        });
        result = syncRes;
        break;
      }
      case 'FULL_PIPELINE':
      default:
        result = await runFullDailyPipeline(batchDate, publishMode);
        break;
    }

    return NextResponse.json({ ok: true, phase, batchDate, result });
  } catch (err) {
    console.error('Pipeline POST error:', err);
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Pipeline error' },
      { status: 500 }
    );
  }
}
