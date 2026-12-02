import {
  clientReviews as fallbackClients,
  doctorReviews as fallbackDoctors,
  faqItems as fallbackFaq,
  institutions as fallbackInstitutions,
  newsSeed as fallbackNews,
} from "@/content/site";
import { prisma } from "@/server/db";
import { runWithDbFallback } from "@/server/db/resilient-cache";

export type NewsView = {
  slug: string;
  date: string;
  title: { ru: string; uz: string };
  excerpt: { ru: string; uz: string };
  body: { ru: string; uz: string };
  published: boolean;
  source: "db" | "fallback";
};

export type FaqView = {
  id: string;
  sortOrder: number;
  q: { ru: string; uz: string };
  a: { ru: string; uz: string };
  published: boolean;
};

export type ReviewView = {
  id: string;
  kind: "doctor" | "client";
  sortOrder: number;
  photoKey: string;
  name: { ru: string; uz: string };
  role: { ru: string; uz: string };
  topic: { ru: string; uz: string };
  text: { ru: string; uz: string };
  published: boolean;
};

export type InstitutionView = {
  slug: string;
  sortOrder: number;
  city: { ru: string; uz: string };
  name: { ru: string; uz: string };
  published: boolean;
};

function fallbackNewsList(): NewsView[] {
  return fallbackNews.map((n) => ({
    slug: n.slug,
    date: n.date,
    title: n.title,
    excerpt: n.excerpt,
    body: { ru: "", uz: "" },
    published: true,
    source: "fallback" as const,
  }));
}

export async function getNews(opts?: { includeDrafts?: boolean }): Promise<NewsView[]> {
  const includeDrafts = !!opts?.includeDrafts;
  return runWithDbFallback(
    `news:${includeDrafts ? "all" : "pub"}`,
    async () => {
      const rows = await prisma.newsPost.findMany({
        where: includeDrafts ? undefined : { published: true },
        orderBy: { date: "desc" },
      });
      if (!rows.length) return fallbackNewsList();
      return rows.map((r) => ({
        slug: r.slug,
        date: r.date.toISOString().slice(0, 10),
        title: { ru: r.titleRu, uz: r.titleUz },
        excerpt: { ru: r.excerptRu, uz: r.excerptUz },
        body: { ru: r.bodyRu, uz: r.bodyUz },
        published: r.published,
        source: "db" as const,
      }));
    },
    fallbackNewsList,
    { fresh: includeDrafts },
  );
}

export async function getNewsBySlug(slug: string): Promise<NewsView | null> {
  const all = await getNews({ includeDrafts: false });
  return all.find((n) => n.slug === slug) ?? null;
}

function fallbackFaqList(): FaqView[] {
  return fallbackFaq.map((f, i) => ({
    id: `fallback-${i}`,
    sortOrder: i,
    q: f.q,
    a: f.a,
    published: true,
  }));
}

export async function getFaq(opts?: { includeDrafts?: boolean }): Promise<FaqView[]> {
  const includeDrafts = !!opts?.includeDrafts;
  return runWithDbFallback(
    `faq:${includeDrafts ? "all" : "pub"}`,
    async () => {
      const rows = await prisma.faqItem.findMany({
        where: includeDrafts ? undefined : { published: true },
        orderBy: { sortOrder: "asc" },
      });
      if (!rows.length) return fallbackFaqList();
      return rows.map((r) => ({
        id: r.id,
        sortOrder: r.sortOrder,
        q: { ru: r.qRu, uz: r.qUz },
        a: { ru: r.aRu, uz: r.aUz },
        published: r.published,
      }));
    },
    fallbackFaqList,
    { fresh: includeDrafts },
  );
}

function fallbackReviewsList(kind?: "doctor" | "client"): ReviewView[] {
  const doctors: ReviewView[] = fallbackDoctors.map((r, i) => ({
    id: r.id,
    kind: "doctor" as const,
    sortOrder: i,
    photoKey: r.id,
    name: r.name,
    role: r.role,
    topic: { ru: "", uz: "" },
    text: r.text,
    published: true,
  }));
  const clients: ReviewView[] = fallbackClients.map((r, i) => ({
    id: r.id,
    kind: "client" as const,
    sortOrder: i,
    photoKey: r.id,
    name: r.name,
    role: { ru: "", uz: "" },
    topic: r.topic,
    text: r.text,
    published: true,
  }));
  const all = [...doctors, ...clients];
  return kind ? all.filter((r) => r.kind === kind) : all;
}

export async function getReviews(opts?: {
  kind?: "doctor" | "client";
  includeDrafts?: boolean;
}): Promise<ReviewView[]> {
  const includeDrafts = !!opts?.includeDrafts;
  const kind = opts?.kind;
  return runWithDbFallback(
    `reviews:${includeDrafts ? "all" : "pub"}:${kind ?? "both"}`,
    async () => {
      const rows = await prisma.review.findMany({
        where: {
          ...(includeDrafts ? {} : { published: true }),
          ...(kind ? { kind } : {}),
        },
        orderBy: [{ kind: "asc" }, { sortOrder: "asc" }],
      });
      if (!rows.length) return fallbackReviewsList(kind);
      return rows.map((r) => ({
        id: r.id,
        kind: r.kind,
        sortOrder: r.sortOrder,
        photoKey: r.photoKey || r.id,
        name: { ru: r.nameRu, uz: r.nameUz },
        role: { ru: r.roleRu, uz: r.roleUz },
        topic: { ru: r.topicRu, uz: r.topicUz },
        text: { ru: r.textRu, uz: r.textUz },
        published: r.published,
      }));
    },
    () => fallbackReviewsList(kind),
    { fresh: includeDrafts },
  );
}

function fallbackInstitutionsList(): InstitutionView[] {
  return fallbackInstitutions.map((i, idx) => ({
    slug: i.slug,
    sortOrder: idx,
    city: i.city,
    name: i.name,
    published: true,
  }));
}

export async function getInstitutions(opts?: {
  includeDrafts?: boolean;
}): Promise<InstitutionView[]> {
  const includeDrafts = !!opts?.includeDrafts;
  return runWithDbFallback(
    `institutions:${includeDrafts ? "all" : "pub"}`,
    async () => {
      const rows = await prisma.institution.findMany({
        where: includeDrafts ? undefined : { published: true },
        orderBy: { sortOrder: "asc" },
      });
      if (!rows.length) return fallbackInstitutionsList();
      return rows.map((r) => ({
        slug: r.slug,
        sortOrder: r.sortOrder,
        city: { ru: r.cityRu, uz: r.cityUz },
        name: { ru: r.nameRu, uz: r.nameUz },
        published: r.published,
      }));
    },
    fallbackInstitutionsList,
    { fresh: includeDrafts },
  );
}
