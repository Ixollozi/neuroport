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
    path: "/useful",
    title: {
      ru: "Полезная информация и обучение",
      uz: "Foydali maʼlumotlar va oʻqitish",
    },
    description: {
      ru: "Руководства пользователя, обучение специалистов, ответы на вопросы, новости и публикации о методе ТЛНС и аппарате НейроПорт.",
      uz: "Foydalanuvchi qoʻllanmalari, mutaxassislarni oʻqitish, savol-javoblar, yangiliklar va TLNS usuli haqida maqolalar.",
    },
  });
}

export default async function UsefulPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <OriginPage data={loadOrigin("training", locale)} />;
}
