import { PrismaClient } from '@prisma/client';

function resolveServerDatabaseUrl(): string | undefined {
  if (typeof window !== 'undefined') return undefined;

  const envUrl = (process.env.DATABASE_URL || '').trim();
  if (envUrl && !envUrl.startsWith('file:')) {
    return envUrl;
  }

  try {
    const req = eval('require') as NodeRequire;
    const pathMod = req('path') as typeof import('path');
    const fsMod = req('fs') as typeof import('fs');
    const osMod = req('os') as typeof import('os');

    let targetPath: string;
    if (envUrl.startsWith('file:')) {
      const rawFile = envUrl.slice(5);
      if (pathMod.isAbsolute(rawFile)) {
        targetPath = rawFile;
      } else {
        const cleaned = rawFile.replace(/^\.\//, '');
        const prismaCandidate = pathMod.resolve(process.cwd(), 'prisma', cleaned);
        const rootCandidate = pathMod.resolve(process.cwd(), cleaned);
        targetPath =
          fsMod.existsSync(prismaCandidate) || !fsMod.existsSync(rootCandidate)
            ? prismaCandidate
            : rootCandidate;
      }
    } else {
      targetPath = pathMod.resolve(process.cwd(), 'prisma', 'dev.db');
    }

    const parentDir = pathMod.dirname(targetPath);
    try {
      fsMod.mkdirSync(parentDir, { recursive: true });
      fsMod.accessSync(parentDir, fsMod.constants.W_OK);
      if (fsMod.existsSync(targetPath)) {
        fsMod.accessSync(targetPath, fsMod.constants.W_OK);
      }
    } catch {
      const tmpTarget = pathMod.join(osMod.tmpdir(), 'rkmarriagebureau.db');
      if (fsMod.existsSync(targetPath) && !fsMod.existsSync(tmpTarget)) {
        try {
          fsMod.copyFileSync(targetPath, tmpTarget);
        } catch {
          // Allow fresh SQLite file in tmpdir
        }
      }
      targetPath = tmpTarget;
    }

    const resolvedUrl = `file:${targetPath}`;
    if (!process.env.DATABASE_URL) {
      process.env.DATABASE_URL = resolvedUrl;
    }
    return resolvedUrl;
  } catch {
    return envUrl || undefined;
  }
}

const resolvedDbUrl = resolveServerDatabaseUrl();

const globalForPrisma = global as unknown as {
  prisma: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    ...(resolvedDbUrl ? { datasources: { db: { url: resolvedDbUrl } } } : {}),
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
