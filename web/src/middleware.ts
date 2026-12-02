import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { routing } from "./i18n/routing";
import {
  sessionOptions,
  sessionSecretInsecure,
  type AdminSessionData,
} from "./server/auth/session-options";
import { isSameOriginRequest } from "./server/security/request";

const intlMiddleware = createMiddleware(routing);

function isAdminPage(pathname: string) {
  return /^\/(uz|ru)\/admin(\/|$)/.test(pathname);
}

function isAdminLoginPage(pathname: string) {
  return /^\/(uz|ru)\/admin\/login\/?$/.test(pathname);
}

function isHttps(req: NextRequest) {
  const proto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  return proto === "https" || req.nextUrl.protocol === "https:";
}

function withSecurity(req: NextRequest, res: NextResponse, privateArea: boolean) {
  if (isHttps(req)) {
    res.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  if (privateArea) {
    res.headers.set("Cache-Control", "no-store, private");
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return res;
}

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/api/")) {
    const adminApi = pathname.startsWith("/api/admin");
    if (!isSameOriginRequest(req)) {
      return withSecurity(
        req,
        NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 }),
        adminApi,
      );
    }
    return withSecurity(req, NextResponse.next(), adminApi);
  }

  const adminPage = isAdminPage(pathname);
  if (adminPage && !isAdminLoginPage(pathname)) {
    const res = NextResponse.next();
    const session = await getIronSession<AdminSessionData>(
      req,
      res,
      sessionOptions,
    );
    if (sessionSecretInsecure || !session.isLoggedIn) {
      const locale = pathname.startsWith("/ru") ? "ru" : "uz";
      const loginUrl = new URL(`/${locale}/admin/login`, req.url);
      loginUrl.searchParams.set("next", pathname);
      return withSecurity(req, NextResponse.redirect(loginUrl), true);
    }
  }

  const response = intlMiddleware(req);
  if (adminPage) {
    response.headers.set("x-np-admin", "1");
  }
  return withSecurity(req, response, adminPage);
}

export const config = {
  matcher: [
    "/",
    "/api/:path*",
    "/(uz|ru)/:path*",
    "/((?!api|_next|_vercel|.*\\..*).*)",
  ],
};
