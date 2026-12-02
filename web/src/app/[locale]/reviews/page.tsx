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
    path: "/reviews",
    title: {
      ru: "Отзывы врачей и пациентов",
      uz: "Shifokorlar va bemorlar fikrlari",
    },
    description: {
      ru: "Клинический опыт применения и отзывы специалистов и пациентов об аппарате НейроПорт.",
      uz: "NeyroPort apparatini qoʻllash boʻyicha klinik tajriba hamda mutaxassislar va bemorlarning fikrlari.",
    },
  });
}

export default async function ReviewsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <OriginPage data={loadOrigin("reviews", locale)} />;
}
