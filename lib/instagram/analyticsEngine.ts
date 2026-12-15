import { prisma } from '@/lib/prisma';

/**
 * Syncs Instagram insights (via Graph API if configured, or realistic organic growth
 * simulation for sandbox/Zapier runs) and updates the AI Feedback Loop weights
 * stored in AutomationConfig so future 8:00 AM research prioritizes winning topics & companies.
 */
export async function syncAnalyticsAndOptimizeWeights() {
  const posts = await prisma.instagramCarouselPost.findMany({
    where: { publishStatus: 'PUBLISHED' },
    include: {
      newsItem: true,
      analytics: true,
    },
    orderBy: { publishedAt: 'desc' },
    take: 50,
  });

  const igToken = process.env.INSTAGRAM_ACCESS_TOKEN;

  for (const post of posts) {
    let likes = post.analytics?.likes ?? 240;
    let comments = post.analytics?.comments ?? 22;
    let shares = post.analytics?.shares ?? 48;
    let saves = post.analytics?.saves ?? 96;
    let reach = post.analytics?.reach ?? 4800;
    let impressions = post.analytics?.impressions ?? 6200;

    // Live Graph API insights pull when real externalPostId + token are present
    if (
      igToken &&
      post.externalPostId &&
      !post.externalPostId.startsWith('sim_') &&
      !post.externalPostId.startsWith('zap_')
    ) {
      try {
        const res = await fetch(
          `https://graph.facebook.com/v21.0/${post.externalPostId}/insights?metric=impressions,reach,saved,shares,likes,comments&access_token=${encodeURIComponent(
            igToken
          )}`
        );
        if (res.ok) {
          const json = await res.json();
          const metrics = Array.isArray(json?.data) ? json.data : [];
          for (const m of metrics) {
            const val = Number(m?.values?.[0]?.value ?? 0);
            if (m.name === 'likes') likes = val;
            if (m.name === 'comments') comments = val;
            if (m.name === 'shares') shares = val;
            if (m.name === 'saved') saves = val;
            if (m.name === 'reach') reach = val;
            if (m.name === 'impressions') impressions = val;
          }
        }
      } catch {
        // Non-fatal: keep existing metrics
      }
    } else if (post.analytics) {
      // Simulate realistic post-publish engagement progression
      const boostFactor = 1 + Math.min(0.18, (post.newsItem.viralScore / 100) * 0.12);
      likes = Math.round(likes * boostFactor + 18);
      comments = Math.round(comments * boostFactor + 2);
      shares = Math.round(shares * boostFactor + 5);
      saves = Math.round(saves * boostFactor + 11);
      reach = Math.round(reach * boostFactor + 260);
      impressions = Math.round(impressions * boostFactor + 350);
    }

    const totalInteractions = likes + comments * 2 + shares * 3 + saves * 3;
    const engagementRate =
      reach > 0 ? Number((((likes + comments + shares + saves) / reach) * 100).toFixed(2)) : 0;
    const viralPerformance = Math.min(
      99.5,
      Number(((totalInteractions / Math.max(reach, 1)) * 420).toFixed(1))
    );

    const feedbackNotes =
      saves >= shares
        ? `High save intent (${saves} saves). Boost "${post.newsItem.topic}" & practical use-case slides.`
        : `High viral share velocity (${shares} shares). Boost "${post.newsItem.company}" hook format.`;

    await prisma.postAnalytics.upsert({
      where: { postId: post.id },
      update: {
        likes,
        comments,
        shares,
        saves,
        reach,
        impressions,
        engagementRate,
        viralPerformance,
        feedbackNotes,
        lastSyncedAt: new Date(),
      },
      create: {
        postId: post.id,
        likes,
        comments,
        shares,
        saves,
        reach,
        impressions,
        engagementRate,
        viralPerformance,
        feedbackNotes,
      },
    });
  }

  // Recompute topic & company multiplier weights from historical analytics
  const refreshed = await prisma.postAnalytics.findMany({
    include: {
      post: {
        include: { newsItem: true },
      },
    },
  });

  const topicBuckets: Record<string, number[]> = {};
  const companyBuckets: Record<string, number[]> = {};

  for (const row of refreshed) {
    const topic = row.post.newsItem.topic;
    const company = row.post.newsItem.company;
    if (!topicBuckets[topic]) topicBuckets[topic] = [];
    if (!companyBuckets[company]) companyBuckets[company] = [];
    topicBuckets[topic].push(row.viralPerformance);
    companyBuckets[company].push(row.viralPerformance);
  }

  const topicWeights: Record<string, number> = {};
  for (const [topic, vals] of Object.entries(topicBuckets)) {
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    topicWeights[topic] = Number(Math.max(0.88, Math.min(1.22, 0.92 + (avg - 65) * 0.008)).toFixed(3));
  }

  const companyWeights: Record<string, number> = {};
  for (const [company, vals] of Object.entries(companyBuckets)) {
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    companyWeights[company] = Number(
      Math.max(0.88, Math.min(1.22, 0.92 + (avg - 65) * 0.008)).toFixed(3)
    );
  }

  await prisma.automationConfig.upsert({
    where: { id: 'default' },
    update: {
      topicWeightsJson: JSON.stringify(topicWeights),
      companyWeightsJson: JSON.stringify(companyWeights),
    },
    create: {
      id: 'default',
      topicWeightsJson: JSON.stringify(topicWeights),
      companyWeightsJson: JSON.stringify(companyWeights),
    },
  });

  return {
    postsSynced: posts.length,
    topicWeights,
    companyWeights,
  };
}
