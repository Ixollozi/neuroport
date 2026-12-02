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
    path: "/about",
    title: {
      ru: "Об аппарате НейроПорт",
      uz: "NeyroPort apparati haqida",
    },
    description: {
      ru: "Аппарат транслингвальной нейростимуляции НейроПорт: принцип работы, показания, безопасность и официальная дистрибуция в Узбекистане.",
      uz: "Translingual neyrostimulyatsiya apparati NeyroPort: ishlash prinsipi, koʻrsatmalar, xavfsizlik va Oʻzbekistondagi rasmiy distribyutsiya.",
    },
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <OriginPage data={loadOrigin("about", locale)} />;
}
