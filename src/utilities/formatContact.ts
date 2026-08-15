/**
 * Shared formatting helpers for contact and display strings.
 */

export function formatPhoneDisplay(digits: string): string {
  const cleaned = digits.replace(/\D/g, '');
  if (cleaned.length === 11 && cleaned.startsWith('1')) {
    const area = cleaned.slice(1, 4);
    const exchange = cleaned.slice(4, 7);
    const line = cleaned.slice(7);
    return `+1 (${area}) ${exchange}-${line}`;
  }
  if (cleaned.length === 10) {
    const area = cleaned.slice(0, 3);
    const exchange = cleaned.slice(3, 6);
    const line = cleaned.slice(6);
    return `(${area}) ${exchange}-${line}`;
  }
  return digits;
}

export function supportMailto(email: string, subject?: string): string {
  const base = `mailto:${email}`;
  if (!subject) {
    return base;
  }
  return `${base}?subject=${encodeURIComponent(subject)}`;
}
