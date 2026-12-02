import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import fs from "fs";
import path from "path";
import { OriginPage } from "@/components/OriginPage";
import { loadOrigin } from "@/content/origin/load";
import { pageMetadata } from "@/lib/metadata";

const articleTitles: Record<string, { ru: string; uz: string }> = {
  "2ifjtrden1-metodicheskie-rekomendatsii-primenenie-a": {
    ru: "Методические рекомендации: применение аппарата НейроПорт",
    uz: "Uslubiy tavsiyalar: NeyroPort apparatini qoʻllash",
  },
  "9ylv10zk91-translingvalnaya-stimulyatsiya-v-komplek": {
    ru: "Транслингвальная стимуляция в комплексной реабилитации",
    uz: "Kompleks reabilitatsiyada translingual stimulyatsiya",
  },
  "m1hdpm5yh1-posobie-neiroport-arhitektura-razuma": {
    ru: "Пособие «НейроПорт. Архитектура разума»",
    uz: "«NeyroPort. Aql meʼmorchiligi» qoʻllanmasi",
  },
  "or7rrkp2y1-metodicheskie-rekomendatsii-translingval": {
    ru: "Методические рекомендации по транслингвальной нейростимуляции",
    uz: "Translingual neyrostimulyatsiya boʻyicha uslubiy tavsiyalar",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const title = articleTitles[slug] ?? {
    ru: "Научная публикация",
    uz: "Ilmiy nashr",
  };
  return pageMetadata({
    locale,
    path: `/publikacii/tpost/${slug}`,
    title,
    description: {
      ru: `${title.ru} — материалы и публикации о методе ТЛНС и аппарате НейроПорт.`,
      uz: `${title.uz} — TLNS usuli va NeyroPort apparati haqida ilmiy materiallar.`,
    },
  });
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const baseDir = path.join(process.cwd(), "src/content/origin");
  const file = path.join(baseDir, `${slug}.json`);
  const uzFile = path.join(baseDir, "uz", `${slug}.json`);
  if (!fs.existsSync(file) && !(locale === "uz" && fs.existsSync(uzFile))) notFound();
  return <OriginPage data={loadOrigin(slug, locale)} bare />;
}
