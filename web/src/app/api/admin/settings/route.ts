import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/auth/require-admin";
import {
  ensureDefaultSiteSettings,
  getSiteSettings,
} from "@/server/settings/get-site-settings";
import { writeAudit } from "@/server/audit/log";
import { revalidatePublicContent } from "@/server/db/resilient-cache";
import { isSafeHttpUrl } from "@/server/security/request";

const httpUrl = z.string().trim().max(500).refine(isSafeHttpUrl);

const schema = z.object({
  phones: z.array(z.string().trim().min(3).max(40).regex(/^[\d\s()+\-.]+$/)).min(1).max(5),
  email: z.string().trim().email().max(200),
  addressRu: z.string().trim().min(1).max(500),
  addressUz: z.string().trim().min(1).max(500),
  telegram: httpUrl,
  max: httpUrl.or(z.literal("")),
  vk: httpUrl.or(z.literal("")),
  youtube: httpUrl,
  priceFrom: z.string().trim().regex(/^\d{1,12}$/),
});

export async function GET(req: Request) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;
  await ensureDefaultSiteSettings();
  const settings = await getSiteSettings({ fresh: true });
  return NextResponse.json({ ok: true, settings });
}

export async function PUT(req: Request) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const row = await prisma.siteSettings.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      ...parsed.data,
      updatedBy: auth.adminId,
    },
    update: {
      ...parsed.data,
      updatedBy: auth.adminId,
    },
  });

  await writeAudit({
    action: "settings.update",
    entity: "site_settings",
    entityId: "default",
    adminId: auth.adminId,
    meta: { email: row.email, phones: row.phones },
  });

  revalidatePublicContent();
  const settings = await getSiteSettings({ fresh: true });
  return NextResponse.json({ ok: true, settings });
}
