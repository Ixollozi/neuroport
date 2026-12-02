import { createRateLimiter, type LimitResult } from "@/server/security/rate-limit";

export { getClientIp } from "@/server/security/rate-limit";

const TEN_MIN = 10 * 60_000;

const byIp = createRateLimiter({ windowMs: TEN_MIN, max: 5, maxKeys: 20_000 });
const byPhone = createRateLimiter({ windowMs: TEN_MIN, max: 3, maxKeys: 20_000 });

export function allowLeadRequest(ip: string, phoneHash: string): LimitResult {
  const ipResult = byIp.hit(`ip:${ip}`);
  if (!ipResult.ok) return ipResult;
  return byPhone.hit(`phone:${phoneHash}`);
}

export function hashPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  let h = 0;
  for (let i = 0; i < digits.length; i++) {
    h = (h * 31 + digits.charCodeAt(i)) >>> 0;
  }
  return h.toString(16);
}
