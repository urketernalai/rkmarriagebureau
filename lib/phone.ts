/**
 * Normalizes an Indian mobile number to standard +91XXXXXXXXXX format.
 */
export function normalizePhoneNumber(input: string): string {
  const digits = (input || '').replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+${digits}`;
  }
  if (digits.length > 10 && input.startsWith('+')) {
    return `+${digits}`;
  }
  return `+91${digits.slice(-10)}`;
}

/**
 * Validates Indian 10-digit mobile number starting with 6-9.
 */
export function isValidIndianMobile(phone: string): boolean {
  const normalized = normalizePhoneNumber(phone);
  return /^\+91[6-9]\d{9}$/.test(normalized);
}
