import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { prisma, resolveServerDatabaseUrl } from './prisma';

const globalForBootstrap = global as unknown as {
  dbReadyPromise?: Promise<void>;
};

/**
 * Ensures the MySQL schema and critical baseline records (Admin, Plans, Sequence, SiteConfig)
 * exist in production environments (such as Hostinger) even if build/seed steps were skipped.
 * Server-only: import only inside Route Handlers / Server Components.
 */
export async function ensureDatabaseReady(): Promise<void> {
  if (!globalForBootstrap.dbReadyPromise) {
    globalForBootstrap.dbReadyPromise = (async () => {
      const dbUrl = resolveServerDatabaseUrl();
      try {
        let tablesReady = false;
        try {
          await prisma.user.findFirst({ select: { id: true } });
          await prisma.membershipPlan.findFirst({ select: { id: true } });
          await prisma.siteConfig.findFirst({ select: { id: true } });
          tablesReady = true;
        } catch {
          tablesReady = false;
        }

        if (!tablesReady) {
          const prismaCliPath = path.join(
            process.cwd(),
            'node_modules',
            'prisma',
            'build',
            'index.js'
          );
          if (fs.existsSync(prismaCliPath)) {
            execFileSync(
              process.execPath,
              [prismaCliPath, 'db', 'push', '--skip-generate', '--accept-data-loss'],
              {
                cwd: process.cwd(),
                env: { ...process.env, ...(dbUrl ? { DATABASE_URL: dbUrl } : {}) },
                stdio: 'pipe',
              }
            );
          }
        }

        const [adminCount, planCount, siteCfg, seq] = await Promise.all([
          prisma.user.count({ where: { role: 'ADMIN' } }),
          prisma.membershipPlan.count(),
          prisma.siteConfig.findUnique({ where: { id: 'default' } }),
          prisma.matrimonyIdSequence.findUnique({ where: { id: 1 } }),
        ]);

        if (adminCount === 0) {
          await prisma.user.upsert({
            where: { phoneNumber: 'admin' },
            update: { role: 'ADMIN', accountStatus: 'ACTIVE' },
            create: { phoneNumber: 'admin', role: 'ADMIN', accountStatus: 'ACTIVE' },
          });
          await prisma.user.upsert({
            where: { phoneNumber: '+918977718577' },
            update: { role: 'ADMIN', accountStatus: 'ACTIVE' },
            create: { phoneNumber: '+918977718577', role: 'ADMIN', accountStatus: 'ACTIVE' },
          });
        }

        if (!seq) {
          await prisma.matrimonyIdSequence.upsert({
            where: { id: 1 },
            update: {},
            create: { id: 1, lastId: 100012 },
          });
        }

        if (!siteCfg) {
          await prisma.siteConfig.create({
            data: {
              id: 'default',
              siteTitle: 'RK Marriage Bureau',
              helplinePhone: '+91 89777 18577',
              supportPhone: '+91 89777 18577',
              whatsappNumber: '+91 89777 18577',
            },
          });
        }

        if (planCount === 0) {
          const defaultPlans = [
            {
              id: 'basic',
              name: 'Basic Registration',
              price: 4999,
              durationMonths: 3,
              contactUnlockPrice: 0,
              contactUnlockDays: 0,
              isFreeContactUnlock: true,
              description: 'Essential registration plan with 3 months validity from registration date.',
              features: JSON.stringify([
                'Registration Amount: ₹4,999 (3 Months Validity from Registration Date)',
                'Advanced Matrimonial Match Search',
                'Matrimony ID Search',
                'Unlimited profile browsing',
                'Shortlist suitable profiles',
                'Send & receive Expressions of Interest',
                'View verified contact details with member consent',
              ]),
              isActive: true,
            },
            {
              id: 'premium',
              name: 'Premium Registration',
              price: 7999,
              durationMonths: 6,
              contactUnlockPrice: 0,
              contactUnlockDays: 0,
              isFreeContactUnlock: true,
              description:
                'Our most popular registration plan with 6 months validity from registration date and priority support.',
              features: JSON.stringify([
                'Registration Amount: ₹7,999 (6 Months Validity from Registration Date)',
                'Advanced Matrimonial Match Search',
                'Matrimony ID Search',
                'Unlimited profile browsing',
                'Shortlist suitable profiles',
                'Send & receive Expressions of Interest',
                'View verified contact details with member consent',
                'Priority customer support & profile boosting',
              ]),
              isActive: true,
            },
            {
              id: 'extended',
              name: 'Extended Registration',
              price: 9999,
              durationMonths: 12,
              contactUnlockPrice: 0,
              contactUnlockDays: 0,
              isFreeContactUnlock: true,
              description:
                'Comprehensive registration package with 12 months validity from registration date and dedicated assistance.',
              features: JSON.stringify([
                'Registration Amount: ₹9,999 (12 Months Validity from Registration Date)',
                'Advanced Matrimonial Match Search',
                'Matrimony ID Search',
                'Unlimited profile browsing',
                'Shortlist suitable profiles',
                'Send & receive Expressions of Interest',
                'View verified contact details with member consent',
                'Dedicated relationship manager assistance',
              ]),
              isActive: true,
            },
          ];

          for (const plan of defaultPlans) {
            await prisma.membershipPlan.upsert({
              where: { id: plan.id },
              update: plan,
              create: plan,
            });
          }
        }
      } catch (err) {
        globalForBootstrap.dbReadyPromise = undefined;
        console.error('[dbBootstrap] MySQL initialization warning:', err);
        throw err;
      }
    })();
  }

  return globalForBootstrap.dbReadyPromise;
}
