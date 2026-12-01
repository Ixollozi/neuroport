import { setRequestLocale } from "next-intl/server";
import { ContactsPageContent } from "@/components/pages/ContactsPageContent";

export default async function ContactsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ContactsPageContent />;
}
