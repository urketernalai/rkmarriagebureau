import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { renderAndSaveCarouselSlides } from '@/lib/instagram/carouselRenderer';
import { publishCarouselPost } from '@/lib/instagram/publisher';
import { CarouselSlideData, ThemePresetKey } from '@/lib/instagram/types';

export const dynamic = 'force-dynamic';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const existing = await prisma.instagramCarouselPost.findUnique({
      where: { id },
      include: { newsItem: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const config = await prisma.automationConfig.upsert({
      where: { id: 'default' },
      update: {},
      create: { id: 'default' },
    });

    const nextSlides = (body.slides ??
      JSON.parse(existing.slidesJson || '[]')) as CarouselSlideData[];
    const nextTheme = (body.themePreset ?? existing.themePreset) as ThemePresetKey;
    const nextCaption =
      typeof body.caption === 'string' ? body.caption : existing.caption;
    const nextHashtags =
      typeof body.hashtags === 'string' ? body.hashtags : existing.hashtags;

    const imageUrls = await renderAndSaveCarouselSlides({
      postId: existing.id,
      batchDate: existing.batchDate,
      slides: nextSlides,
      company: existing.newsItem.company,
      topic: existing.newsItem.topic,
      brandName: config.brandName,
      instagramHandle: config.instagramHandle,
      themePreset: nextTheme,
    });

    const updated = await prisma.instagramCarouselPost.update({
      where: { id: existing.id },
      data: {
        themePreset: nextTheme,
        slidesJson: JSON.stringify(nextSlides),
        imageUrlsJson: JSON.stringify(imageUrls),
        caption: nextCaption,
        hashtags: nextHashtags,
      },
      include: { newsItem: true, analytics: true },
    });

    return NextResponse.json({
      ok: true,
      post: {
        ...updated,
        slides: nextSlides,
        imageUrls,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Update failed' },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const publishMode = body.publishMode as
      | 'ZAPIER'
      | 'GRAPH_API'
      | 'SIMULATION'
      | undefined;

    const result = await publishCarouselPost(id, publishMode);
    return NextResponse.json(result, { status: result.success ? 200 : 500 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Publish failed' },
      { status: 500 }
    );
  }
}
