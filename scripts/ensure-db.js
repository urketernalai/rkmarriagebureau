const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function resolveDbUrl() {
  const existing = (process.env.DATABASE_URL || '').trim();
  if (existing && !existing.startsWith('file:')) {
    return existing;
  }

  let targetPath;
  if (existing.startsWith('file:')) {
    const rawFile = existing.slice(5);
    targetPath = path.isAbsolute(rawFile)
      ? rawFile
      : path.resolve(process.cwd(), 'prisma', rawFile.replace(/^\.\//, ''));
  } else {
    targetPath = path.resolve(process.cwd(), 'prisma', 'dev.db');
  }

  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  return `file:${targetPath}`;
}

async function main() {
  const dbUrl = resolveDbUrl();
  process.env.DATABASE_URL = dbUrl;

  const prismaCli = require.resolve('prisma/build/index.js');

  console.log('[ensure-db] Syncing Prisma schema...');
  execFileSync(
    process.execPath,
    [prismaCli, 'db', 'push', '--skip-generate', '--accept-data-loss'],
    {
      cwd: process.cwd(),
      env: { ...process.env, DATABASE_URL: dbUrl },
      stdio: 'inherit',
    }
  );

  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient({ datasources: { db: { url: dbUrl } } });
  try {
    const [adminCount, planCount] = await Promise.all([
      prisma.user.count({ where: { role: 'ADMIN' } }),
      prisma.membershipPlan.count(),
    ]);

    if (adminCount === 0 || planCount === 0) {
      console.log('[ensure-db] Fresh database detected — seeding initial Admin, Plans & Profiles...');
      execFileSync(process.execPath, [path.resolve(process.cwd(), 'prisma', 'seed.js')], {
        cwd: process.cwd(),
        env: { ...process.env, DATABASE_URL: dbUrl },
        stdio: 'inherit',
      });
    } else {
      console.log('[ensure-db] Database already initialized.');
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('[ensure-db] Error:', err);
  process.exit(1);
});
