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
    path: "/diseases",
    title: {
      ru: "Заболевания и показания к ТЛНС",
      uz: "Kasalliklar va TLNS koʻrsatmalari",
    },
    description: {
      ru: "Применение транслингвальной нейростимуляции при инсульте, ДЦП, вестибулярных, речевых нарушениях, СДВГ и инсомнии.",
      uz: "Insult, BTsP, vestibulyar va nutq buzilishlari, SDVG va insomniyada translingual neyrostimulyatsiyani qoʻllash.",
    },
  });
}

export default async function DiseasesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <OriginPage data={loadOrigin("method", locale)} />;
}
