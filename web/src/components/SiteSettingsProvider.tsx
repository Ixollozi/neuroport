"use client";

import { createContext, useContext } from "react";
import type { SiteSettingsView } from "@/server/settings/get-site-settings";

const Ctx = createContext<SiteSettingsView | null>(null);

export function SiteSettingsProvider({
  value,
  children,
}: {
  value: SiteSettingsView;
  children: React.ReactNode;
}) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSiteSettings(): SiteSettingsView {
  const v = useContext(Ctx);
  if (!v) {
    throw new Error("useSiteSettings must be used within SiteSettingsProvider");
  }
  return v;
}
