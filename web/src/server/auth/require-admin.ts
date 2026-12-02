import { NextResponse } from "next/server";
import { getAdminSession, assertSameOrigin } from "./session";
import { sessionSecretInsecure } from "./session-options";
import { createRateLimiter, getClientIp } from "@/server/security/rate-limit";

const mutationsPerAdmin = createRateLimiter({ windowMs: 60_000, max: 120, maxKeys: 2_000 });

export async function requireAdmin(req?: Request) {
  const mutating = !!req && req.method !== "GET" && req.method !== "HEAD";
  if (req && mutating && !assertSameOrigin(req)) {
    return {
      ok: false as const,
      response: NextResponse.json({ ok: false, error: "csrf" }, { status: 403 }),
    };
  }

  const session = await getAdminSession();
  if (sessionSecretInsecure || !session.isLoggedIn || !session.adminId) {
    return {
      ok: false as const,
      response: NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 }),
    };
  }

  if (req && mutating) {
    const limit = mutationsPerAdmin.hit(`${session.adminId}|${getClientIp(req)}`);
    if (!limit.ok) {
      return {
        ok: false as const,
        response: NextResponse.json(
          {
            ok: false,
            error: "rate_limited",
            message: `Слишком много изменений подряд. Подождите ${limit.retryAfterSec} с.`,
          },
          { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
        ),
      };
    }
  }

  return {
    ok: true as const,
    adminId: session.adminId,
    email: session.email ?? "",
    session,
  };
}
