import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { isSameOriginRequest } from "@/server/security/request";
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
  return isSameOriginRequest(req);
}
