import type { Metadata } from "next";

const BRAND_FULL = {
  ru: "НейроПорт Узбекистан",
  uz: "NeyroPort Oʻzbekiston",
} as const;

const OG_LOCALE = {
  ru: "ru_RU",
  uz: "uz_UZ",
} as const;

export function pickLocale(locale: string): "ru" | "uz" {
  return locale === "ru" ? "ru" : "uz";
}

export function pageMetadata({
  locale,
  path,
  title,
  description,
}: {
  locale: string;
  path: string;
  title: { ru: string; uz: string };
  description: { ru: string; uz: string };
}): Metadata {
  const loc = pickLocale(locale);
  const other = loc === "ru" ? "uz" : "ru";
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const suffix = normalizedPath === "/" ? "" : normalizedPath;
  const pageTitle = title[loc];
  const fullTitle = `${pageTitle} | ${BRAND_FULL[loc]}`;
  const desc = description[loc];

  return {
    title: pageTitle,
    description: desc,
    alternates: {
      canonical: `/${loc}${suffix}`,
      languages: {
        ru: `/ru${suffix}`,
        uz: `/uz${suffix}`,
      },
    },
    openGraph: {
      type: "website",
      siteName: BRAND_FULL[loc],
      locale: OG_LOCALE[loc],
      alternateLocale: [OG_LOCALE[other]],
      url: `/${loc}${suffix}`,
      title: fullTitle,
      description: desc,
      images: [{ url: "/media/hero-bg.jpg", alt: BRAND_FULL[loc] }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: ["/media/hero-bg.jpg"],
    },
  };
}
