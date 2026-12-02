"use client";

import { useTranslations } from "next-intl";
import { useLead } from "@/components/LeadModal";
import { useSiteSettings } from "@/components/SiteSettingsProvider";

const UZ_TELEGRAM_URL = "https://t.me/+998909522999";

function resolveTelegramUrl(raw: string | undefined): string {
  const value = raw?.trim() || "";
  if (!value || /t\.me\/neyroport\/?$/i.test(value)) {
    return UZ_TELEGRAM_URL;
  }
  return value;
}

export function AskCta() {
  const t = useTranslations();
  const { openLead } = useLead();
  const site = useSiteSettings();
  const telegramUrl = resolveTelegramUrl(site.social.telegram);

  return (
    <aside className="ask-panel">
      <h2 className="text-xl font-medium">{t("cta.ask")}</h2>
      <p className="mt-3 flex flex-col gap-1 text-sm" style={{ color: "rgba(255,255,255,0.72)" }}>
        {site.phones.map((phone) => (
          <a key={phone} href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="hover:underline">
            {phone}
          </a>
        ))}
        <a href={`mailto:${site.email}`} className="hover:underline">
          {site.email}
        </a>
      </p>
      <button type="button" className="btn-accent mt-6 w-full" onClick={openLead}>
        {t("nav.ask")}
      </button>
      <a
        className="btn-ghost mt-3 w-full"
        style={{ borderColor: "rgba(255,255,255,0.2)", color: "#fff" }}
        href={telegramUrl}
        target="_blank"
        rel="noreferrer"
      >
        {t("cta.tg")}
      </a>
    </aside>
  );
}
