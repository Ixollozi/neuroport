import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import { routing } from "./i18n/routing";
import {
  sessionOptions,
  type AdminSessionData,
} from "./server/auth/session-options";

const intlMiddleware = createMiddleware(routing);

function isAdminPage(pathname: string) {
  return /^\/(uz|ru)\/admin(\/|$)/.test(pathname);
}

function isAdminLoginPage(pathname: string) {
  return /^\/(uz|ru)\/admin\/login\/?$/.test(pathname);
}

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/api/admin")) {
    return NextResponse.next();
  }

  if (isAdminPage(pathname) && !isAdminLoginPage(pathname)) {
    const res = NextResponse.next();
    const session = await getIronSession<AdminSessionData>(
      req,
      res,
      sessionOptions,
    );
    if (!session.isLoggedIn) {
      const locale = pathname.startsWith("/ru") ? "ru" : "uz";
      const loginUrl = new URL(`/${locale}/admin/login`, req.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  const response = intlMiddleware(req);
  if (isAdminPage(pathname)) {
    response.headers.set("x-np-admin", "1");
  }
  return response;
}

export const config = {
  matcher: ["/", "/(uz|ru)/:path*", "/((?!api|_next|_vercel|.*\\..*).*)"],
};
