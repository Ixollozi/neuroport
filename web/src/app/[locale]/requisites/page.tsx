import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { RequisitesPageContent } from "@/components/pages/RequisitesPageContent";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({
    locale,
    path: "/requisites",
    title: {
      ru: "Реквизиты и документы",
      uz: "Rekvizitlar va hujjatlar",
    },
    description: {
      ru: "Реквизиты, сведения об официальном представительстве и документация аппарата НейроПорт в Узбекистане.",
      uz: "Oʻzbekistonda NeyroPort rasmiy vakolatxonasi rekvizitlari va apparat hujjatlari.",
    },
  });
}

export default async function RequisitesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <RequisitesPageContent />;
}
