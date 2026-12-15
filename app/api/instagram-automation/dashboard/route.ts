import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getTodayBatchDate } from '@/lib/instagram/pipeline';
import {
  MONITORED_COMPANIES,
  MONITORED_SOURCES,
  MONITORED_TOPICS,
} from '@/lib/instagram/types';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const config = await prisma.automationConfig.upsert({
      where: { id: 'default' },
      update: {},
      create: { id: 'default' },
    });

    const batchDate =
      req.nextUrl.searchParams.get('batchDate') ||
      getTodayBatchDate(config.timezone || 'Asia/Kolkata');

    const [newsItems, posts, allPublishedPosts, logs] = await Promise.all([
      prisma.aiNewsItem.findMany({
        where: { batchDate },
        orderBy: [{ isSelected: 'desc' }, { totalScore: 'desc' }],
      }),
      prisma.instagramCarouselPost.findMany({
        where: { batchDate },
        include: { newsItem: true, analytics: true },
        orderBy: { rank: 'asc' },
      }),
      prisma.instagramCarouselPost.findMany({
        where: { publishStatus: 'PUBLISHED' },
        include: { newsItem: true, analytics: true },
        orderBy: { publishedAt: 'desc' },
        take: 25,
      }),
      prisma.automationRunLog.findMany({
        orderBy: { startedAt: 'desc' },
        take: 40,
      }),
    ]);

    const totalReach = allPublishedPosts.reduce(
      (sum, p) => sum + (p.analytics?.reach || 0),
      0
    );
    const totalLikes = allPublishedPosts.reduce(
      (sum, p) => sum + (p.analytics?.likes || 0),
      0
    );
    const totalSaves = allPublishedPosts.reduce(
      (sum, p) => sum + (p.analytics?.saves || 0),
      0
    );
    const totalShares = allPublishedPosts.reduce(
      (sum, p) => sum + (p.analytics?.shares || 0),
      0
    );
    const avgEngagementRate =
      allPublishedPosts.length > 0
        ? Number(
            (
              allPublishedPosts.reduce(
                (sum, p) => sum + (p.analytics?.engagementRate || 0),
                0
              ) / allPublishedPosts.length
            ).toFixed(2)
          )
        : 0;

    return NextResponse.json({
      batchDate,
      config: {
        ...config,
        topicWeights: JSON.parse(config.topicWeightsJson || '{}'),
        companyWeights: JSON.parse(config.companyWeightsJson || '{}'),
      },
      monitored: {
        companies: MONITORED_COMPANIES,
        topics: MONITORED_TOPICS,
        sources: MONITORED_SOURCES,
      },
      newsItems,
      top5Posts: posts.map((p) => ({
        ...p,
        slides: JSON.parse(p.slidesJson || '[]'),
        imageUrls: JSON.parse(p.imageUrlsJson || '[]'),
      })),
      recentPublished: allPublishedPosts.map((p) => ({
        ...p,
        slides: JSON.parse(p.slidesJson || '[]'),
        imageUrls: JSON.parse(p.imageUrlsJson || '[]'),
      })),
      logs,
      summaryStats: {
        discoveredToday: newsItems.length,
        selectedToday: newsItems.filter((n) => n.isSelected).length,
        publishedToday: posts.filter((p) => p.publishStatus === 'PUBLISHED').length,
        totalPublishedAllTime: allPublishedPosts.length,
        totalReach,
        totalLikes,
        totalSaves,
        totalShares,
        avgEngagementRate,
      },
    });
  } catch (err) {
    console.error('Instagram dashboard GET error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load dashboard' },
      { status: 500 }
    );
  }
}
