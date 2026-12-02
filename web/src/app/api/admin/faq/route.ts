import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/auth/require-admin";
import { writeAudit } from "@/server/audit/log";
import { revalidatePublicContent } from "@/server/db/resilient-cache";

const schema = z.object({
  sortOrder: z.number().int().min(0).max(999).optional().default(0),
  qRu: z.string().min(1).max(200),
  qUz: z.string().min(1).max(200),
  aRu: z.string().min(1).max(1200),
  aUz: z.string().min(1).max(1200),
  published: z.boolean().optional().default(true),
});

export async function GET(req: Request) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;
  const items = await prisma.faqItem.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ ok: true, items });
}

export async function POST(req: Request) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const item = await prisma.faqItem.create({ data: parsed.data });
  await writeAudit({
    action: "faq.create",
    entity: "faq",
    entityId: item.id,
    adminId: auth.adminId,
  });
  revalidatePublicContent();
  return NextResponse.json({ ok: true, item });
}
