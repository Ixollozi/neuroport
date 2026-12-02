import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { LegalPageContent } from "@/components/pages/LegalPageContent";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({
    locale,
    path: "/privacy",
    title: {
      ru: "Политика конфиденциальности",
      uz: "Maxfiylik siyosati",
    },
    description: {
      ru: "Порядок сбора, хранения и обработки персональных данных на сайте НейроПорт Узбекистан.",
      uz: "NeyroPort Oʻzbekiston saytida shaxsiy maʼlumotlarni yigʻish, saqlash va qayta ishlash tartibi.",
    },
  });
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LegalPageContent kind="privacy" />;
}
