import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { verifyPassword } from "@/server/auth/password";
import { assertSameOrigin, getAdminSession } from "@/server/auth/session";
import { writeAudit } from "@/server/audit/log";
import { createRequestLogger } from "@/server/logging/logger";

const schema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(8).max(200),
});

export async function POST(req: Request) {
  const log = createRequestLogger("/api/admin/login");
  if (!assertSameOrigin(req)) {
    return NextResponse.json({ ok: false, error: "csrf" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
    }

    const admin = await prisma.adminUser.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
    });
    if (!admin || !(await verifyPassword(parsed.data.password, admin.passwordHash))) {
      log.warn({ email: parsed.data.email.toLowerCase() }, "admin login failed");
      return NextResponse.json({ ok: false, error: "invalid" }, { status: 401 });
    }

    const session = await getAdminSession();
    session.adminId = admin.id;
    session.email = admin.email;
    session.isLoggedIn = true;
    await session.save();

    await writeAudit({
      action: "login",
      entity: "admin",
      entityId: admin.id,
      adminId: admin.id,
    });

    log.info({ adminId: admin.id }, "admin login ok");
    return NextResponse.json({ ok: true, email: admin.email });
  } catch (error) {
    log.error({ err: error }, "admin login error");
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
}
