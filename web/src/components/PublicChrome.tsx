"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LeadProvider } from "@/components/LeadModal";
import { FitStage } from "@/components/FitStage";
import { SiteSettingsProvider } from "@/components/SiteSettingsProvider";
import { CmsContentProvider, type CmsBundle } from "@/components/CmsContentProvider";
import type { SiteSettingsView } from "@/server/settings/get-site-settings";

export function PublicChrome({
  settings,
  cms,
  children,
}: {
  settings: SiteSettingsView;
  cms: CmsBundle;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || "";
  const isAdmin = /^\/(?:(?:ru|uz)\/)?admin(?:\/|$)/.test(pathname);

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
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
  );
}
