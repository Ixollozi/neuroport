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

const LEGACY_PLACEHOLDER_PHONES = new Set([
  "+998 71 200 00 00",
  "+998 90 000 00 00",
]);

function resolvePhones(rowPhones: string[]): string[] {
  if (!rowPhones.length) return [...fallback.phones];
  const allLegacyPlaceholders = rowPhones.every((p) =>
    LEGACY_PLACEHOLDER_PHONES.has(p.trim()),
  );
  return allLegacyPlaceholders ? [...fallback.phones] : rowPhones;
}

function resolvePriceFrom(raw: string | null | undefined): string {
  if (!raw || raw.trim() === "69900") return fallback.priceFrom;
  return raw;
}

export async function getSiteSettings(): Promise<SiteSettingsView> {
  try {
    const row = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    if (!row) return fromFallback();
    return {
      phones: resolvePhones(row.phones),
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
      priceFrom: resolvePriceFrom(row.priceFrom),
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
