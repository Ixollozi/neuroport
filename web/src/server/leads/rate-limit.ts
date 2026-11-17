type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 8;

function touch(key: string): boolean {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (current.count >= MAX_PER_WINDOW) return false;
  current.count += 1;
  return true;
}

export function allowLeadRequest(ip: string, phoneHash: string): boolean {
  return touch(`ip:${ip}`) && touch(`phone:${phoneHash}`);
}

export function hashPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  let h = 0;
  for (let i = 0; i < digits.length; i++) {
    h = (h * 31 + digits.charCodeAt(i)) >>> 0;
  }
  return h.toString(16);
}

export function getClientIp(req: Request): string {
  const xf = req.headers.get("x-forwarded-for");
  if (xf) return xf.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}
