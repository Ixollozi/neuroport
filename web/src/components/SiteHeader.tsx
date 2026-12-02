"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useLead } from "@/components/LeadModal";
import { SiteMenu } from "@/components/SiteMenu";
import { useLang } from "@/components/LangProvider";
import type { Locale } from "@/i18n/routing";

export function SiteHeader() {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const { locale, cleanPathname, prepareLocale } = useLang();
  const otherLocale: Locale = locale === "uz" ? "ru" : "uz";
  const brandName = locale === "uz" ? "NeyroPort" : "НейроПорт";
  const { openLead } = useLead();
  const [menuOpen, setMenuOpen] = useState(false);
  const isHome = cleanPathname === "/" || cleanPathname === "";

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const links = [
    { href: "/about", label: t("about") },
    { href: "/about-tlns", label: t("method") },
    { href: "/diseases", label: t("diseases") },
    { href: "/useful", label: t("useful") },
    { href: "/reviews", label: t("reviews") },
    { href: "/faq", label: t("faq") },
  ] as const;

  return (
    <>
      <header className={`np-header${isHome ? " np-header--home" : " np-header--solid"}`}>
        <div className="np-header__inner">
          <Link href="/" className="np-header__logo" aria-label={brandName}>
            <Image
              src="/media/logo.svg"
              alt={brandName}
              width={118}
              height={26}
              priority
            />
          </Link>

          <nav className="np-header__nav" aria-label={tc("menu")}>
            {links.map((item) => (
              <Link key={item.href} href={item.href} className="np-header__link">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="np-header__actions">
            <Link href="/contacts" className="np-header__pill">
              {t("buy")}
            </Link>
            <button type="button" className="np-header__pill np-header__pill--ask" onClick={openLead}>
              {t("ask")}
            </button>
            <Link
              href={cleanPathname}
              locale={otherLocale}
              replace
              scroll={false}
              className="np-header__lang"
              aria-label={otherLocale === "ru" ? "Переключить на русский" : "Oʻzbek tiliga oʻtish"}
              onClick={() => prepareLocale(otherLocale)}
            >
              {otherLocale.toUpperCase()}
            </Link>
            <button
              type="button"
              className="np-header__burger"
              aria-label={tc("menu")}
              onClick={() => setMenuOpen(true)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? <SiteMenu onClose={() => setMenuOpen(false)} /> : null}
    </>
  );
}