import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import {
  sessionOptions,
  type AdminSessionData,
} from "./session-options";

export type { AdminSessionData };
export { sessionOptions };

export async function getAdminSession() {
  return getIronSession<AdminSessionData>(await cookies(), sessionOptions);
}

export async function getAdminSessionFromRequest(req: NextRequest) {
  const res = NextResponse.next();
  const session = await getIronSession<AdminSessionData>(
    req,
    res,
    sessionOptions,
  );
  return { session, res };
}

export function assertSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("host");
  if (!host) return false;
  try {
    const url = new URL(origin);
    return url.host === host;
  } catch {
    return false;
  }
}
