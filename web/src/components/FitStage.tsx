"use client";

import { useEffect, useRef } from "react";

const DESIGN = 1440;

function isPhone() {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const shortSide = Math.min(window.screen.width, window.screen.height);
  return !fine && coarse && shortSide <= 640;
}

export function FitStage({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;
    const root = document.documentElement;
    let raf = 0;
    let lastW = 0;
    let lastH = 0;

    const apply = () => {
      if (isPhone()) {
        root.classList.remove("np-fit");
        stage.style.zoom = "";
        stage.style.width = "";
        root.style.removeProperty("--np-zoom");
        root.style.removeProperty("--np-svh");
        return;
      }
      root.classList.add("np-fit");
      const w = root.clientWidth || window.innerWidth;
      const h = window.innerHeight;
      const zoom = w / DESIGN;
      stage.style.width = `${DESIGN}px`;
      stage.style.zoom = String(zoom);
      root.style.setProperty("--np-zoom", String(zoom));
      root.style.setProperty("--np-svh", `${(h * DESIGN) / w}px`);
    };

    const scheduleApply = () => {
      const w = root.clientWidth;
      const h = window.innerHeight;
      if (w === lastW && h === lastH) return;
      if (raf) window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        apply();
        lastW = root.clientWidth;
        lastH = window.innerHeight;
      });
    };

    apply();
    lastW = root.clientWidth;
    lastH = window.innerHeight;
    window.addEventListener("resize", scheduleApply, { passive: true });
    window.visualViewport?.addEventListener("resize", scheduleApply);
    const observer = new ResizeObserver(scheduleApply);
    observer.observe(root);
    return () => {
      window.removeEventListener("resize", scheduleApply);
      window.visualViewport?.removeEventListener("resize", scheduleApply);
      observer.disconnect();
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="np-stage" ref={ref}>
      {children}
    </div>
  );
}
