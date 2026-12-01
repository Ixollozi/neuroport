"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useLang } from "@/components/LangProvider";

const HERO_VIDEO_DESKTOP = "/media/hero.mp4";
const HERO_VIDEO_TABLET = "/media/hero-tablet.mp4";
const HERO_VIDEO_MOBILE = "/media/hero-mobile.mp4";
const HERO_POSTER_MOBILE = "/media/hero-mobile-poster.jpg";

type HeroVariant = "mobile" | "tablet" | "desktop";

function detectVariant(): HeroVariant {
  if (typeof window === "undefined") return "desktop";
  if (document.documentElement.classList.contains("np-fit")) return "desktop";
  const w = window.innerWidth;
  if (w <= 639) return "mobile";
  if (w <= 959) return "tablet";
  return "desktop";
}

function srcForVariant(variant: HeroVariant): string {
  if (variant === "mobile") return HERO_VIDEO_MOBILE;
  if (variant === "tablet") return HERO_VIDEO_TABLET;
  return HERO_VIDEO_DESKTOP;
}

// Runs immediately when HTML parses so mobile video starts before JS hydration completes
const HERO_VIDEO_BOOTSTRAP = `(function(){try{var v=document.getElementById("np-hero-video");if(!v)return;var fit=document.documentElement.classList.contains("np-fit");var w=window.innerWidth||0;var src=(!fit&&w<=639)?"${HERO_VIDEO_MOBILE}":(!fit&&w<=959)?"${HERO_VIDEO_TABLET}":"${HERO_VIDEO_DESKTOP}";v.defaultMuted=true;v.muted=true;v.playsInline=true;v.loop=true;v.autoplay=true;v.setAttribute("muted","");v.setAttribute("playsinline","");v.setAttribute("webkit-playsinline","");v.setAttribute("autoplay","");if(src==="${HERO_VIDEO_DESKTOP}"){v.removeAttribute("poster");}else{v.setAttribute("poster","${HERO_POSTER_MOBILE}");}if(v.getAttribute("src")!==src){v.setAttribute("src",src);v.load();}var play=function(){try{v.muted=true;var p=v.play();if(p&&p.catch)p.catch(function(){});}catch(e){}};play();v.addEventListener("loadedmetadata",play,{once:true});v.addEventListener("canplay",play,{once:true});window.addEventListener("touchstart",function(){if(v.paused)play();},{passive:true,once:true});}catch(e){}})();`;

export function Hero() {
  const t = useTranslations("hero");
  const { locale } = useLang();
  const videoRef = useRef<HTMLVideoElement>(null);
  const variantRef = useRef<HeroVariant | null>(null);
  const [useVideo, setUseVideo] = useState(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    let cancelled = false;
    let retryTimer: number | undefined;

    const enforceMobileAttrs = () => {
      v.defaultMuted = true;
      v.muted = true;
      v.playsInline = true;
      v.loop = true;
      v.autoplay = true;
      v.setAttribute("muted", "");
      v.setAttribute("playsinline", "");
      v.setAttribute("webkit-playsinline", "");
      v.setAttribute("autoplay", "");
    };

    const markReady = () => {
      if (cancelled) return;
      if (v.videoWidth > 0 || v.readyState >= 2) {
        setUseVideo(true);
      }
    };

    const tryPlay = () => {
      if (cancelled) return;
      enforceMobileAttrs();
      if (!v.paused && v.readyState >= 2) {
        markReady();
        return;
      }
      const promise = v.play();
      if (promise && typeof promise.then === "function") {
        promise
          .then(() => {
            markReady();
          })
          .catch(() => {
            window.clearTimeout(retryTimer);
            retryTimer = window.setTimeout(() => {
              if (!cancelled && v.paused) {
                enforceMobileAttrs();
                v.play().then(markReady).catch(() => {});
              }
            }, 350);
          });
      }
    };

    const applyVariant = (forceCheck = false) => {
      const next = detectVariant();
      if (!forceCheck && variantRef.current === next && v.getAttribute("src")) {
        return;
      }
      variantRef.current = next;
      const targetSrc = srcForVariant(next);
      enforceMobileAttrs();
      if (next === "desktop") {
        v.removeAttribute("poster");
      } else {
        v.poster = HERO_POSTER_MOBILE;
      }
      if (v.getAttribute("src") !== targetSrc) {
        v.setAttribute("src", targetSrc);
        v.load();
      }
      if (v.videoWidth > 0 || v.readyState >= 2) {
        markReady();
      }
      tryPlay();
    };

    const onLoadedMetadata = () => tryPlay();
    const onCanPlay = () => {
      markReady();
      if (v.paused) tryPlay();
    };
    const onPlaying = () => markReady();
    const onError = () => {
      if (!cancelled) setUseVideo(false);
    };
    const onVisibility = () => {
      if (!document.hidden && v.paused) tryPlay();
    };
    const onGesture = () => {
      if (v.paused) tryPlay();
    };
    const onResize = () => applyVariant(false);

    v.addEventListener("loadedmetadata", onLoadedMetadata);
    v.addEventListener("loadeddata", onCanPlay);
    v.addEventListener("canplay", onCanPlay);
    v.addEventListener("playing", onPlaying);
    v.addEventListener("error", onError);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("touchstart", onGesture, { passive: true, once: true });
    window.addEventListener("pointerdown", onGesture, { passive: true, once: true });

    applyVariant(true);

    const timeout = window.setTimeout(() => {
      if (!cancelled && (v.readyState < 2 || v.videoWidth === 0)) {
        setUseVideo(false);
      }
    }, 8000);

    return () => {
      cancelled = true;
      window.clearTimeout(retryTimer);
      window.clearTimeout(timeout);
      v.removeEventListener("loadedmetadata", onLoadedMetadata);
      v.removeEventListener("loadeddata", onCanPlay);
      v.removeEventListener("canplay", onCanPlay);
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("error", onError);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("touchstart", onGesture);
      window.removeEventListener("pointerdown", onGesture);
    };
  }, []);

  const title =
    locale === "ru" ? (
      <>
        Полнота жизни
        <br />
        для вас и близких
      </>
    ) : (
      <>
        Siz va yaqinlaringiz
        <br />
        uchun toʻliq hayot
      </>
    );

  const lockStill = !useVideo && locale === "ru";
  const showCopy = useVideo || locale !== "ru";

  return (
    <section className={`np-hero${lockStill ? " np-hero--locked" : ""}`} id="hero">
      <div className="np-hero__media" aria-hidden>
        <video
          id="np-hero-video"
          ref={videoRef}
          className={`np-hero__video${useVideo ? " is-on" : ""}`}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={HERO_POSTER_MOBILE}
          suppressHydrationWarning
        />
        <script dangerouslySetInnerHTML={{ __html: HERO_VIDEO_BOOTSTRAP }} />
        <div className={`np-hero__still${useVideo ? " is-off" : ""}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lockStill ? "/media/hero-body.png" : "/media/hero-video-frame.png"}
            alt=""
            className={lockStill ? "np-hero__body" : "np-hero__frame"}
          />
        </div>
      </div>

      <div
        className={`np-hero__content${showCopy ? "" : " np-hero__content--hidden"}`}
      >
        <h1 className="np-hero__title">{title}</h1>
        <p className="np-hero__subtitle">{t("subtitle")}</p>
        <a href="#next" className="np-hero__scroll" aria-label="Scroll">
          <svg width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden>
            <path
              d="M1 1L5 5L9 1"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      </div>
    </section>
  );
}
