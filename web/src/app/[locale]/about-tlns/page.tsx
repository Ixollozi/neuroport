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
    path: "/about-tlns",
    title: {
      ru: "О методе ТЛНС",
      uz: "TLNS usuli haqida",
    },
    description: {
      ru: "Транслингвальная нейростимуляция (ТЛНС): научные исследования, клинические механизмы нейропластичности, видео и статьи.",
      uz: "Translingual neyrostimulyatsiya (TLNS): ilmiy tadqiqotlar, neyroplastiklik mexanizmlari, video va maqolalar.",
    },
  });
}

export default async function MethodPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <OriginPage data={loadOrigin("method", locale)} />;
}
