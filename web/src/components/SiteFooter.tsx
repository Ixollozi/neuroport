"use client";

import { BadgeCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLang } from "@/components/LangProvider";
import { Link } from "@/i18n/navigation";
import { useLead } from "@/components/LeadModal";
import { diseases } from "@/content/site";
import { useSiteSettings } from "@/components/SiteSettingsProvider";

const UZ_TELEGRAM_URL = "https://t.me/+998909522999";

function resolveTelegramUrl(raw: string | undefined): string {
  const value = raw?.trim() || "";
  if (!value || /t\.me\/neyroport\/?$/i.test(value)) {
    return UZ_TELEGRAM_URL;
  }
  return value;
}

function InstagramIcon({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 36 36" width={size} height={size} aria-hidden="true">
      <rect width="36" height="36" rx="5" fill="#d4d8d9" />
      <rect
        x="9.5"
        y="9.5"
        width="17"
        height="17"
        rx="4.5"
        fill="none"
        stroke="#212429"
        strokeWidth="2.1"
      />
      <circle cx="18" cy="18" r="4.1" fill="none" stroke="#212429" strokeWidth="2.1" />
      <circle cx="22.8" cy="13.2" r="1.25" fill="#212429" />
    </svg>
  );
}

export function SiteFooter() {
  const t = useTranslations();
  const { locale } = useLang();
  const { openLead } = useLead();
  const site = useSiteSettings();
  const left = diseases.slice(0, 4);
  const right = diseases.slice(4, 8);
  const telegramUrl = resolveTelegramUrl(site.social.telegram);
  const instagramUrl = (site.social as Record<string, string | undefined>).instagram?.trim() || "";

  const links = [
    { href: "/about", label: t("nav.about") },
    { href: "/contacts", label: t("nav.buy") },
    { href: "/about-tlns", label: t("nav.method") },
    { href: "/reviews", label: t("nav.reviews") },
    { href: "/useful", label: t("nav.useful") },
    { href: "/rent", label: t("nav.rent") },
    { href: "/institutions", label: t("nav.places") },
    { href: "/faq", label: t("nav.faq") },
    { href: "/news", label: t("nav.news") },
  ];

  return (
    <footer className="np-footer">
      <div className="np-footer__grid">
        <nav aria-label="Footer">
          {links.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="np-footer__diseases">
          <div>
            {left.map((d) => (
              <Link key={d.slug} href={d.href}>
                {d[locale].title}
              </Link>
            ))}
          </div>
          <div>
            {right.map((d) => (
              <Link key={d.slug} href={d.href}>
                {d[locale].title}
              </Link>
            ))}
          </div>
        </div>
        <div className="np-footer__contacts">
          <a href={`mailto:${site.email}`}>{site.email}</a>
          {site.phones.map((phone) => (
            <a key={phone} href={`tel:${phone.replace(/[^\d+]/g, "")}`}>
              {phone}
            </a>
          ))}
          <div className="np-footer__social">
            {site.social.youtube ? (
              <a href={site.social.youtube} target="_blank" rel="noreferrer" aria-label="YouTube">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/media/yt.svg" alt="" loading="lazy" decoding="async" />
              </a>
            ) : null}
            <a href={telegramUrl} target="_blank" rel="noreferrer" aria-label="Telegram">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/media/tg.svg" alt="" loading="lazy" decoding="async" />
            </a>
            {instagramUrl ? (
              <a href={instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram">
                <InstagramIcon size={36} />
              </a>
            ) : null}
          </div>
          <Link href="/terms">{t("footer.terms")}</Link>
          <Link href="/privacy">{t("footer.privacy")}</Link>
          <Link href="/requisites">{t("footer.requisites")}</Link>
        </div>
        <div className="np-footer__cta">
          <button type="button" onClick={openLead}>
            {t("cta.ask")}
          </button>
          <a href={telegramUrl} target="_blank" rel="noreferrer">
            {t("cta.tg")}
          </a>
        </div>
      </div>
      <div className="np-footer__bar">
        <div className="np-footer__brand">
          <strong>{t("diseasesSection.brand")}</strong>
          <span className="np-footer__dealer">
            <BadgeCheck size={14} strokeWidth={1.9} aria-hidden />
            <span>{t("footer.dealer")}</span>
          </span>
        </div>
        <span className="np-footer__company">{t("footer.company")}</span>
      </div>
    </footer>
  );
}