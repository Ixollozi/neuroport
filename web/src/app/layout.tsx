import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SITE_URL } from "@/content/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "НейроПорт Узбекистан",
  openGraph: {
    type: "website",
    siteName: "НейроПорт Узбекистан",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
