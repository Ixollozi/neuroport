import { NextResponse } from "next/server";
import { getAdminSession, assertSameOrigin } from "./session";

export async function requireAdmin(req?: Request) {
  if (req && req.method !== "GET" && req.method !== "HEAD") {
    if (!assertSameOrigin(req)) {
      return {
        ok: false as const,
        response: NextResponse.json({ ok: false, error: "csrf" }, { status: 403 }),
      };
    }
  }

  const session = await getAdminSession();
  if (!session.isLoggedIn || !session.adminId) {
    return {
      ok: false as const,
      response: NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 }),
    };
  }

  return {
    ok: true as const,
    adminId: session.adminId,
    email: session.email ?? "",
    session,
  };
}
