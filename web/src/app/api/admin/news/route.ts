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
  date: z.string().min(8).max(32),
  titleRu: z.string().min(1).max(120),
  titleUz: z.string().min(1).max(120),
  excerptRu: z.string().min(1).max(400),
  excerptUz: z.string().min(1).max(400),
  bodyRu: z.string().max(8000).optional().default(""),
  bodyUz: z.string().max(8000).optional().default(""),
  published: z.boolean().optional().default(true),
});

export async function GET(req: Request) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;
  const posts = await prisma.newsPost.findMany({ orderBy: { date: "desc" } });
  return NextResponse.json({ ok: true, posts });
}

export async function POST(req: Request) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const post = await prisma.newsPost.create({
    data: {
      ...parsed.data,
      date: new Date(parsed.data.date),
    },
  });
  await writeAudit({
    action: "news.create",
    entity: "news",
    entityId: post.id,
    adminId: auth.adminId,
    meta: { slug: post.slug },
  });
  revalidatePublicContent();
  return NextResponse.json({ ok: true, post });
}
