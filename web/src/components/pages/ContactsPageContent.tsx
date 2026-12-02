import { getLocale, getTranslations } from "next-intl/server";
import { PageHero } from "@/components/PageHero";
import { AskCta } from "@/components/AskCta";
import { getSiteSettings } from "@/server/settings/get-site-settings";
import type { Locale } from "@/i18n/routing";

const UZ_TELEGRAM_URL = "https://t.me/+998909522999";

function resolveTelegramUrl(raw: string | undefined): string {
  const value = raw?.trim() || "";
  if (!value || /t\.me\/neyroport\/?$/i.test(value)) {
    return UZ_TELEGRAM_URL;
  }
  return value;
}

export async function ContactsPageContent() {
  const t = await getTranslations("nav");
  const tc = await getTranslations("contacts");
  const locale = (await getLocale()) as Locale;
  const site = await getSiteSettings();
  const telegramUrl = resolveTelegramUrl(site.social.telegram);
  const instagramUrl = site.social.instagram?.trim() || "";

  return (
    <>
      <PageHero title={t("contacts")} subtitle={tc("subtitle")} />
      <section className="bg-[#ececea] py-12 sm:py-16">
        <div className="container-np grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6 rounded-[24px] border border-[var(--line)] bg-white p-7">
            <p className="text-sm text-[var(--muted)]">{site.address[locale]}</p>
            <ul className="space-y-3 text-base">
              {site.phones.map((phone) => (
                <li key={phone}>
                  <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="hover:text-[var(--accent)]">
                    {phone}
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${site.email}`} className="hover:text-[var(--accent)]">
                  {site.email}
                </a>
              </li>
            </ul>
            <div className="flex flex-wrap gap-3 pt-2">
              <a href={telegramUrl} className="btn-ghost" target="_blank" rel="noreferrer">
                Telegram
              </a>
              {site.social.youtube ? (
                <a href={site.social.youtube} className="btn-ghost" target="_blank" rel="noreferrer">
                  YouTube
                </a>
              ) : null}
              {instagramUrl ? (
                <a href={instagramUrl} className="btn-ghost" target="_blank" rel="noreferrer">
                  Instagram
                </a>
              ) : null}
            </div>
          </div>
          <AskCta />
        </div>
      </section>
    </>
  );
}
