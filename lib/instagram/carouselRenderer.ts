import fs from 'fs/promises';
import path from 'path';
import {
  CarouselSlideData,
  THEME_PRESETS,
  ThemePreset,
  ThemePresetKey,
} from './types';

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = String(text || '').trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function renderSlideSvg(params: {
  slide: CarouselSlideData;
  company: string;
  topic: string;
  brandName: string;
  instagramHandle: string;
  themePreset: ThemePresetKey;
}): string {
  const { slide, company, topic, brandName, instagramHandle, themePreset } = params;
  const theme: ThemePreset = THEME_PRESETS[themePreset] || THEME_PRESETS.CYBER_OBSIDIAN;

  const width = 1080;
  const height = 1350;

  const headlineLines = wrapText(
    slide.headline,
    slide.slideNumber === 1 ? 18 : 22,
    slide.slideNumber === 1 ? 4 : 3
  );
  const subheadlineLines = wrapText(slide.subheadline, 44, 3);

  const headlineFontSize = slide.slideNumber === 1 ? 74 : 60;
  const headlineLineHeight = slide.slideNumber === 1 ? 86 : 72;
  const headlineStartY = slide.slideNumber === 1 ? 330 : 300;

  const subStartY = headlineStartY + headlineLines.length * headlineLineHeight + 28;
  const cardsStartY = subStartY + subheadlineLines.length * 42 + 44;

  const headlineSvg = headlineLines
    .map(
      (line, idx) =>
        `<text x="84" y="${headlineStartY + idx * headlineLineHeight}" fill="#FFFFFF" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="${headlineFontSize}" font-weight="800" letter-spacing="-1.5">${escapeXml(line)}</text>`
    )
    .join('\n');

  const subheadlineSvg = subheadlineLines
    .map(
      (line, idx) =>
        `<text x="84" y="${subStartY + idx * 42}" fill="#CBD5E1" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="30" font-weight="400">${escapeXml(line)}</text>`
    )
    .join('\n');

  // Render bullet cards
  const bullets = (slide.bullets || []).slice(0, 3);
  const cardHeight = slide.slideNumber === 1 ? 104 : 138;
  const cardGap = 20;

  const bulletsSvg = bullets
    .map((bullet, idx) => {
      const y = cardsStartY + idx * (cardHeight + cardGap);
      const bLines = wrapText(bullet, 46, 2);
      const line1 = bLines[0] || '';
      const line2 = bLines[1] || '';

      return `
      <g>
        <rect x="84" y="${y}" width="912" height="${cardHeight}" rx="22" fill="${theme.cardBg}" stroke="${theme.borderColor}" stroke-width="1.5" />
        <circle cx="130" cy="${y + cardHeight / 2}" r="18" fill="${theme.badgeBg}" stroke="${theme.accentPrimary}" stroke-width="1.5" />
        <text x="130" y="${y + cardHeight / 2 + 7}" text-anchor="middle" fill="${theme.accentPrimary}" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="20" font-weight="700">0${idx + 1}</text>
        <text x="172" y="${y + (line2 ? cardHeight / 2 - 8 : cardHeight / 2 + 10)}" fill="#F8FAFC" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="27" font-weight="600">${escapeXml(line1)}</text>
        ${
          line2
            ? `<text x="172" y="${y + cardHeight / 2 + 28}" fill="#94A3B8" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="25" font-weight="500">${escapeXml(line2)}</text>`
            : ''
        }
      </g>`;
    })
    .join('\n');

  // Optional highlight stat badge on right or bottom
  const statBlockSvg = slide.highlightStat
    ? `
    <g>
      <rect x="748" y="156" width="248" height="92" rx="20" fill="${theme.badgeBg}" stroke="${theme.accentPrimary}" stroke-width="1.5" />
      <text x="872" y="204" text-anchor="middle" fill="${theme.accentPrimary}" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="38" font-weight="800">${escapeXml(slide.highlightStat)}</text>
      <text x="872" y="232" text-anchor="middle" fill="#E2E8F0" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="15" font-weight="700" letter-spacing="1.8">${escapeXml(slide.highlightLabel || 'AI SIGNAL')}</text>
    </g>`
    : '';

  // Progress bar segments (5 slides)
  const progressSegments = [1, 2, 3, 4, 5]
    .map((n) => {
      const segW = 166;
      const segX = 84 + (n - 1) * (segW + 18);
      const active = n <= slide.slideNumber;
      return `<rect x="${segX}" y="1212" width="${segW}" height="6" rx="3" fill="${
        active ? theme.accentPrimary : 'rgba(255,255,255,0.14)'
      }" />`;
    })
    .join('\n');

  const bottomCta =
    slide.ctaText || (slide.slideNumber < 5 ? 'SWIPE FOR NEXT SLIDE →' : 'SAVE • SHARE • COMMENT 🚀');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1080" y2="1350" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${theme.bgStart}" />
      <stop offset="100%" stop-color="${theme.bgEnd}" />
    </linearGradient>
    <radialGradient id="orbTop" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(880 180) rotate(130) scale(560 560)">
      <stop offset="0%" stop-color="${theme.accentPrimary}" stop-opacity="0.34" />
      <stop offset="100%" stop-color="${theme.accentPrimary}" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="orbBottom" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(180 1160) rotate(45) scale(540 540)">
      <stop offset="0%" stop-color="${theme.accentSecondary}" stop-opacity="0.28" />
      <stop offset="100%" stop-color="${theme.accentSecondary}" stop-opacity="0" />
    </radialGradient>
    <pattern id="neuralGrid" width="54" height="54" patternUnits="userSpaceOnUse">
      <path d="M 54 0 L 0 0 0 54" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1" />
      <circle cx="0" cy="0" r="1.5" fill="rgba(255,255,255,0.09)" />
    </pattern>
    <linearGradient id="accentBar" x1="84" y1="0" x2="480" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${theme.accentPrimary}" />
      <stop offset="100%" stop-color="${theme.accentSecondary}" />
    </linearGradient>
  </defs>

  <!-- Background Canvas -->
  <rect width="${width}" height="${height}" fill="url(#bgGrad)" />
  <rect width="${width}" height="${height}" fill="url(#neuralGrid)" />
  <rect width="${width}" height="${height}" fill="url(#orbTop)" />
  <rect width="${width}" height="${height}" fill="url(#orbBottom)" />

  <!-- Outer Frame -->
  <rect x="28" y="28" width="1024" height="1294" rx="38" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="1.5" />

  <!-- Top Brand Header -->
  <g>
    <rect x="84" y="76" width="44" height="44" rx="12" fill="url(#accentBar)" />
    <text x="106" y="106" text-anchor="middle" fill="#040711" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="20" font-weight="900">AI</text>
    <text x="144" y="96" fill="#FFFFFF" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="20" font-weight="800" letter-spacing="2">${escapeXml(brandName.toUpperCase())}</text>
    <text x="144" y="119" fill="#94A3B8" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="16" font-weight="600">${escapeXml(instagramHandle)} • ${escapeXml(topic.toUpperCase())}</text>

    <!-- Slide Counter Pill -->
    <rect x="858" y="76" width="138" height="44" rx="22" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.18)" stroke-width="1.2" />
    <text x="927" y="105" text-anchor="middle" fill="#FFFFFF" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="1.5">0${slide.slideNumber} / 05</text>
  </g>

  <!-- Eyebrow Pill -->
  <g>
    <rect x="84" y="170" width="${Math.min(620, Math.max(300, slide.eyebrow.length * 13.5 + 48))}" height="46" rx="23" fill="${theme.badgeBg}" stroke="${theme.borderColor}" stroke-width="1.5" />
    <text x="108" y="200" fill="${theme.accentPrimary}" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="18" font-weight="800" letter-spacing="1.8">${escapeXml(slide.eyebrow)}</text>
  </g>

  ${statBlockSvg}

  <!-- Accent Divider -->
  <rect x="84" y="248" width="110" height="5" rx="2.5" fill="url(#accentBar)" />

  <!-- Main Headline & Subheadline -->
  ${headlineSvg}
  ${subheadlineSvg}

  <!-- Structured Content Cards -->
  ${bulletsSvg}

  <!-- Footer CTA Pill & Progress Bar -->
  <g>
    ${progressSegments}
    <text x="84" y="1266" fill="#94A3B8" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="18" font-weight="600">${escapeXml(company.toUpperCase())} BRIEFING</text>
    <rect x="646" y="1236" width="350" height="46" rx="23" fill="url(#accentBar)" />
    <text x="821" y="1266" text-anchor="middle" fill="#040711" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="18" font-weight="900" letter-spacing="1.2">${escapeXml(bottomCta)}</text>
  </g>
</svg>`;
}

/**
 * Persists all 5 slides for a carousel post to public/generated-carousels/...
 * Writes crisp 1080x1350 SVG files and, when @resvg/resvg-js is installed,
 * also renders 1080x1350 PNG files for Instagram Graph API / Zapier uploads.
 */
export async function renderAndSaveCarouselSlides(params: {
  postId: string;
  batchDate: string;
  slides: CarouselSlideData[];
  company: string;
  topic: string;
  brandName: string;
  instagramHandle: string;
  themePreset: ThemePresetKey;
}): Promise<string[]> {
  const { postId, batchDate, slides, company, topic, brandName, instagramHandle, themePreset } =
    params;

  const relDir = path.join('generated-carousels', batchDate, postId);
  const outDir = path.join(process.cwd(), 'public', relDir);
  await fs.mkdir(outDir, { recursive: true });

  // Optional Resvg PNG converter (loaded dynamically so builds succeed without native binary)
  type ResvgConstructor = new (
    svg: string,
    opts?: Record<string, unknown>
  ) => { render(): { asPng(): Uint8Array } };
  let ResvgCtor: ResvgConstructor | null = null;

  try {
    const req = eval('require') as (id: string) => { Resvg?: ResvgConstructor };
    const mod = req('@resvg/resvg-js');
    ResvgCtor = mod.Resvg || null;
  } catch {
    ResvgCtor = null;
  }

  const urls: string[] = [];

  for (const slide of slides) {
    const svg = renderSlideSvg({
      slide,
      company,
      topic,
      brandName,
      instagramHandle,
      themePreset,
    });

    const svgName = `slide-${slide.slideNumber}.svg`;
    await fs.writeFile(path.join(outDir, svgName), svg, 'utf8');

    if (ResvgCtor) {
      try {
        const resvg = new ResvgCtor(svg, {
          fitTo: { mode: 'width', value: 1080 },
          font: { loadSystemFonts: true },
        });
        const pngBuffer = resvg.render().asPng();
        const pngName = `slide-${slide.slideNumber}.png`;
        await fs.writeFile(path.join(outDir, pngName), pngBuffer);
        urls.push(`/${relDir.replace(/\\/g, '/')}/${pngName}`);
        continue;
      } catch {
        // Fallback to SVG URL if PNG rendering throws
      }
    }

    urls.push(`/${relDir.replace(/\\/g, '/')}/${svgName}`);
  }

  return urls;
}
