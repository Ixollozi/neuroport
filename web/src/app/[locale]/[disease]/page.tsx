import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { OriginPage } from "@/components/OriginPage";
import { loadOrigin } from "@/content/origin/load";
import { pageMetadata } from "@/lib/metadata";

const metaByFile: Record<
  string,
  { title: { ru: string; uz: string }; description: { ru: string; uz: string } }
> = {
  insult: {
    title: { ru: "Реабилитация после инсульта — ТЛНС", uz: "Insultdan keyingi reabilitatsiya — TLNS" },
    description: {
      ru: "Восстановление движения, речи и равновесия после инсульта с помощью аппарата НейроПорт и метода ТЛНС.",
      uz: "NeyroPort apparati va TLNS usuli yordamida insultdan keyin harakat, nutq va muvozanatni tiklash.",
    },
  },
  vestibular: {
    title: { ru: "Вестибулярные нарушения — ТЛНС", uz: "Vestibulyar buzilishlar — TLNS" },
    description: {
      ru: "Коррекция равновесия, походки и головокружений методом транслингвальной нейростимуляции НейроПорт.",
      uz: "NeyroPort translingual neyrostimulyatsiyasi yordamida muvozanat, yurish va bosh aylanishini tuzatish.",
    },
  },
  dtsp: {
    title: { ru: "ДЦП у детей и взрослых — ТЛНС", uz: "Bolalar va kattalarda BTsP — TLNS" },
    description: {
      ru: "Применение аппарата НейроПорт при ДЦП для снижения спастичности, улучшения баланса и моторных навыков.",
      uz: "Spastiklikni kamaytirish, muvozanat va harakat koʻnikmalarini yaxshilash uchun BTsPda NeyroPort apparatini qoʻllash.",
    },
  },
  demyel: {
    title: { ru: "Демиелинизирующие заболевания — ТЛНС", uz: "Demiyelinizatsiya kasalliklari — TLNS" },
    description: {
      ru: "Поддержка нейрореабилитации при рассеянном склерозе и других демиелинизирующих заболеваниях аппаратом НейроПорт.",
      uz: "Tarqoq skleroz va boshqa demiyelinizatsiya kasalliklarida NeyroPort apparati bilan neyroreabilitatsiyani qoʻllab-quvvatlash.",
    },
  },
  degen: {
    title: { ru: "Дегенеративные заболевания — ТЛНС", uz: "Degenerativ kasalliklar — TLNS" },
    description: {
      ru: "Методика ТЛНС НейроПорт при болезни Паркинсона и других дегенеративных заболеваниях нервной системы.",
      uz: "Parkinson kasalligi va asab tizimining boshqa degenerativ kasalliklarida NeyroPort TLNS usuli.",
    },
  },
  speech: {
    title: { ru: "Речевые расстройства и ЗРР — ТЛНС", uz: "Nutq buzilishlari va rivojlanish kechikishi — TLNS" },
    description: {
      ru: "Занятия с логопедом и стимуляция аппаратом НейроПорт при задержке речевого развития, афазии и дизартрии.",
      uz: "Nutq rivojlanishining kechikishi, afaziya va dizartriyada logoped mashgʻulotlari hamda NeyroPort stimulyatsiyasi.",
    },
  },
  sdvg: {
    title: { ru: "СДВГ и нарушения внимания — ТЛНС", uz: "SDVG va diqqat buzilishlari — TLNS" },
    description: {
      ru: "Комплексная коррекция СДВГ у детей и взрослых с применением транслингвальной нейростимуляции НейроПорт.",
      uz: "Bolalar va kattalarda SDVGni NeyroPort translingual neyrostimulyatsiyasi yordamida kompleks tuzatish.",
    },
  },
  insomniya: {
    title: { ru: "Инсомния и нарушения сна — ТЛНС", uz: "Insomniya va uyqu buzilishlari — TLNS" },
    description: {
      ru: "Нормализация сна и снижение тревожности при инсомнии с помощью транслингвальной нейростимуляции НейроПорт.",
      uz: "NeyroPort translingual neyrostimulyatsiyasi yordamida insomniyada uyquni normallashtirish.",
    },
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; disease: string }>;
}): Promise<Metadata> {
  const { locale, disease } = await params;
  const file = fileBySlug[disease];
  if (!file || !metaByFile[file]) return {};
  return pageMetadata({
    locale,
    path: `/${disease}`,
    ...metaByFile[file],
  });
}

const fileBySlug: Record<string, string> = {
  insult: "insult",
  "vestibulyarnie-narusheniya": "vestibular",
  vestibulyarnie_narusheniya: "vestibular",
  dtsp: "dtsp",
  "dtsp-u-detej-vzroslyih": "dtsp",
  "demieliniziruyushchie-zabolevaniya": "demyel",
  "degenerativnye-zabolevaniya": "degen",
  "rechevye-rasstroystva": "speech",
  zaderzka_razvitia: "speech",
  sdvg: "sdvg",
  insomniya: "insomniya",
};

export function generateStaticParams() {
  const locales = ["uz", "ru"];
  return locales.flatMap((locale) =>
    Object.keys(fileBySlug).map((disease) => ({ locale, disease })),
  );
}

export default async function DiseasePage({
  params,
}: {
  params: Promise<{ locale: string; disease: string }>;
}) {
  const { locale, disease } = await params;
  setRequestLocale(locale);
  const file = fileBySlug[disease];
  if (!file) notFound();
  return <OriginPage data={loadOrigin(file, locale)} />;
}
