import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { InstitutionsPageContent } from "@/components/pages/InstitutionsPageContent";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({
    locale,
    path: "/institutions",
    title: {
      ru: "Учреждения и клиники-партнёры",
      uz: "Hamkor muassasalar va klinikalar",
    },
    description: {
      ru: "Медицинские и реабилитационные центры, применяющие аппарат НейроПорт, и консультации в Узбекистане.",
      uz: "NeyroPort apparatini qoʻllaydigan tibbiyot va reabilitatsiya markazlari hamda Oʻzbekistonda maslahatlar.",
    },
  });
}

export default async function InstitutionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <InstitutionsPageContent />;
}
