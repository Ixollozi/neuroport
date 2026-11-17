import { site as fallback } from "@/content/site";
import { prisma } from "@/server/db";

export type SiteSettingsView = {
  phones: string[];
  email: string;
  address: { ru: string; uz: string };
  social: {
    telegram: string;
    max: string;
    vk: string;
    youtube: string;
  };
  priceFrom: string;
  source: "db" | "fallback";
};

function fromFallback(): SiteSettingsView {
  return {
    phones: [...fallback.phones],
    email: fallback.email,
    address: { ru: fallback.address.ru, uz: fallback.address.uz },
    social: { ...fallback.social },
    priceFrom: fallback.priceFrom,
    source: "fallback",
  };
}

export async function getSiteSettings(): Promise<SiteSettingsView> {
  try {
    const row = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    if (!row) return fromFallback();
    return {
      phones: row.phones.length ? row.phones : [...fallback.phones],
      email: row.email || fallback.email,
      address: {
        ru: row.addressRu || fallback.address.ru,
        uz: row.addressUz || fallback.address.uz,
      },
      social: {
        telegram: row.telegram || fallback.social.telegram,
        max: row.max || fallback.social.max,
        vk: row.vk || fallback.social.vk,
        youtube: row.youtube || fallback.social.youtube,
      },
      priceFrom: row.priceFrom || fallback.priceFrom,
      source: "db",
    };
  } catch {
    return fromFallback();
  }
}

export async function ensureDefaultSiteSettings() {
  const existing = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  if (existing) return existing;
  return prisma.siteSettings.create({
    data: {
      id: "default",
      phones: [...fallback.phones],
      email: fallback.email,
      addressRu: fallback.address.ru,
      addressUz: fallback.address.uz,
      telegram: fallback.social.telegram,
      max: fallback.social.max,
      vk: fallback.social.vk,
      youtube: fallback.social.youtube,
      priceFrom: fallback.priceFrom,
    },
  });
}
