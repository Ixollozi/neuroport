import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/auth/require-admin";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { writeAudit } from "@/server/audit/log";

const schema = z.object({
  currentPassword: z.string().min(8).max(200),
  newPassword: z.string().min(8).max(200),
});

export async function POST(req: Request) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const admin = await prisma.adminUser.findUnique({ where: { id: auth.adminId } });
  if (!admin) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const ok = await verifyPassword(parsed.data.currentPassword, admin.passwordHash);
  if (!ok) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await prisma.adminUser.update({
    where: { id: admin.id },
    data: { passwordHash },
  });

  await writeAudit({
    action: "admin.password_change",
    entity: "admin",
    entityId: admin.id,
    adminId: admin.id,
  });

  return NextResponse.json({ ok: true });
}
