"use client";

import type { ReactNode } from "react";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useLead } from "@/components/LeadModal";
import { useLang } from "@/components/LangProvider";
import { diseases } from "@/content/site";

const MENU_EMAIL = "office@neyroport.ru";
const MENU_PHONES = ["8(800)101-34-60", "+7(911)920-17-54"];

const LEFT = ["insult", "vestibulyarnie-narusheniya", "demieliniziruyushchie-zabolevaniya", "degenerativnye-zabolevaniya"];
const RIGHT = ["sdvg", "dtsp", "insomniya", "rechevye-rasstroystva"];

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
  const bySlug = Object.fromEntries(diseases.map((d) => [d.slug, d]));

  const mainLinks = [
    { href: "/about", label: t("about") },
    { href: "/about-tlns", label: t("method") },
    { href: "/reviews", label: t("reviews") },
    { href: "/useful", label: t("useful") },
    { href: "/rent", label: t("rent") },
    { href: "/institutions", label: t("places") },
    { href: "/faq", label: t("faq") },
    { href: "/news", label: locale === "ru" ? "Новости и публикации" : t("news") },
  ] as const;

  return (
    <div className="np-menu" role="dialog" aria-modal="true" aria-label={tc("menu")}>
      <div className="np-menu__sheet">
      <button type="button" className="np-menu__close" onClick={onClose} aria-label="Close">
        <span />
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/product.png" alt="" className="np-menu__device" />

      <nav className="np-menu__nav" aria-label="Menu">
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
        <a href={`mailto:${MENU_EMAIL}`} className="np-menu__email">
          {MENU_EMAIL}
        </a>
        {MENU_PHONES.map((phone) => (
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
          <Social href="https://www.youtube.com/channel/UC4FEf5GFR-yHWuHOr5FGR3Q" label="YouTube">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/menu-yt.svg" alt="" />
          </Social>
          <Social href="https://vk.com/neyroport" label="VK">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/menu-vk.svg" alt="" />
          </Social>
          <Social href="https://t.me/neyroport" label="Telegram">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/menu-tg.svg" alt="" />
          </Social>
          <Social href="https://max.ru/u/f9LHodD0cOJyqdX6q61gzwFpXqRI-FRHv9XQ7qaR4pCbtw2SecrWB0Ja7Pg" label="MAX">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/menu-max.png" alt="" />
          </Social>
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
