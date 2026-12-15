import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { NextRequest } from 'next/server.js';

const require = createRequire(import.meta.url);

async function run() {
  // 1. Verify pre-rendered /instagram-automation page HTML
  const htmlPath = path.join(
    process.cwd(),
    '.next',
    'server',
    'app',
    'instagram-automation.html'
  );
  const html = await fs.readFile(htmlPath, 'utf8');
  assert.ok(
    html.includes('Neural Pulse AI'),
    'Pre-rendered /instagram-automation page must include Neural Pulse AI title'
  );

  // 2. Load compiled Next.js App Router API handlers
  const pipelineRoute = require(path.join(
    process.cwd(),
    '.next',
    'server',
    'app',
    'api',
    'instagram-automation',
    'pipeline',
    'route.js'
  ));
  const dashboardRoute = require(path.join(
    process.cwd(),
    '.next',
    'server',
    'app',
    'api',
    'instagram-automation',
    'dashboard',
    'route.js'
  ));
  const configRoute = require(path.join(
    process.cwd(),
    '.next',
    'server',
    'app',
    'api',
    'instagram-automation',
    'config',
    'route.js'
  ));

  const postHandler = pipelineRoute.routeModule.userland.POST;
  const dashGetHandler = dashboardRoute.routeModule.userland.GET;
  const configPatchHandler = configRoute.routeModule.userland.PATCH;

  // 3. Test Config PATCH
  const cfgReq = new NextRequest('http://localhost:3000/api/instagram-automation/config', {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      brandName: 'NEURAL PULSE AI',
      instagramHandle: '@neuralpulse.ai',
      publishMode: 'SIMULATION',
    }),
  });
  const cfgRes = await configPatchHandler(cfgReq);
  assert.equal(cfgRes.status, 200, 'Config PATCH should return 200');

  // 4. Test FULL_PIPELINE (8:00 Research -> 8:15 Generate -> 8:45 Prepare -> 9:00 Publish + Analytics)
  const pipeReq = new NextRequest('http://localhost:3000/api/instagram-automation/pipeline', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      phase: 'FULL_PIPELINE',
      publishMode: 'SIMULATION',
    }),
  });
  const pipeRes = await postHandler(pipeReq);
  assert.equal(pipeRes.status, 200, 'Pipeline POST should return 200');
  const pipeJson = await pipeRes.json();
  assert.equal(pipeJson.ok, true);
  assert.equal(pipeJson.result.selectedCount, 5, 'Should select Top 5 news items');
  assert.equal(pipeJson.result.generatedCount, 5, 'Should generate 5 carousel posts');
  assert.equal(pipeJson.result.preparedCount, 5, 'Should prepare 5 carousel slide sets');
  assert.equal(
    pipeJson.result.publishResults.filter((r) => r.success).length,
    5,
    'Should publish all 5 carousel posts'
  );

  // 5. Test Dashboard GET returns full state
  const dashReq = new NextRequest('http://localhost:3000/api/instagram-automation/dashboard');
  const dashRes = await dashGetHandler(dashReq);
  assert.equal(dashRes.status, 200);
  const dash = await dashRes.json();
  assert.ok(dash.newsItems.length >= 5, 'Should store researched AI news items');
  assert.equal(dash.top5Posts.length, 5, 'Should return 5 carousel posts');
  assert.equal(dash.top5Posts[0].slides.length, 5, 'Each carousel must have 5 slides');
  assert.equal(dash.top5Posts[0].imageUrls.length, 5, 'Each carousel must have 5 slide URLs');
  assert.ok(dash.top5Posts[0].caption.length > 50, 'Caption must be populated');
  assert.ok(dash.logs.length >= 5, 'Automation logs must be recorded');

  // 6. Verify all 25 rendered slide files exist on disk under public/
  let slideFilesVerified = 0;
  for (const post of dash.top5Posts) {
    for (const relUrl of post.imageUrls) {
      const diskPath = path.join(process.cwd(), 'public', relUrl.replace(/^\//, ''));
      const content = await fs.readFile(diskPath, 'utf8');
      assert.ok(content.includes('<svg') || content.length > 100, `Invalid slide file: ${diskPath}`);
      slideFilesVerified++;
    }
  }
  assert.equal(slideFilesVerified, 25, 'All 25 slides (5 posts x 5 slides) must exist on disk');

  console.log(
    JSON.stringify(
      {
        status: 'ALL_CHECKS_PASSED',
        batchDate: dash.batchDate,
        discovered: dash.summaryStats.discoveredToday,
        selected: dash.summaryStats.selectedToday,
        published: dash.summaryStats.publishedToday,
        slideFilesVerified,
        sampleSlideUrl: dash.top5Posts[0].imageUrls[0],
        avgEngagementRate: dash.summaryStats.avgEngagementRate,
      },
      null,
      2
    )
  );
  process.exit(0);
}

run().catch((err) => {
  console.error('E2E Verification Failed:', err);
  process.exit(1);
});
