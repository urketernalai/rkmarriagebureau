import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { prisma } from './prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'matrimony-super-secret-jwt-key-2026-royal-gold';

export interface TokenPayload {
  userId: string;
  phoneNumber: string;
  role: string;
  matrimonyId?: string | null;
  profileId?: string | null;
}

export function shouldUseSecureCookie(request: Request): boolean {
  const origin = request.headers.get('origin') || '';
  const referer = request.headers.get('referer') || '';
  if (origin.startsWith('http://') || referer.startsWith('http://')) {
    return false;
  }

  const proto = request.headers.get('x-forwarded-proto');
  if (proto) {
    return proto.split(',')[0].trim().toLowerCase() === 'https';
  }
  try {
    return new URL(request.url).protocol === 'https:';
  } catch {
    return false;
  }
}

export function signAuthToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '30d' });
}

export function verifyAuthToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (err) {
    return null;
  }
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get('mb_auth_token')?.value;

  if (!token) return null;
  const decoded = verifyAuthToken(token);
  if (!decoded) return null;

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    include: {
      profile: {
        include: {
          photos: {
            orderBy: [{ isPrimary: 'desc' }, { displayOrder: 'asc' }],
          },
          partnerPreferences: true,
        },
      },
      memberships: {
        orderBy: { endDate: 'desc' },
        take: 5,
        include: { plan: true },
      },
    },
  });

  if (!user || user.accountStatus === 'DELETED' || user.accountStatus === 'SUSPENDED') {
    return null;
  }

  const now = new Date();
  const activeMembership =
    user.memberships.find((m) => m.status === 'ACTIVE' && new Date(m.endDate) >= now) || null;
  const latestMembership = user.memberships[0] || null;

  return {
    id: user.id,
    phoneNumber: user.phoneNumber,
    role: user.role,
    accountStatus: user.accountStatus,
    createdAt: user.createdAt,
    profile: user.profile,
    activeMembership,
    latestMembership,
  };
}

export async function requireAuth() {
  const session = await getSessionUser();
  if (!session) {
    throw new Error('UNAUTHORIZED');
  }
  return session;
}

export async function requireAdmin() {
  const session = await getSessionUser();
  if (!session || session.role !== 'ADMIN') {
    throw new Error('FORBIDDEN_ADMIN_ONLY');
  }
  return session;
}
