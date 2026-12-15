#!/usr/bin/env node
/**
 * Autonomous AI Instagram Media Pipeline Runner
 * Invoked by Antigravity 2.0 Scheduled Automations at:
 *   08:00 AM -> RESEARCH_800
 *   08:15 AM -> GENERATE_815
 *   08:45 AM -> PREPARE_845
 *   09:00 AM -> PUBLISH_900
 * Or manually with FULL_PIPELINE / ANALYTICS_SYNC.
 */

const phase = process.argv[2] || 'FULL_PIPELINE';
const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

async function main() {
  console.log(`[AI-IG-AUTOMATION] Triggering phase=${phase} at ${new Date().toISOString()}`);
  const res = await fetch(`${baseUrl}/api/instagram-automation/pipeline`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phase }),
  });

  const text = await res.text();
  if (!res.ok) {
    console.error(`[AI-IG-AUTOMATION] Failed HTTP ${res.status}: ${text}`);
    process.exit(1);
  }

  console.log(`[AI-IG-AUTOMATION] Success:`, text.slice(0, 600));
}

main().catch((err) => {
  console.error('[AI-IG-AUTOMATION] Error:', err);
  process.exit(1);
});
