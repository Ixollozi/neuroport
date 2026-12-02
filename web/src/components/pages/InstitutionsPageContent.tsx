import { getLocale, getTranslations } from "next-intl/server";
import { PageHero } from "@/components/PageHero";
import { AskCta } from "@/components/AskCta";
import { getInstitutions } from "@/server/content/get-content";
import { getSiteSettings } from "@/server/settings/get-site-settings";
import type { Locale } from "@/i18n/routing";

const PRIMARY_UZ_PHONE = "+998 90 952 29 99";

export async function InstitutionsPageContent() {
  const tNav = await getTranslations("nav");
  const t = await getTranslations("institutions");
  const locale = (await getLocale()) as Locale;
  const [institutions, site] = await Promise.all([
    getInstitutions(),
    getSiteSettings(),
  ]);
  const uzPoints = t.raw("uzPoints") as string[];
  const phones = site.phones.length ? site.phones : [PRIMARY_UZ_PHONE];
  const hasPrimaryPhone = phones.some(
    (p) => p.replace(/[^\d+]/g, "") === PRIMARY_UZ_PHONE.replace(/[^\d+]/g, ""),
  );
  const displayPhones = hasPrimaryPhone ? phones : [PRIMARY_UZ_PHONE, ...phones];

  return (
    <>
      <PageHero
        eyebrow={t("eyebrow")}
        title={tNav("places")}
        subtitle={t("subtitle")}
      />

      <section className="bg-[#ececea] py-12 sm:py-16">
        <div className="container-np grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6 rounded-[24px] border border-[var(--line)] bg-white p-7 sm:p-9">
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
              {t("uzBadge")}
            </p>
            <h2 className="text-2xl font-medium leading-tight text-[#212429] sm:text-[28px]">
              {t("uzTitle")}
            </h2>
            <p className="text-base leading-relaxed text-[var(--muted)]">
              {t("uzBody")}
            </p>
            <ul className="space-y-2.5 text-sm leading-relaxed text-[#212429]">
              {uzPoints.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <span
                    aria-hidden
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--line)] pt-5 text-base font-medium text-[#212429]">
              {displayPhones.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                  className="hover:text-[var(--accent)]"
                >
                  {phone}
                </a>
              ))}
              <a
                href={`mailto:${site.email}`}
                className="text-sm font-normal text-[var(--muted)] hover:text-[var(--accent)]"
              >
                {site.email}
              </a>
            </div>
          </div>
          <AskCta />
        </div>
      </section>

      <section className="bg-white py-12 sm:py-16">
        <div className="container-np">
          <div className="mb-8 max-w-3xl">
            <p className="eyebrow">{t("rfEyebrow")}</p>
            <h2 className="text-2xl font-medium leading-tight text-[#212429] sm:text-3xl">
              {t("rfTitle")}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
              {t("rfNote")}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {institutions.map((item) => (
              <article key={item.slug} className="rounded-[22px] bg-[#f4f3f0] p-6">
                <p className="mb-2 text-[11px] uppercase tracking-[0.1em] text-[var(--accent)]">
                  {item.city[locale]}
                </p>
                <h3 className="text-base font-medium leading-snug text-[#212429]">
                  {item.name[locale]}
                </h3>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
