import { prisma } from '@/lib/prisma';
import { runDailyNewsResearch } from './researchEngine';
import { generateCarouselContent } from './contentGenerator';
import { renderAndSaveCarouselSlides } from './carouselRenderer';
import { publishCarouselPost } from './publisher';
import { syncAnalyticsAndOptimizeWeights } from './analyticsEngine';
import { CarouselSlideData, ThemePresetKey } from './types';

export function getTodayBatchDate(timezone = 'Asia/Kolkata'): string {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(new Date()); // YYYY-MM-DD
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function getScheduled9AmDate(batchDate: string): Date {
  // 09:00 AM IST (+05:30) for the given YYYY-MM-DD batchDate
  return new Date(`${batchDate}T09:00:00+05:30`);
}

async function createLog(batchDate: string, phase: string, message: string) {
  return prisma.automationRunLog.create({
    data: {
      batchDate,
      phase,
      status: 'RUNNING',
      message,
    },
  });
}

async function finishLog(
  logId: string,
  status: 'SUCCESS' | 'PARTIAL' | 'FAILED',
  message: string,
  itemsProcessed: number,
  details?: unknown
) {
  return prisma.automationRunLog.update({
    where: { id: logId },
    data: {
      status,
      message,
      itemsProcessed,
      detailsJson: details ? JSON.stringify(details) : null,
      completedAt: new Date(),
    },
  });
}

/**
 * 08:00 AM Phase — Research latest AI news, score 8 dimensions, select Top 5.
 */
export async function runResearchPhase(batchDate = getTodayBatchDate()) {
  const log = await createLog(
    batchDate,
    'RESEARCH_800',
    'Starting 8:00 AM AI News Research & Viral Scoring across 13+ AI companies...'
  );
  try {
    const result = await runDailyNewsResearch(batchDate);
    await finishLog(
      log.id,
      'SUCCESS',
      `Discovered ${result.totalDiscovered} AI updates (${result.liveSignalsFetched} live web signals). Selected Top ${result.top5Selected.length}.`,
      result.top5Selected.length,
      {
        totalDiscovered: result.totalDiscovered,
        liveSignalsFetched: result.liveSignalsFetched,
        topTitles: result.top5Selected.map((n) => ({
          rank: n.rank,
          company: n.company,
          title: n.title,
          totalScore: n.totalScore,
        })),
      }
    );
    return result;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Research phase failed';
    await finishLog(log.id, 'FAILED', msg, 0);
    throw err;
  }
}

/**
 * 08:15 AM Phase — Generate 5-slide carousel copy, captions, and hashtags for Top 5.
 */
export async function runGeneratePhase(batchDate = getTodayBatchDate()) {
  const log = await createLog(
    batchDate,
    'GENERATE_815',
    'Starting 8:15 AM Carousel Content, Caption & Hashtag Generation...'
  );
  try {
    let selectedNews = await prisma.aiNewsItem.findMany({
      where: { batchDate, isSelected: true },
      orderBy: { rank: 'asc' },
      include: { carouselPost: true },
    });

    if (selectedNews.length === 0) {
      await runResearchPhase(batchDate);
      selectedNews = await prisma.aiNewsItem.findMany({
        where: { batchDate, isSelected: true },
        orderBy: { rank: 'asc' },
        include: { carouselPost: true },
      });
    }

    const config = await prisma.automationConfig.upsert({
      where: { id: 'default' },
      update: {},
      create: { id: 'default' },
    });

    const scheduledFor = getScheduled9AmDate(batchDate);
    const createdPosts = [];

    for (const item of selectedNews.slice(0, 5)) {
      const rank = item.rank || 1;
      const generated = await generateCarouselContent(item, rank);

      const post = await prisma.instagramCarouselPost.upsert({
        where: { newsItemId: item.id },
        update: {
          themePreset: generated.themePreset,
          slidesJson: JSON.stringify(generated.slides),
          caption: generated.caption,
          hashtags: generated.hashtags,
          scheduledFor,
        },
        create: {
          newsItemId: item.id,
          batchDate,
          rank,
          themePreset: generated.themePreset,
          slidesJson: JSON.stringify(generated.slides),
          imageUrlsJson: JSON.stringify([]),
          caption: generated.caption,
          hashtags: generated.hashtags,
          scheduledFor,
          publishStatus: 'DRAFT',
          publishChannel: config.publishMode,
        },
      });

      await prisma.aiNewsItem.update({
        where: { id: item.id },
        data: { status: item.status === 'PUBLISHED' ? 'PUBLISHED' : 'GENERATED' },
      });

      createdPosts.push(post);
    }

    await finishLog(
      log.id,
      'SUCCESS',
      `Generated 5-slide carousels, viral captions, and hashtags for ${createdPosts.length} top updates.`,
      createdPosts.length
    );

    return createdPosts;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Generation phase failed';
    await finishLog(log.id, 'FAILED', msg, 0);
    throw err;
  }
}

/**
 * 08:45 AM Phase — Render final 1080x1350 carousel graphics & prepare upload queue.
 */
export async function runPreparePhase(batchDate = getTodayBatchDate()) {
  const log = await createLog(
    batchDate,
    'PREPARE_845',
    'Starting 8:45 AM Carousel Graphics Finalization & Instagram Upload Prep...'
  );

  try {
    let posts = await prisma.instagramCarouselPost.findMany({
      where: { batchDate },
      include: { newsItem: true },
      orderBy: { rank: 'asc' },
    });

    if (posts.length === 0) {
      await runGeneratePhase(batchDate);
      posts = await prisma.instagramCarouselPost.findMany({
        where: { batchDate },
        include: { newsItem: true },
        orderBy: { rank: 'asc' },
      });
    }

    const config = await prisma.automationConfig.upsert({
      where: { id: 'default' },
      update: {},
      create: { id: 'default' },
    });

    const prepared = [];
    for (const post of posts) {
      const slides = JSON.parse(post.slidesJson || '[]') as CarouselSlideData[];
      const urls = await renderAndSaveCarouselSlides({
        postId: post.id,
        batchDate,
        slides,
        company: post.newsItem.company,
        topic: post.newsItem.topic,
        brandName: config.brandName,
        instagramHandle: config.instagramHandle,
        themePreset: post.themePreset as ThemePresetKey,
      });

      const updated = await prisma.instagramCarouselPost.update({
        where: { id: post.id },
        data: {
          imageUrlsJson: JSON.stringify(urls),
          publishStatus: post.publishStatus === 'PUBLISHED' ? 'PUBLISHED' : 'SCHEDULED',
        },
      });

      if (post.newsItem.status !== 'PUBLISHED') {
        await prisma.aiNewsItem.update({
          where: { id: post.newsItemId },
          data: { status: 'READY' },
        });
      }

      prepared.push(updated);
    }

    await finishLog(
      log.id,
      'SUCCESS',
      `Finalized ${prepared.length * 5} carousel slides (${prepared.length} posts) ready for 9:00 AM publishing.`,
      prepared.length
    );

    return prepared;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Prepare phase failed';
    await finishLog(log.id, 'FAILED', msg, 0);
    throw err;
  }
}

/**
 * 09:00 AM Phase — Auto-publish all 5 prepared carousel posts to Instagram.
 */
export async function runPublishPhase(
  batchDate = getTodayBatchDate(),
  overrideMode?: 'ZAPIER' | 'GRAPH_API' | 'SIMULATION'
) {
  const log = await createLog(
    batchDate,
    'PUBLISH_900',
    'Starting 9:00 AM Autonomous Instagram Carousel Publishing (5 posts)...'
  );

  try {
    let posts = await prisma.instagramCarouselPost.findMany({
      where: { batchDate, publishStatus: { not: 'PUBLISHED' } },
      orderBy: { rank: 'asc' },
    });

    if (posts.length === 0) {
      const alreadyPublished = await prisma.instagramCarouselPost.count({
        where: { batchDate, publishStatus: 'PUBLISHED' },
      });
      if (alreadyPublished === 0) {
        await runPreparePhase(batchDate);
        posts = await prisma.instagramCarouselPost.findMany({
          where: { batchDate, publishStatus: { not: 'PUBLISHED' } },
          orderBy: { rank: 'asc' },
        });
      }
    }

    const results = [];
    for (const post of posts) {
      const res = await publishCarouselPost(post.id, overrideMode);
      results.push(res);
    }

    const successCount = results.filter((r) => r.success).length;
    const status =
      results.length === 0 || successCount === results.length
        ? 'SUCCESS'
        : successCount > 0
        ? 'PARTIAL'
        : 'FAILED';

    await finishLog(
      log.id,
      status,
      results.length === 0
        ? `All ${batchDate} posts were already published.`
        : `Published ${successCount}/${results.length} Instagram carousel posts.`,
      successCount,
      results
    );

    return results;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Publish phase failed';
    await finishLog(log.id, 'FAILED', msg, 0);
    throw err;
  }
}

/**
 * Runs all 4 daily automation phases sequentially + syncs analytics feedback loop.
 */
export async function runFullDailyPipeline(
  batchDate = getTodayBatchDate(),
  overrideMode?: 'ZAPIER' | 'GRAPH_API' | 'SIMULATION'
) {
  const log = await createLog(
    batchDate,
    'FULL_PIPELINE',
    'Executing full autonomous 8:00 AM → 9:00 AM AI Instagram Media Pipeline...'
  );

  try {
    const research = await runResearchPhase(batchDate);
    const generated = await runGeneratePhase(batchDate);
    const prepared = await runPreparePhase(batchDate);
    const published = await runPublishPhase(batchDate, overrideMode);
    const analytics = await syncAnalyticsAndOptimizeWeights();

    await finishLog(
      log.id,
      'SUCCESS',
      `Full pipeline complete: ${research.top5Selected.length} selected, ${prepared.length} carousels rendered, ${published.filter((p) => p.success).length} published.`,
      published.filter((p) => p.success).length,
      { analytics }
    );

    return {
      batchDate,
      researchCount: research.totalDiscovered,
      selectedCount: research.top5Selected.length,
      generatedCount: generated.length,
      preparedCount: prepared.length,
      publishResults: published,
      analytics,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Full pipeline failed';
    await finishLog(log.id, 'FAILED', msg, 0);
    throw err;
  }
}
