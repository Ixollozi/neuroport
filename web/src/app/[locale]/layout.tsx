import { cookies } from "next/headers";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Inter } from "next/font/google";
import { routing, type Locale } from "@/i18n/routing";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LeadProvider } from "@/components/LeadModal";
import { FitStage } from "@/components/FitStage";
import { LangProvider } from "@/components/LangProvider";
import ruMessages from "../../../messages/ru.json";
import uzMessages from "../../../messages/uz.json";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500", "600", "700"],
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: urlLocale } = await params;
  if (!hasLocale(routing.locales, urlLocale)) notFound();
  setRequestLocale(urlLocale);
  const picked = (await cookies()).get("np-lang")?.value;
  const locale: Locale = picked === "ru" || picked === "uz" ? picked : urlLocale;

  return (
    <html lang={locale} className={`${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased">
        <LangProvider
          initial={locale}
          routingLocale={urlLocale}
          catalogs={{ ru: ruMessages, uz: uzMessages }}
        >
          <LeadProvider>
            <FitStage>
              <SiteHeader />
              <main className="flex-1">{children}</main>
              <SiteFooter />
            </FitStage>
          </LeadProvider>
        </LangProvider>
      </body>
    </html>
  );
}
