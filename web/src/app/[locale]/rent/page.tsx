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
    path: "/rent",
    title: {
      ru: "Аренда аппарата НейроПорт",
      uz: "NeyroPort apparatini ijaraga olish",
    },
    description: {
      ru: "Условия аренды аппарата транслингвальной нейростимуляции НейроПорт для домашней и клинической реабилитации в Узбекистане.",
      uz: "Oʻzbekistonda uyda va klinikada reabilitatsiya uchun NeyroPort translingual neyrostimulyatsiya apparatini ijaraga olish shartlari.",
    },
  });
}

export default async function RentPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <OriginPage data={loadOrigin("rent", locale)} />;
}
