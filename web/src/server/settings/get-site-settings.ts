import { site as fallback } from "@/content/site";
import { prisma } from "@/server/db";
import { runWithDbFallback } from "@/server/db/resilient-cache";
import { safeHttpUrl } from "@/server/security/request";

export type SiteSettingsView = {
  phones: string[];
  email: string;
  address: { ru: string; uz: string };
  social: {
    telegram: string;
    max: string;
    vk: string;
    instagram: string;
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
  if (!raw || !raw.trim()) return fallback.priceFrom;
  return raw;
}

const LEGACY_TELEGRAM = /^https?:\/\/(?:www\.)?t\.me\/neyroport\/?$/i;
const LEGACY_VK = /^https?:\/\/(?:www\.|m\.)?vk\.com\/neyroport\/?$/i;
const LEGACY_MAX = /^https?:\/\/(?:www\.)?max\.ru\//i;

function resolveAddress(raw: string | null | undefined, fb: string): string {
  const v = raw?.trim();
  if (!v || /адрес уточняется|manzil menejerdan/i.test(v)) return fb;
  return v;
}

function resolveTelegram(raw: string | null | undefined): string {
  const v = raw?.trim();
  if (!v || LEGACY_TELEGRAM.test(v)) return fallback.social.telegram;
  return v;
}

function resolveVk(raw: string | null | undefined): string {
  const v = raw?.trim();
  if (!v || LEGACY_VK.test(v)) return fallback.social.vk;
  return v;
}

function resolveMax(raw: string | null | undefined): string {
  const v = raw?.trim();
  if (!v || LEGACY_MAX.test(v)) return fallback.social.max;
  return v;
}

export async function getSiteSettings(opts?: {
  fresh?: boolean;
}): Promise<SiteSettingsView> {
  return runWithDbFallback(
    "site-settings",
    async () => {
      const row = await prisma.siteSettings.findUnique({ where: { id: "default" } });
      if (!row) return fromFallback();
      return {
        phones: resolvePhones(row.phones),
        email: row.email || fallback.email,
        address: {
          ru: resolveAddress(row.addressRu, fallback.address.ru),
          uz: resolveAddress(row.addressUz, fallback.address.uz),
        },
        social: {
          telegram: safeHttpUrl(resolveTelegram(row.telegram), fallback.social.telegram),
          max: safeHttpUrl(resolveMax(row.max)),
          vk: safeHttpUrl(resolveVk(row.vk)),
          instagram: fallback.social.instagram,
          youtube: safeHttpUrl(row.youtube, fallback.social.youtube),
        },
        priceFrom: resolvePriceFrom(row.priceFrom),
        source: "db" as const,
      };
    },
    fromFallback,
    { fresh: opts?.fresh },
  );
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
