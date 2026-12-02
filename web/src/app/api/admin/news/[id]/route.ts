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
  date: z.string().min(8).max(32).optional(),
  titleRu: z.string().min(1).max(120).optional(),
  titleUz: z.string().min(1).max(120).optional(),
  excerptRu: z.string().min(1).max(400).optional(),
  excerptUz: z.string().min(1).max(400).optional(),
  bodyRu: z.string().max(8000).optional(),
  bodyUz: z.string().max(8000).optional(),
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
  const data = {
    ...parsed.data,
    ...(parsed.data.date ? { date: new Date(parsed.data.date) } : {}),
  };
  const post = await prisma.newsPost.update({ where: { id }, data });
  await writeAudit({
    action: "news.update",
    entity: "news",
    entityId: id,
    adminId: auth.adminId,
  });
  revalidatePublicContent();
  return NextResponse.json({ ok: true, post });
}

export async function DELETE(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;
  const { id } = await ctx.params;
  await prisma.newsPost.delete({ where: { id } });
  await writeAudit({
    action: "news.delete",
    entity: "news",
    entityId: id,
    adminId: auth.adminId,
  });
  revalidatePublicContent();
  return NextResponse.json({ ok: true });
}
