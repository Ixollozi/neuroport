const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function hostOf(value: string | null): string | null {
  if (!value || value === "null") return null;
  try {
    return new URL(value).host.toLowerCase();
  } catch {
    return null;
  }
}

function requestHosts(headers: Headers): Set<string> {
  const hosts = new Set<string>();
  const host = headers.get("host");
  if (host) hosts.add(host.trim().toLowerCase());
  const fwd = headers.get("x-forwarded-host");
  if (fwd) {
    for (const h of fwd.split(",")) {
      if (h.trim()) hosts.add(h.trim().toLowerCase());
    }
  }
  return hosts;
}

/**
 * CSRF guard for state-changing requests: a browser-sent Origin (or Referer when
 * Origin is absent) must match Host / X-Forwarded-Host. Requests without both
 * headers are not browser cross-site requests and pass.
 */
export function isSameOriginRequest(req: Request): boolean {
  if (SAFE_METHODS.has(req.method.toUpperCase())) return true;
  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer");
  if (origin === null && !referer) return true;
  const source = origin !== null ? hostOf(origin) : hostOf(referer);
  if (!source) return false;
  return requestHosts(req.headers).has(source);
}

export class BodyTooLargeError extends Error {}

/** Reads a JSON body with a hard byte cap; throws BodyTooLargeError / SyntaxError. */
export async function readJsonBody(req: Request, maxBytes: number): Promise<unknown> {
  const declared = Number(req.headers.get("content-length") || "0");
  if (declared > maxBytes) throw new BodyTooLargeError();
  if (!req.body) return JSON.parse("");
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new BodyTooLargeError();
    }
    chunks.push(value);
  }
  const buf = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    buf.set(c, offset);
    offset += c.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(buf));
}

/** Only absolute http(s) URLs — blocks javascript:, data:, vbscript: and friends. */
export function isSafeHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function safeHttpUrl(value: string | null | undefined, fallback = ""): string {
  const v = value?.trim();
  return v && isSafeHttpUrl(v) ? v : fallback;
}
