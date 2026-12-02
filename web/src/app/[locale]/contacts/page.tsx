import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { ContactsPageContent } from "@/components/pages/ContactsPageContent";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({
    locale,
    path: "/contacts",
    title: {
      ru: "Контакты",
      uz: "Aloqa",
    },
    description: {
      ru: "Контакты представительства НейроПорт в Узбекистане: адрес в Ташкенте, телефоны, Telegram и форма обратной связи.",
      uz: "Oʻzbekistondagi NeyroPort vakolatxonasi aloqalari: Toshkentdagi manzil, telefonlar, Telegram va murojaat shakli.",
    },
  });
}

export default async function ContactsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ContactsPageContent />;
}
