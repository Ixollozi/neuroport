"use client";

import { createContext, useContext } from "react";
import type {
  FaqView,
  InstitutionView,
  ReviewView,
} from "@/server/content/get-content";

export type CmsBundle = {
  reviews: ReviewView[];
  institutions: InstitutionView[];
  faq: FaqView[];
};

const Ctx = createContext<CmsBundle | null>(null);

export function CmsContentProvider({
  value,
  children,
}: {
  value: CmsBundle;
  children: React.ReactNode;
}) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCmsContent(): CmsBundle {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCmsContent must be used within CmsContentProvider");
  return v;
}
