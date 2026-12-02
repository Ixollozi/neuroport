"use client";

import { useRef, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  AudioLines,
  Brain,
  Clock,
  Feather,
  HeartPulse,
  Home,
  MessageSquareText,
  Moon,
  ShieldCheck,
  SlidersHorizontal,
  Wallet,
  Wind,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useLang } from "@/components/LangProvider";
import { Link } from "@/i18n/navigation";
import { useLead } from "@/components/LeadModal";
import { useSiteSettings } from "@/components/SiteSettingsProvider";
import { useCmsContent } from "@/components/CmsContentProvider";
import { CERT_UZ_URL, INSTITUTIONS_NOTE, diseases } from "@/content/site";

function formatPriceFrom(raw: string, locale: string) {
  const digits = raw.replace(/[^\d]/g, "");
  const num = Number(digits);
  if (Number.isFinite(num) && num >= 1_000_000 && num % 100_000 === 0) {
    const mln = (num / 1_000_000).toFixed(num % 1_000_000 === 0 ? 0 : 1).replace(".", ",");
    if (locale === "uz") return `${mln} mln soʻm dan`;
    return `от ${mln} млн сум`;
  }
  const spaced = (digits || raw).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  if (locale === "uz") return `${spaced} soʻm dan`;
  return `от ${spaced} сум`;
}

export function RehabBlock() {
  const t = useTranslations();
  const { locale } = useLang();
  const rows = diseases.slice(0, 6);

  return (
    <section className="np-block" id="next" aria-label={t("diseasesSection.title")}>
      <div className="np-block__inner np-rehab">
        <div className="np-rehab__device">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/rehab-device.webp" alt="" loading="lazy" decoding="async" />
        </div>
        <div>
          <p className="np-kicker np-kicker--name">{t("diseasesSection.brand")}</p>
          <h2 className="np-h2">{t("diseasesSection.title")}</h2>
          <ul className="np-rehab__list">
            {rows.map((d) => (
              <li key={d.slug}>
                <Link href={d.href}>
                  <span>{d[locale].title}</span>
                  <span aria-hidden>→</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/diseases" className="np-pill np-pill--dark">
            {t("diseasesSection.all")}
          </Link>
        </div>
      </div>
    </section>
  );
}

const UZ_CERT_NO = "№ TT/X 08991/11/25";
const UZ_CERT = {
  ru: {
    label: "Регистрационное удостоверение РУз",
    note: "НейроПорт зарегистрирован в Республике Узбекистан (удостоверение от 28.11.2025) и прошёл клинические испытания.",
  },
  uz: {
    label: "Oʻzbekiston roʻyxatdan oʻtish guvohnomasi",
    note: "NeyroPort Oʻzbekiston Respublikasida roʻyxatdan oʻtgan (guvohnoma 28.11.2025) va klinik sinovlardan oʻtgan.",
  },
} as const;

export function BentoBlock() {
  const t = useTranslations("product");
  const { locale } = useLang();
  const settings = useSiteSettings();
  const priceSum = formatPriceFrom(settings.priceFrom, locale);

  return (
    <section className="np-block np-block--bento" aria-label={t("unique")}>
      <div className="np-block__inner">
        <p className="np-kicker np-kicker--center">{t("method")}</p>
        <h2 className="np-h2 np-h2--center">{t("unique")}</h2>
        <div className="np-bento">
          <div className="np-bento__col">
            <article className="np-card np-bento__train">
              <h3>{t("train")}</h3>
              <p className="np-muted np-bento__lines">
                {t("course")
                  .split("·")
                  .map((line) => line.trim())
                  .filter(Boolean)
                  .map((line) => (
                    <span key={line}>{line}</span>
                  ))}
              </p>
              <p className="np-bento__badge">{t("courseBadge")}</p>
            </article>
            <article className="np-card np-bento__price">
              <h3>{t("priceLabel")}</h3>
              <p className="np-muted">{t("priceNote")}</p>
              <p className="np-bento__sum">{priceSum}</p>
            </article>
          </div>
          <div className="np-bento__col">
            <article className="np-card np-bento__ages">
              <h3>{t("ages")}</h3>
              <p className="np-muted">{t("agesText")}</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="np-bento__plates" src="/media/plates.png" alt="" loading="lazy" decoding="async" />
            </article>
            <article className="np-card np-bento__feel">
              <h3>{t("feelings")}</h3>
              <p className="np-muted">{t("feelingsText")}</p>
            </article>
          </div>
          <article className="np-card np-bento__cert">
            <h3>
              {UZ_CERT[locale === "uz" ? "uz" : "ru"].label}
              <br />
              <a href={CERT_UZ_URL} target="_blank" rel="noreferrer">
                {UZ_CERT_NO} →
              </a>
            </h3>
            <p className="np-muted">{UZ_CERT[locale === "uz" ? "uz" : "ru"].note}</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/splash-cert.webp" alt="" loading="lazy" decoding="async" />
          </article>
        </div>
      </div>
    </section>
  );
}

export function RestoreBlock() {
  const t = useTranslations("restore");
  const items = t.raw("items") as string[];

  return (
    <section className="np-block np-block--white" aria-label={t("eyebrow")}>
      <div className="np-block__inner np-restore">
        <div>
          <p className="np-kicker">{t("eyebrow")}</p>
          <ul className="np-restore__list">
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="np-restore__photos" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/restore-a.jpg" alt="" loading="lazy" decoding="async" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/restore-b.jpg" alt="" loading="lazy" decoding="async" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/restore-icon.svg" alt="" loading="lazy" decoding="async" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/restore-c.jpg" alt="" loading="lazy" decoding="async" />
        </div>
      </div>
    </section>
  );
}

type BenefitItem = {
  lead: string;
  rest: string;
};

type BenefitHighlight = {
  value: string;
  label: string;
};

const EFFECT_ICONS = [
  MessageSquareText,
  AudioLines,
  Activity,
  Wind,
  Moon,
  HeartPulse,
  Brain,
];

const REASON_ICONS = [
  Home,
  Feather,
  ShieldCheck,
  SlidersHorizontal,
  Clock,
  Wallet,
];

export function ParentsBenefitsBlock() {
  const t = useTranslations("benefits");
  const tCta = useTranslations("cta");
  const { openLead } = useLead();
  const effects = t.raw("effects") as BenefitItem[];
  const highlights = t.raw("highlights") as BenefitHighlight[];
  const reasons = t.raw("reasons") as BenefitItem[];
  const gridRef = useRef<HTMLDivElement>(null);
  const [activeCard, setActiveCard] = useState(0);

  const handleGridScroll = () => {
    const el = gridRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) return;
    const next = el.scrollLeft >= maxScroll * 0.5 ? 1 : 0;
    setActiveCard((prev) => (prev === next ? prev : next));
  };

  const scrollToCard = (index: number) => {
    const el = gridRef.current;
    if (!el) return;
    const cards = el.querySelectorAll<HTMLElement>(".np-benefits__card");
    const target = cards[index];
    if (!target) return;
    const padLeft = parseFloat(getComputedStyle(el).paddingLeft || "0") || 0;
    el.scrollTo({
      left: index === 0 ? 0 : Math.max(0, target.offsetLeft - padLeft),
      behavior: "smooth",
    });
    setActiveCard(index);
  };

  return (
    <section className="np-block np-block--white np-block--benefits" aria-label={t("title")}>
      <div className="np-block__inner np-benefits">
        <div className="np-benefits__head">
          <p className="np-kicker">{t("eyebrow")}</p>
          <h2 className="np-h2">{t("title")}</h2>
        </div>
        <div
          ref={gridRef}
          className="np-benefits__grid"
          onScroll={handleGridScroll}
        >
          <article className="np-benefits__card np-benefits__card--effects">
            <div className="np-benefits__card-head">
              <span className="np-benefits__eyebrow np-benefits__eyebrow--light">
                {t("effectsEyebrow")}
              </span>
              <h3 className="np-benefits__title np-benefits__title--light">
                {t("effectsTitle")}
              </h3>
            </div>
            <ul className="np-benefits__bento">
              {effects.map((item, idx) => {
                const Icon = EFFECT_ICONS[idx % EFFECT_ICONS.length];
                const isWide = idx === effects.length - 1;
                return (
                  <li
                    key={item.lead}
                    className={
                      isWide
                        ? "np-benefits__tile np-benefits__tile--wide"
                        : "np-benefits__tile"
                    }
                  >
                    <span className="np-benefits__icon np-benefits__icon--light" aria-hidden>
                      <Icon size={16} strokeWidth={1.85} />
                    </span>
                    <p className="np-benefits__copy np-benefits__copy--light">
                      <strong>{item.lead}</strong>
                      <span>{item.rest}</span>
                    </p>
                  </li>
                );
              })}
            </ul>
            <div className="np-benefits__facts" aria-label={t("effectsEyebrow")}>
              {highlights.map((h) => (
                <div key={h.value} className="np-benefits__fact">
                  <span className="np-benefits__fact-val">{h.value}</span>
                  <span className="np-benefits__fact-lbl">{h.label}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="np-benefits__card np-benefits__card--reasons">
            <div className="np-benefits__card-head">
              <span className="np-benefits__eyebrow np-benefits__eyebrow--dark">
                {t("whyEyebrow")}
              </span>
              <h3 className="np-benefits__title np-benefits__title--dark">
                {t("whyTitle")}
              </h3>
            </div>
            <ul className="np-benefits__reasons">
              {reasons.map((item, idx) => {
                const Icon = REASON_ICONS[idx % REASON_ICONS.length];
                return (
                  <li key={item.lead} className="np-benefits__reason">
                    <span className="np-benefits__icon np-benefits__icon--dark" aria-hidden>
                      <Icon size={17} strokeWidth={1.8} />
                    </span>
                    <p className="np-benefits__copy np-benefits__copy--dark">
                      <strong>{item.lead}</strong>
                      <span>{item.rest}</span>
                    </p>
                  </li>
                );
              })}
            </ul>
            <div className="np-benefits__footer">
              <button type="button" className="np-pill np-benefits__cta" onClick={openLead}>
                <span>{tCta("ask")}</span>
                <ArrowUpRight size={16} strokeWidth={2} aria-hidden />
              </button>
            </div>
          </article>
        </div>
        <div className="np-benefits__dots" role="tablist" aria-label={t("title")}>
          {[t("effectsEyebrow"), t("whyEyebrow")].map((label, idx) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={activeCard === idx}
              aria-label={label}
              className={
                activeCard === idx
                  ? "np-benefits__dot is-active"
                  : "np-benefits__dot"
              }
              onClick={() => scrollToCard(idx)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export function DevicesBlock() {
  const t = useTranslations("devices");
  const { openLead } = useLead();

  return (
    <section className="np-block" aria-label={t("plus")}>
      <div className="np-block__inner np-devices">
        <button type="button" className="np-device np-device--plus" onClick={openLead}>
          <div className="np-device__head">
            <p className="np-kicker">{t("plus")}</p>
            <h2 className="np-h2">{t("plusDesc")}</h2>
            <span className="np-device__price">{t("plusPrice")}</span>
          </div>
          <span className="np-device__more">{t("more")} →</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/device-plus.webp" alt="" loading="lazy" decoding="async" />
        </button>
        <button type="button" className="np-device np-device--base" onClick={openLead}>
          <div className="np-device__head">
            <p className="np-kicker">{t("base")}</p>
            <h2 className="np-h2">{t("baseDesc")}</h2>
            <span className="np-device__price">{t("basePrice")}</span>
          </div>
          <span className="np-device__more">{t("more")} →</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/device-base.webp" alt="" loading="lazy" decoding="async" />
        </button>
      </div>
    </section>
  );
}

export function ReviewsBlock() {
  const t = useTranslations("reviews");
  const { locale } = useLang();
  const { reviews } = useCmsContent();
  const [tab, setTab] = useState<"doctors" | "clients">("doctors");
  const [start, setStart] = useState(0);
  const photos: Record<string, string> = {
    guzenko: "/media/avatar-1.png",
    novikov: "/media/avatar-2.png",
    serova: "/media/avatar-3.png",
    valiullina: "/media/avatar-4.jpg",
    natalya: "/media/avatar-client.png",
    anna: "/media/avatar-5.jpg",
    evgeniya: "/media/avatar-5.jpg",
  };
  const list = reviews.filter((r) =>
    tab === "doctors" ? r.kind === "doctor" : r.kind === "client",
  );
  const safeList = list.length ? list : reviews;
  const visible = [0, 1, 2].map((i) => safeList[(start + i) % safeList.length]).filter(Boolean);

  return (
    <section className="np-block" aria-label={t("title")}>
      <div className="np-block__inner">
        <div className="np-reviews-head">
          <div>
            <p className="np-kicker">{t("eyebrow")}</p>
            <h2 className="np-h2">{t("title")}</h2>
          </div>
          <div className="np-reviews-head__tabs">
            <button
              type="button"
              className={tab === "doctors" ? "is-on" : ""}
              onClick={() => {
                setTab("doctors");
                setStart(0);
              }}
            >
              {t("doctors")}
            </button>
            <button
              type="button"
              className={tab === "clients" ? "is-on" : ""}
              onClick={() => {
                setTab("clients");
                setStart(0);
              }}
            >
              {t("clients")}
            </button>
          </div>
          <div className="np-reviews-head__nav">
            <Link href="/reviews" className="np-pill np-pill--dark">
              {t("all")}
            </Link>
            <button
              type="button"
              aria-label="prev"
              onClick={() =>
                setStart((s) => (s + safeList.length - 1) % Math.max(1, safeList.length))
              }
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="next"
              onClick={() => setStart((s) => (s + 1) % Math.max(1, safeList.length))}
            >
              ›
            </button>
          </div>
        </div>
        <div className="np-review-grid">
          {visible.map((item) => (
            <article key={item.id} className="np-card np-review">
              <div className="np-review__who">
                {photos[item.photoKey] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="np-review__avatar" src={photos[item.photoKey]} alt="" loading="lazy" decoding="async" />
                ) : null}
                <h3>{item.name[locale]}</h3>
              </div>
              <p className="np-review__mark" aria-hidden>
                “
              </p>
              <p>{item.text[locale]}</p>
              <p className="np-muted">
                {item.kind === "doctor" ? item.role[locale] : item.topic[locale]}
              </p>
            </article>
          ))}
        </div>
        <Link href="/reviews" className="np-pill np-pill--dark np-mobile-all">
          {t("all")}
        </Link>
      </div>
    </section>
  );
}

export function StatsBlock() {
  const t = useTranslations("stats");
  const rows = [
    { n: "78", file: "splash-78.webp", num: "stat-num-78.svg", label: t("pos") },
    { n: "22", file: "splash-22.webp", num: "stat-num-22.svg", label: t("weak") },
    { n: "0", file: "splash-0.webp", num: "stat-num-0.svg", label: t("neg") },
  ];

  return (
    <section className="np-block np-block--white np-stats-sec" aria-label={t("title")}>
      <div className="np-stats__track">
        <div className="np-stats__lead" aria-hidden />
        <div className="np-stats__copy">
          <h2 className="np-h2">{t("title")}</h2>
          <p className="np-muted">{t("subtitle")}</p>
        </div>
        <div className="np-stats__rows">
          {rows.map((row) => (
            <div key={row.n} className="np-stats__row">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="np-stats__splash" src={`/media/${row.file}`} alt="" loading="lazy" decoding="async" />
              <div className="np-stats__figwrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="np-stats__fig" src={`/media/${row.num}`} alt={`${row.n}%`} loading="lazy" decoding="async" />
                <p className="np-stats__label">{row.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PlacesBlock() {
  const t = useTranslations("places");
  const { locale } = useLang();
  const { institutions } = useCmsContent();
  const [start, setStart] = useState(0);
  const len = Math.max(1, institutions.length);
  const visible = [0, 1, 2]
    .map((i) => institutions[(start + i) % len])
    .filter(Boolean);

  return (
    <section className="np-block" aria-label={t("title")}>
      <div className="np-block__inner">
        <div className="np-reviews-head">
          <div>
            <p className="np-kicker">{t("eyebrow")}</p>
            <h2 className="np-h2">{t("title")}</h2>
          </div>
          <div />
          <div className="np-reviews-head__nav">
            <Link href="/institutions" className="np-pill np-pill--dark">
              {t("all")}
            </Link>
            <button
              type="button"
              aria-label="prev"
              onClick={() => setStart((s) => (s + len - 1) % len)}
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="next"
              onClick={() => setStart((s) => (s + 1) % len)}
            >
              ›
            </button>
          </div>
        </div>
        {visible.length ? (
          <p style={{ margin: "0 0 16px", fontSize: 14, color: "var(--muted)" }}>
            {INSTITUTIONS_NOTE[locale === "uz" ? "uz" : "ru"]}
          </p>
        ) : null}
        <div className="np-review-grid">
          {visible.map((item, i) => (
            <article key={item.slug} className="np-card np-place">
              <p className="np-kicker">{item.city[locale]}</p>
              <h3>{item.name[locale]}</h3>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/media/place-${((start + i) % 5) + 1}.${(start + i) % 5 === 4 ? "jpg" : "webp"}`}
                alt=""
                loading="lazy"
                decoding="async"
              />
            </article>
          ))}
        </div>
        <Link href="/institutions" className="np-pill np-pill--dark np-mobile-all">
          {t("all")}
        </Link>
      </div>
    </section>
  );
}
