import type { MetadataRoute } from "next";
import { diseases, SITE_URL } from "@/content/site";
import { routing } from "@/i18n/routing";
import { getNews } from "@/server/content/get-content";

export const revalidate = 3600;

const STATIC_PATHS: { path: string; priority: number }[] = [
  { path: "", priority: 1 },
  { path: "/about", priority: 0.8 },
  { path: "/about-tlns", priority: 0.7 },
  { path: "/diseases", priority: 0.8 },
  { path: "/useful", priority: 0.5 },
  { path: "/reviews", priority: 0.6 },
  { path: "/faq", priority: 0.7 },
  { path: "/rent", priority: 0.7 },
  { path: "/institutions", priority: 0.6 },
  { path: "/news", priority: 0.5 },
  { path: "/contacts", priority: 0.8 },
  { path: "/privacy", priority: 0.2 },
  { path: "/terms", priority: 0.2 },
  { path: "/requisites", priority: 0.3 },
];

function entry(
  path: string,
  priority: number,
  lastModified: Date,
  changeFrequency: "weekly" | "monthly" | "yearly",
): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    routing.locales.map((l) => [l, `${SITE_URL}/${l}${path}`]),
  );
  return routing.locales.map((locale) => ({
    url: `${SITE_URL}/${locale}${path}`,
    lastModified,
    changeFrequency,
    priority,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const items: MetadataRoute.Sitemap = [];

  for (const { path, priority } of STATIC_PATHS) {
    items.push(...entry(path, priority, now, path === "" ? "weekly" : "monthly"));
  }

  for (const d of diseases) {
    items.push(...entry(d.href, 0.7, now, "monthly"));
  }

  const posts = await getNews();
  for (const post of posts) {
    const date = new Date(post.date);
    items.push(
      ...entry(
        `/news/${post.slug}`,
        0.4,
        Number.isNaN(date.getTime()) ? now : date,
        "yearly",
      ),
    );
  }

  return items;
}
