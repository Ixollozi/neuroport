import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/auth/require-admin";
import { writeAudit } from "@/server/audit/log";
import { revalidatePublicContent } from "@/server/db/resilient-cache";

const schema = z.object({
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
  cityRu: z.string().min(1).max(120).optional(),
  cityUz: z.string().min(1).max(120).optional(),
  nameRu: z.string().min(1).max(240).optional(),
  nameUz: z.string().min(1).max(240).optional(),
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
  const item = await prisma.institution.update({
    where: { id },
    data: parsed.data,
  });
  await writeAudit({
    action: "institution.update",
    entity: "institution",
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
  await prisma.institution.delete({ where: { id } });
  await writeAudit({
    action: "institution.delete",
    entity: "institution",
    entityId: id,
    adminId: auth.adminId,
  });
  revalidatePublicContent();
  return NextResponse.json({ ok: true });
}
