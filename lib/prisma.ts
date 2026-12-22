import { PrismaClient } from '@prisma/client';

/**
 * Resolves and normalizes DATABASE_URL for Hostinger MySQL (ensuring 127.0.0.1:3306
 * instead of localhost/Unix socket mismatches, and preventing build-time constructor crashes).
 */
export function resolveServerDatabaseUrl(): string | undefined {
  if (typeof window !== 'undefined') return undefined;

  let envUrl = (process.env.DATABASE_URL || '').trim();

  // Support optional Hostinger separate DB_* env vars if DATABASE_URL isn't explicitly set
  if ((!envUrl || envUrl.startsWith('file:')) && process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME) {
    const host = process.env.DB_HOST === 'localhost' ? '127.0.0.1' : process.env.DB_HOST;
    const port = process.env.DB_PORT || '3306';
    const user = encodeURIComponent(process.env.DB_USER);
    const pass = encodeURIComponent(process.env.DB_PASSWORD || '');
    envUrl = `mysql://${user}:${pass}@${host}:${port}/${process.env.DB_NAME}`;
  }

  if (envUrl && envUrl.startsWith('mysql://')) {
    try {
      const parsed = new URL(envUrl);
      if (parsed.hostname === 'localhost' || parsed.hostname === '::1') {
        parsed.hostname = '127.0.0.1';
      }
      if (!parsed.port) {
        parsed.port = '3306';
      }
      const normalized = parsed.toString();
      process.env.DATABASE_URL = normalized;
      return normalized;
    } catch {
      return envUrl;
    }
  }

  // Fallback URL so PrismaClient construction never crashes during Next.js static build
  const fallback = 'mysql://root:@127.0.0.1:3306/rkmarriagebureau';
  if (!envUrl || envUrl.startsWith('file:')) {
    process.env.DATABASE_URL = fallback;
    return fallback;
  }

  return envUrl;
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
