import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { OriginPage } from "@/components/OriginPage";
import { loadOrigin } from "@/content/origin/load";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({
    locale,
    path: "/news",
    title: {
      ru: "Новости и научные публикации",
      uz: "Yangiliklar va ilmiy nashrlar",
    },
    description: {
      ru: "Актуальные новости, исследования и методические публикации по транслингвальной нейростимуляции НейроПорт.",
      uz: "NeyroPort translingual neyrostimulyatsiyasi boʻyicha dolzarb yangiliklar, tadqiqotlar va uslubiy nashrlar.",
    },
  });
}

export default async function NewsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <OriginPage data={loadOrigin("news", locale)} />;
}
