import { cookies, headers } from "next/headers";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Inter } from "next/font/google";
import type { AbstractIntlMessages } from "next-intl";
import { routing, type Locale } from "@/i18n/routing";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LeadProvider } from "@/components/LeadModal";
import { FitStage } from "@/components/FitStage";
import { LangProvider } from "@/components/LangProvider";
import { SiteSettingsProvider } from "@/components/SiteSettingsProvider";
import { CmsContentProvider } from "@/components/CmsContentProvider";
import ruMessages from "../../../messages/ru.json";
import uzMessages from "../../../messages/uz.json";
import "../admin.css";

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
  const isAdmin = (await headers()).get("x-np-admin") === "1";

  let settings = null;
  let cms = null;
  if (!isAdmin) {
    const [{ getSiteSettings }, content] = await Promise.all([
      import("@/server/settings/get-site-settings"),
      import("@/server/content/get-content"),
    ]);
    const [s, reviews, institutions, faq] = await Promise.all([
      getSiteSettings(),
      content.getReviews(),
      content.getInstitutions(),
      content.getFaq(),
    ]);
    settings = s;
    cms = { reviews, institutions, faq };
  }

  return (
    <html lang={locale} className={`${inter.variable} h-full`}>
      <body className={`min-h-full flex flex-col antialiased${isAdmin ? " np-admin-body" : ""}`}>
        <LangProvider
          initial={locale}
          routingLocale={urlLocale}
          catalogs={{
            ru: ruMessages as unknown as AbstractIntlMessages,
            uz: uzMessages as unknown as AbstractIntlMessages,
          }}
        >
          {isAdmin || !settings || !cms ? (
            children
          ) : (
            <SiteSettingsProvider value={settings}>
              <CmsContentProvider value={cms}>
                <LeadProvider>
                  <FitStage>
                    <SiteHeader />
                    <main className="flex-1">{children}</main>
                    <SiteFooter />
                  </FitStage>
                </LeadProvider>
              </CmsContentProvider>
            </SiteSettingsProvider>
          )}
        </LangProvider>
      </body>
    </html>
  );
}
