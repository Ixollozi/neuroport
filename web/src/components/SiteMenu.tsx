"use client";

import { useEffect, type ReactNode } from "react";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useLead } from "@/components/LeadModal";
import { useLang } from "@/components/LangProvider";
import { diseases } from "@/content/site";
import { useSiteSettings } from "@/components/SiteSettingsProvider";

const LEFT = ["insult", "vestibulyarnie-narusheniya", "demieliniziruyushchie-zabolevaniya", "degenerativnye-zabolevaniya"];
const RIGHT = ["sdvg", "dtsp", "insomniya", "rechevye-rasstroystva"];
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

function Social({ children, href, label }: { children: ReactNode; href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label={label}>
      {children}
    </a>
  );
}

export function SiteMenu({ onClose }: { onClose: () => void }) {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const { locale } = useLang();
  const { openLead } = useLead();
  const site = useSiteSettings();
  const bySlug = Object.fromEntries(diseases.map((d) => [d.slug, d]));
  const telegramUrl = resolveTelegramUrl(site.social.telegram);
  const instagramUrl = (site.social as Record<string, string | undefined>).instagram?.trim() || "";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const mainLinks = [
    { href: "/about", label: t("about") },
    { href: "/about-tlns", label: t("method") },
    { href: "/reviews", label: t("reviews") },
    { href: "/useful", label: t("useful") },
    { href: "/rent", label: t("rent") },
    { href: "/institutions", label: t("places") },
    { href: "/faq", label: t("faq") },
    { href: "/news", label: t("newsFull") },
  ] as const;

  return (
    <div className="np-menu" role="dialog" aria-modal="true" aria-label={tc("menu")}>
      <div className="np-menu__sheet">
      <button type="button" className="np-menu__close" onClick={onClose} aria-label={tc("close")}>
        <span />
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/product.webp" alt="" className="np-menu__device" decoding="async" />

      <nav className="np-menu__nav" aria-label={tc("menu")}>
        {mainLinks.map((item) => (
          <Link key={item.href} href={item.href} className="np-menu__link" onClick={onClose}>
            {item.label}
          </Link>
        ))}
        <Link href="/diseases" className="np-menu__diseases-one" onClick={onClose}>
          {t("diseases")}
        </Link>
      </nav>

      <div className="np-menu__side">
        <a href={`mailto:${site.email}`} className="np-menu__email">
          {site.email}
        </a>
        {site.phones.map((phone) => (
          <a key={phone} href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="np-menu__phone">
            {phone}
          </a>
        ))}
        <button
          type="button"
          className="np-menu__ask"
          onClick={() => {
            onClose();
            openLead();
          }}
        >
          {t("ask")}
        </button>
        <div className="np-menu__socials">
          {site.social.youtube ? (
            <Social href={site.social.youtube} label="YouTube">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/media/menu-yt.svg" alt="" />
            </Social>
          ) : null}
          <Social href={telegramUrl} label="Telegram">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/menu-tg.svg" alt="" />
          </Social>
          {instagramUrl ? (
            <Social href={instagramUrl} label="Instagram">
              <InstagramIcon size={42} />
            </Social>
          ) : null}
        </div>
      </div>

      <div className="np-menu__diseases">
        {[LEFT, RIGHT].map((col) => (
          <div key={col[0]}>
            {col.map((slug) => {
              const d = bySlug[slug];
              if (!d) return null;
              return (
                <Link key={slug} href={d.href} className="np-menu__disease-link" onClick={onClose}>
                  {d[locale].title}
                </Link>
              );
            })}
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}
