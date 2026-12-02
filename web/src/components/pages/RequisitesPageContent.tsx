import { getLocale } from "next-intl/server";
import { PageHero } from "@/components/PageHero";
import { CERT_UZ_URL } from "@/content/site";

type Locale = "ru" | "uz";
type Row = { label: string; value: string; href?: string };
type Block = { title: string; note?: string; rows: Row[] };

const COPY: Record<Locale, { title: string; subtitle: string; blocks: Block[] }> = {
  ru: {
    title: "Реквизиты",
    subtitle: "Официальный дилер в Узбекистане и производитель оборудования.",
    blocks: [
      {
        title: "Официальный дилер в Республике Узбекистан",
        rows: [
          { label: "Сайт", value: "neyroport.uz", href: "https://neyroport.uz" },
          { label: "Город", value: "г. Ташкент, Республика Узбекистан" },
          { label: "Телефон", value: "+998 90 952 29 99", href: "tel:+998909522999" },
          { label: "Телефон", value: "+998 90 914 34 42", href: "tel:+998909143442" },
          { label: "Email", value: "office@neyroport.uz", href: "mailto:office@neyroport.uz" },
        ],
        note: "Наименование юридического лица, ИНН, банковские реквизиты и расчётный счёт в Республике Узбекистан предоставляются по запросу при оформлении договора или счёта. Напишите на office@neyroport.uz или позвоните по телефонам выше.",
      },
      {
        title: "Производитель оборудования",
        rows: [
          { label: "Наименование", value: "ООО «Медицинские технологии будущего»" },
          { label: "Город", value: "г. Санкт-Петербург" },
          { label: "Изделие", value: "прибор «НейроПорт» (транслингвальная нейростимуляция)" },
          {
            label: "РУ Республики Узбекистан",
            value: "№ TT/X 08991/11/25 от 28.11.2025",
            href: CERT_UZ_URL,
          },
          { label: "РУ Российской Федерации", value: "№ РЗН 2020/12347" },
        ],
        note: "Покупка, аренда, доставка и сервис в Республике Узбекистан осуществляются через официального дилера.",
      },
    ],
  },
  uz: {
    title: "Rekvizitlar",
    subtitle: "Oʻzbekistondagi rasmiy diler va uskuna ishlab chiqaruvchi.",
    blocks: [
      {
        title: "Oʻzbekiston Respublikasidagi rasmiy diler",
        rows: [
          { label: "Sayt", value: "neyroport.uz", href: "https://neyroport.uz" },
          { label: "Shahar", value: "Toshkent sh., Oʻzbekiston Respublikasi" },
          { label: "Telefon", value: "+998 90 952 29 99", href: "tel:+998909522999" },
          { label: "Telefon", value: "+998 90 914 34 42", href: "tel:+998909143442" },
          { label: "Email", value: "office@neyroport.uz", href: "mailto:office@neyroport.uz" },
        ],
        note: "Yuridik shaxs nomi, STIR va Oʻzbekiston Respublikasidagi bank rekvizitlari hamda hisob raqami shartnoma yoki hisob-faktura rasmiylashtirilayotganda soʻrov boʻyicha taqdim etiladi. office@neyroport.uz manziliga yozing yoki yuqoridagi telefonlarga qoʻngʻiroq qiling.",
      },
      {
        title: "Uskuna ishlab chiqaruvchi",
        rows: [
          { label: "Nomi", value: "ООО «Медицинские технологии будущего»" },
          { label: "Shahar", value: "Sankt-Peterburg sh." },
          { label: "Mahsulot", value: "«NeyroPort» apparati (translingval neyrostimulyatsiya)" },
          {
            label: "Oʻzbekiston Respublikasi roʻyxatdan oʻtish guvohnomasi",
            value: "№ TT/X 08991/11/25, 28.11.2025",
            href: CERT_UZ_URL,
          },
          { label: "Rossiya Federatsiyasi roʻyxatdan oʻtish guvohnomasi", value: "№ РЗН 2020/12347" },
        ],
        note: "Oʻzbekiston Respublikasida xarid, ijara, yetkazib berish va servis rasmiy diler orqali amalga oshiriladi.",
      },
    ],
  },
};

export async function RequisitesPageContent() {
  const locale = ((await getLocale()) === "uz" ? "uz" : "ru") as Locale;
  const copy = COPY[locale];

  return (
    <>
      <PageHero title={copy.title} subtitle={copy.subtitle} />
      <section className="bg-[#ececea] py-12 sm:pb-20">
        <div className="container-np grid max-w-5xl gap-6 md:grid-cols-2">
          {copy.blocks.map((block) => (
            <article
              key={block.title}
              className="rounded-[24px] border border-[var(--line)] bg-white p-7 text-sm leading-relaxed text-[var(--foreground)]/90"
            >
              <h2 className="mb-4 text-lg font-medium text-[var(--foreground)]">{block.title}</h2>
              <dl className="space-y-3">
                {block.rows.map((row) => (
                  <div key={`${row.label}-${row.value}`}>
                    <dt className="text-xs uppercase tracking-wide text-[var(--muted)]">{row.label}</dt>
                    <dd className="mt-0.5">
                      {row.href ? (
                        <a
                          href={row.href}
                          className="underline"
                          {...(row.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                        >
                          {row.value}
                        </a>
                      ) : (
                        row.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
              {block.note ? <p className="mt-5 text-[var(--muted)]">{block.note}</p> : null}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
