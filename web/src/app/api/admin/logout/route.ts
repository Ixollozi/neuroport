import { NextResponse } from "next/server";
import { assertSameOrigin, getAdminSession } from "@/server/auth/session";
import { writeAudit } from "@/server/audit/log";

export async function POST(req: Request) {
  if (!assertSameOrigin(req)) {
    return NextResponse.json({ ok: false, error: "csrf" }, { status: 403 });
  }
  const session = await getAdminSession();
  const adminId = session.adminId;
  session.destroy();
  if (adminId) {
    await writeAudit({
      action: "logout",
      entity: "admin",
      entityId: adminId,
      adminId,
    });
  }
  return NextResponse.json({ ok: true });
}
