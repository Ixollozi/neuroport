type Bucket = { count: number; resetAt: number };

export type LimitResult = { ok: true } | { ok: false; retryAfterSec: number };

export type RateLimiter = {
  /** Counts a hit and reports whether it is still within the limit. */
  hit(key: string): LimitResult;
  /** Reports whether the key is already over the limit, without counting. */
  peek(key: string): LimitResult;
  reset(key: string): void;
};

/**
 * Fixed-window in-memory limiter. `maxKeys` caps memory so spoofed IP headers
 * cannot grow the map without bound: expired buckets are swept first, then the
 * oldest entries are evicted.
 */
export function createRateLimiter(opts: {
  windowMs: number;
  max: number;
  maxKeys?: number;
}): RateLimiter {
  const { windowMs, max } = opts;
  const maxKeys = opts.maxKeys ?? 10_000;
  const buckets = new Map<string, Bucket>();
  let lastSweep = Date.now();

  function sweep(now: number) {
    for (const [k, b] of buckets) {
      if (b.resetAt <= now) buckets.delete(k);
    }
    lastSweep = now;
  }

  function ensureCapacity(now: number) {
    if (now - lastSweep > windowMs) sweep(now);
    if (buckets.size < maxKeys) return;
    sweep(now);
    const overflow = buckets.size - maxKeys + 1;
    if (overflow <= 0) return;
    let i = 0;
    for (const k of buckets.keys()) {
      if (i++ >= overflow) break;
      buckets.delete(k);
    }
  }

  function blocked(b: Bucket, now: number): LimitResult {
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((b.resetAt - now) / 1000)) };
  }

  return {
    hit(key) {
      const now = Date.now();
      const current = buckets.get(key);
      if (!current || current.resetAt <= now) {
        if (current) buckets.delete(key);
        ensureCapacity(now);
        buckets.set(key, { count: 1, resetAt: now + windowMs });
        return { ok: true };
      }
      if (current.count >= max) return blocked(current, now);
      current.count += 1;
      return { ok: true };
    },
    peek(key) {
      const now = Date.now();
      const current = buckets.get(key);
      if (!current || current.resetAt <= now || current.count < max) return { ok: true };
      return blocked(current, now);
    },
    reset(key) {
      buckets.delete(key);
    },
  };
}

const IP_RE = /^[0-9a-f.:]{3,45}$/i;

function cleanIp(raw: string | null | undefined): string | null {
  const v = raw?.split(",")[0]?.trim();
  return v && IP_RE.test(v) ? v.toLowerCase() : null;
}

/** Cloudflare / reverse-proxy aware client IP. */
export function getClientIp(req: Request): string {
  return (
    cleanIp(req.headers.get("cf-connecting-ip")) ??
    cleanIp(req.headers.get("x-real-ip")) ??
    cleanIp(req.headers.get("x-forwarded-for")) ??
    "unknown"
  );
}
