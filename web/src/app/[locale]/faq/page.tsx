import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { FaqPageContent } from "@/components/pages/FaqPageContent";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({
    locale,
    path: "/faq",
    title: {
      ru: "Вопросы и ответы (FAQ)",
      uz: "Koʻp soʻraladigan savollar (FAQ)",
    },
    description: {
      ru: "Частые вопросы о применении, противопоказаниях, покупке, аренде и доставке аппарата НейроПорт в Узбекистане.",
      uz: "Oʻzbekistonda NeyroPort apparatini qoʻllash, qarshi koʻrsatmalar, xarid qilish, ijara va yetkazib berish boʻyicha savollar.",
    },
  });
}

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <FaqPageContent />;
}
