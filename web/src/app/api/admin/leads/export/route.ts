import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/auth/require-admin";
import { writeAudit } from "@/server/audit/log";

function csvEscape(value: string) {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export async function GET(req: Request) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" } });
  const header = ["id", "createdAt", "name", "phone", "status", "message", "note"];
  const rows = leads.map((l) =>
    [
      l.id,
      l.createdAt.toISOString(),
      l.name,
      l.phone,
      l.status,
      l.message,
      l.note,
    ]
      .map((v) => csvEscape(String(v ?? "")))
      .join(","),
  );
  const csv = [header.join(","), ...rows].join("\n");

  await writeAudit({
    action: "lead.export",
    entity: "lead",
    adminId: auth.adminId,
    meta: { count: leads.length },
  });

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads.csv"`,
    },
  });
}
