/** Normalize Uzbekistan (+998) phone numbers to +998XXXXXXXXX */
export function normalizeUzPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  let local = digits;
  if (local.startsWith("998") && local.length >= 12) {
    local = local.slice(0, 12);
    return `+${local}`;
  }
  if (local.startsWith("8") && local.length === 10) {
    return `+998${local}`;
  }
  if (local.length === 9) {
    return `+998${local}`;
  }
  if (digits.length >= 9 && digits.length <= 15) {
    return `+${digits}`;
  }
  return null;
}
