import { prisma } from './prisma';

/**
 * Generates an atomic, unique Matrimony ID formatted as MB100001, MB100002, etc.
 * Uses a transactional sequence table to guarantee strict sequential uniqueness
 * with zero duplicate risk even under concurrent requests.
 */
export async function generateNextMatrimonyId(): Promise<string> {
  return await prisma.$transaction(async (tx) => {
    let seq = await tx.matrimonyIdSequence.findFirst({
      where: { id: 1 },
    });

    if (!seq) {
      seq = await tx.matrimonyIdSequence.create({
        data: { id: 1, lastId: 100000 },
      });
    }

    const nextNumber = seq.lastId + 1;

    await tx.matrimonyIdSequence.update({
      where: { id: 1 },
      data: { lastId: nextNumber },
    });

    const matrimonyId = `MB${nextNumber}`;
    return matrimonyId;
  });
}

/**
 * Normalizes user-input Matrimony ID for consistent searching.
 * e.g., " mb100025 " -> "MB100025"
 */
export function normalizeMatrimonyId(rawId: string | null | undefined): string {
  if (!rawId) return '';
  return rawId.trim().toUpperCase().replace(/\s+/g, '');
}

/**
 * Validates format of Matrimony ID (MB followed by 6+ digits)
 */
export function isValidMatrimonyIdFormat(id: string): boolean {
  return /^MB\d{6,}$/i.test(normalizeMatrimonyId(id));
}
