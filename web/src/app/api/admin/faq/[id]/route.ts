import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/auth/require-admin";
import { writeAudit } from "@/server/audit/log";
import { revalidatePublicContent } from "@/server/db/resilient-cache";

const schema = z.object({
  sortOrder: z.number().int().min(0).max(999).optional(),
  qRu: z.string().min(1).max(200).optional(),
  qUz: z.string().min(1).max(200).optional(),
  aRu: z.string().min(1).max(1200).optional(),
  aUz: z.string().min(1).max(1200).optional(),
  published: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;
  const { id } = await ctx.params;
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const item = await prisma.faqItem.update({ where: { id }, data: parsed.data });
  await writeAudit({
    action: "faq.update",
    entity: "faq",
    entityId: id,
    adminId: auth.adminId,
  });
  revalidatePublicContent();
  return NextResponse.json({ ok: true, item });
}

export async function DELETE(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;
  const { id } = await ctx.params;
  await prisma.faqItem.delete({ where: { id } });
  await writeAudit({
    action: "faq.delete",
    entity: "faq",
    entityId: id,
    adminId: auth.adminId,
  });
  revalidatePublicContent();
  return NextResponse.json({ ok: true });
}
