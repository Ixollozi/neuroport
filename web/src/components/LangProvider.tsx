"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { NextIntlClientProvider } from "next-intl";
import type { AbstractIntlMessages } from "next-intl";
import { usePathname as useNextPathname } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

const LangContext = createContext<{
  locale: Locale;
  routingLocale: Locale;
  cleanPathname: string;
  prepareLocale: (locale: Locale) => void;
  setLocale: (locale: Locale) => void;
} | null>(null);

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang outside LangProvider");
  return ctx;
}

function stripLocalePrefix(pathname: string | null): string {
  if (!pathname) return "/";
  const stripped = pathname.replace(/^\/(?:ru|uz)(?=\/|$)/, "");
  return stripped || "/";
}

function writeLocaleCookies(next: Locale) {
  document.cookie = `np-lang=${next}; path=/; max-age=31536000; SameSite=Lax`;
  document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000; SameSite=Lax`;
  document.documentElement.lang = next;
}

function LangInner({
  routingLocale,
  activeLocale,
  onOptimisticLocale,
  children,
}: {
  routingLocale: Locale;
  activeLocale: Locale;
  onOptimisticLocale: (next: Locale) => void;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const rawPathname = useNextPathname();
  const cleanPathname = stripLocalePrefix(rawPathname);

  const prepareLocale = useCallback(
    (next: Locale) => {
      writeLocaleCookies(next);
      onOptimisticLocale(next);
    },
    [onOptimisticLocale],
  );

  const setLocale = useCallback(
    (next: Locale) => {
      prepareLocale(next);
      if (next !== routingLocale) {
        router.replace(cleanPathname, { locale: next, scroll: false });
      }
    },
    [cleanPathname, prepareLocale, router, routingLocale],
  );

  return (
    <LangContext.Provider
      value={{
        locale: activeLocale,
        routingLocale,
        cleanPathname,
        prepareLocale,
        setLocale,
      }}
    >
      {children}
    </LangContext.Provider>
  );
}

export function LangProvider({
  routingLocale,
  catalogs,
  children,
}: {
  initial?: Locale;
  routingLocale: Locale;
  catalogs: Record<Locale, AbstractIntlMessages>;
  children: React.ReactNode;
}) {
  const [pending, setPending] = useState<{ from: Locale; to: Locale } | null>(null);
  const activeLocale =
    pending && pending.from === routingLocale ? pending.to : routingLocale;

  const handleOptimisticLocale = useCallback(
    (next: Locale) => {
      setPending(next === routingLocale ? null : { from: routingLocale, to: next });
    },
    [routingLocale],
  );

  return (
    <NextIntlClientProvider
      locale={routingLocale}
      messages={catalogs[activeLocale]}
      timeZone="Asia/Tashkent"
    >
      <LangInner
        routingLocale={routingLocale}
        activeLocale={activeLocale}
        onOptimisticLocale={handleOptimisticLocale}
      >
        {children}
      </LangInner>
    </NextIntlClientProvider>
  );
}
