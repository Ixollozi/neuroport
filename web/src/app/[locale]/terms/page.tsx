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
    path: "/terms",
    title: {
      ru: "Пользовательское соглашение",
      uz: "Foydalanuvchi shartnomasi",
    },
    description: {
      ru: "Условия использования сайта, консультационных заявок и материалов НейроПорт Узбекистан.",
      uz: "NeyroPort Oʻzbekiston sayti, maslahat arizalari va materiallaridan foydalanish shartlari.",
    },
  });
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <LegalPageContent kind="terms" />;
}
