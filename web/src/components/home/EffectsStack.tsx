"use client";

import { useEffect, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

type CardDef = {
  key: string;
  titleKey: "neuroTitle" | "whyTitle" | "title";
  bodyKey: "neuroBody" | "whyBody" | "body";
  media: string;
  mediaPhone: string;
  video?: string;
  cta?: boolean;
};

const CARDS: CardDef[] = [
  {
    key: "neuro",
    titleKey: "neuroTitle",
    bodyKey: "neuroBody",
    media: "/media/sections/fx-cards/card-1.webp",
    mediaPhone: "/media/sections/fx-cards/card-1-m.webp",
  },
  {
    key: "why",
    titleKey: "whyTitle",
    bodyKey: "whyBody",
    media: "/media/sections/fx-cards/card-2.webp",
    mediaPhone: "/media/sections/fx-cards/card-2-m.webp",
  },
  {
    key: "effects",
    titleKey: "title",
    bodyKey: "body",
    media: "/media/sections/fx-cards/card-3.jpg",
    mediaPhone: "/media/sections/fx-cards/card-3-m.jpg",
    video: "/media/brain.mp4",
    cta: true,
  },
];

export function EffectsStack() {
  const t = useTranslations("effects");

  useEffect(() => {
    const nodes = Array.from(
      document.querySelectorAll<HTMLVideoElement>(".np-fx-card video[data-src]"),
    );
    if (!nodes.length) return;

    const activate = (v: HTMLVideoElement) => {
      // Never download desktop-only 2.87MB video when hidden on phone layout
      if (v.offsetParent === null && window.getComputedStyle(v).display === "none") {
        return;
      }
      const src = v.dataset.src;
      if (src && v.getAttribute("src") !== src) {
        v.setAttribute("src", src);
        v.load();
      }
      v.defaultMuted = true;
      v.muted = true;
      v.playsInline = true;
      v.setAttribute("muted", "");
      v.setAttribute("playsinline", "");
      v.setAttribute("webkit-playsinline", "");
      v.play().catch(() => {});
    };

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const v = entry.target as HTMLVideoElement;
            activate(v);
            obs.unobserve(v);
          }
        }
      },
      { rootMargin: "600px 0px" },
    );

    nodes.forEach((v) => obs.observe(v));
    return () => obs.disconnect();
  }, []);

  return (
    <section className="np-fx-stack" aria-label={t("title")}>
      {CARDS.map((card, i) => (
        <div
          key={card.key}
          className={
            i === CARDS.length - 1 ? "np-fx-slot np-fx-slot--last" : "np-fx-slot"
          }
          style={{ zIndex: i + 1 } as CSSProperties}
        >
          <article className={`np-fx-card np-fx-card--${card.key}`}>
            <div className="np-fx-card__frame">
              {card.video ? (
                <video
                  className="np-fx-card__media np-fx-card__media--desk"
                  data-src={card.video}
                  poster={card.media}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="none"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className="np-fx-card__media np-fx-card__media--desk"
                  src={card.media}
                  alt=""
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                />
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className={
                  card.key === "effects"
                    ? "np-fx-card__media np-fx-card__media--phone np-fx-card__media--brain"
                    : "np-fx-card__media np-fx-card__media--phone"
                }
                src={card.mediaPhone}
                alt=""
                draggable={false}
                loading="lazy"
                decoding="async"
              />
              <div className="np-fx-card__copy">
                <h2 className="np-fx-card__title">{t(card.titleKey)}</h2>
                <p className="np-fx-card__body">{t(card.bodyKey)}</p>
                {card.cta ? (
                  <Link href="/about-tlns" className="np-fx-card__cta">
                    {t("readMore")}
                  </Link>
                ) : null}
              </div>
            </div>
          </article>
        </div>
      ))}
    </section>
  );
}
