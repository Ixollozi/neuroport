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
    .regex(/^[a-z0-9-]+$/),
  sortOrder: z.number().int().min(0).max(999).optional().default(0),
  cityRu: z.string().min(1).max(120),
  cityUz: z.string().min(1).max(120),
  nameRu: z.string().min(1).max(240),
  nameUz: z.string().min(1).max(240),
  published: z.boolean().optional().default(true),
});

export async function GET(req: Request) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;
  const items = await prisma.institution.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ ok: true, items });
}

export async function POST(req: Request) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const item = await prisma.institution.create({ data: parsed.data });
  await writeAudit({
    action: "institution.create",
    entity: "institution",
    entityId: item.id,
    adminId: auth.adminId,
  });
  revalidatePublicContent();
  return NextResponse.json({ ok: true, item });
}
