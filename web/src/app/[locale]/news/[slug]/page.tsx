import { notFound } from "next/navigation";
import { setRequestLocale, getLocale } from "next-intl/server";
import { PageHero } from "@/components/PageHero";
import { getNews, getNewsBySlug } from "@/server/content/get-content";
import type { Locale } from "@/i18n/routing";

export async function generateStaticParams() {
  const posts = await getNews({ includeDrafts: true });
  return ["uz", "ru"].flatMap((locale) =>
    posts.map((post) => ({ locale, slug: post.slug })),
  );
}

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: loc, slug } = await params;
  setRequestLocale(loc);
  const post = await getNewsBySlug(slug);
  if (!post) notFound();
  const locale = (await getLocale()) as Locale;
  const body = post.body[locale] || post.excerpt[locale];

  return (
    <>
      <PageHero eyebrow={post.date} title={post.title[locale]} />
      <section className="py-12 sm:py-16">
        <div className="container-np max-w-3xl rounded-[24px] border border-[var(--line)] bg-white p-7 leading-relaxed whitespace-pre-wrap">
          <p>{body}</p>
        </div>
      </section>
    </>
  );
}
