import { NextResponse } from "next/server";
import { requireAdmin } from "@/server/auth/require-admin";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  return NextResponse.json({
    ok: true,
    email: auth.email,
    adminId: auth.adminId,
  });
}
