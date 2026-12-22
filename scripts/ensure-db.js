const path = require('path');
const { execFileSync } = require('child_process');

function resolveMysqlUrl() {
  let raw = (process.env.DATABASE_URL || '').trim();

  if ((!raw || raw.startsWith('file:')) && process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME) {
    const host = process.env.DB_HOST === 'localhost' ? '127.0.0.1' : process.env.DB_HOST;
    const port = process.env.DB_PORT || '3306';
    const user = encodeURIComponent(process.env.DB_USER);
    const pass = encodeURIComponent(process.env.DB_PASSWORD || '');
    raw = `mysql://${user}:${pass}@${host}:${port}/${process.env.DB_NAME}`;
  }

  if (!raw || !raw.startsWith('mysql://')) {
    return null;
  }

  try {
    const u = new URL(raw);
    if (u.hostname === 'localhost' || u.hostname === '::1') {
      u.hostname = '127.0.0.1';
    }
    if (!u.port) {
      u.port = '3306';
    }
    return u.toString();
  } catch {
    return raw;
  }
}

async function main() {
  const isBuildPhase = process.argv.includes('--build');
  const dbUrl = resolveMysqlUrl();

  if (!dbUrl || dbUrl.includes('REPLACE_WITH_HOSTINGER_MYSQL_PASSWORD') || dbUrl.includes('replace-with-')) {
    console.log('[ensure-db] Hostinger MySQL DATABASE_URL not configured yet; skipping schema push.');
    return;
  }

  process.env.DATABASE_URL = dbUrl;
  const prismaCli = require.resolve('prisma/build/index.js');

  try {
    console.log('[ensure-db] Syncing Prisma schema to MySQL (127.0.0.1:3306)...');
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
        console.log('[ensure-db] Fresh MySQL database detected — seeding initial Admin, Plans & Profiles...');
        execFileSync(process.execPath, [path.resolve(process.cwd(), 'prisma', 'seed.js')], {
          cwd: process.cwd(),
          env: { ...process.env, DATABASE_URL: dbUrl },
          stdio: 'inherit',
        });
      } else {
        console.log('[ensure-db] MySQL database already initialized.');
      }
    } finally {
      await prisma.$disconnect();
    }
  } catch (err) {
    if (isBuildPhase) {
      console.warn('[ensure-db] MySQL not reachable during build step (will auto-initialize at runtime/start):', err.message);
      return;
    }
    console.warn('[ensure-db] Startup DB sync warning:', err.message);
  }
}

main().catch((err) => {
  console.error('[ensure-db] Error:', err);
  process.exit(1);
});
