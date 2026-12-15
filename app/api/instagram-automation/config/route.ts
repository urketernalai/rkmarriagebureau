import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();

    const updated = await prisma.automationConfig.upsert({
      where: { id: 'default' },
      update: {
        ...(typeof body.brandName === 'string' && { brandName: body.brandName }),
        ...(typeof body.instagramHandle === 'string' && {
          instagramHandle: body.instagramHandle,
        }),
        ...(typeof body.timezone === 'string' && { timezone: body.timezone }),
        ...(typeof body.publishMode === 'string' && {
          publishMode: body.publishMode,
        }),
        ...(typeof body.zapierWebhookUrl === 'string' && {
          zapierWebhookUrl: body.zapierWebhookUrl || null,
        }),
        ...(typeof body.autoPublishEnabled === 'boolean' && {
          autoPublishEnabled: body.autoPublishEnabled,
        }),
      },
      create: {
        id: 'default',
        brandName: body.brandName || 'NEURAL PULSE AI',
        instagramHandle: body.instagramHandle || '@neuralpulse.ai',
        timezone: body.timezone || 'Asia/Kolkata',
        publishMode: body.publishMode || 'ZAPIER',
        zapierWebhookUrl: body.zapierWebhookUrl || null,
        autoPublishEnabled:
          typeof body.autoPublishEnabled === 'boolean'
            ? body.autoPublishEnabled
            : true,
      },
    });

    return NextResponse.json({
      ok: true,
      config: {
        ...updated,
        topicWeights: JSON.parse(updated.topicWeightsJson || '{}'),
        companyWeights: JSON.parse(updated.companyWeightsJson || '{}'),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save settings' },
      { status: 500 }
    );
  }
}
