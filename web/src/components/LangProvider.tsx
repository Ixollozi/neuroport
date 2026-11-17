"use client";

import { createContext, useContext, useState } from "react";
import { NextIntlClientProvider } from "next-intl";
import type { AbstractIntlMessages } from "next-intl";
import type { Locale } from "@/i18n/routing";

const LangContext = createContext<{
  locale: Locale;
  setLocale: (locale: Locale) => void;
} | null>(null);

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang outside LangProvider");
  return ctx;
}

export function LangProvider({
  initial,
  routingLocale,
  catalogs,
  children,
}: {
  initial: Locale;
  routingLocale: Locale;
  catalogs: Record<Locale, AbstractIntlMessages>;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initial);

  const setLocale = (next: Locale) => {
    document.cookie = `np-lang=${next}; path=/; max-age=31536000; SameSite=Lax`;
    setLocaleState(next);
  };

  return (
    <LangContext.Provider value={{ locale, setLocale }}>
      <NextIntlClientProvider locale={routingLocale} messages={catalogs[locale]}>
        {children}
      </NextIntlClientProvider>
    </LangContext.Provider>
  );
}
