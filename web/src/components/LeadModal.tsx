"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslations } from "next-intl";

type LeadContextValue = {
  open: boolean;
  openLead: () => void;
  closeLead: () => void;
};

const LeadContext = createContext<LeadContextValue | null>(null);

export function LeadProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const openLead = useCallback(() => setOpen(true), []);
  const closeLead = useCallback(() => setOpen(false), []);
  const value = useMemo(
    () => ({ open, openLead, closeLead }),
    [open, openLead, closeLead],
  );

  return (
    <LeadContext.Provider value={value}>
      {children}
      <LeadModal />
    </LeadContext.Provider>
  );
}

export function useLead() {
  const ctx = useContext(LeadContext);
  if (!ctx) throw new Error("useLead must be used within LeadProvider");
  return ctx;
}

function LeadModal() {
  const t = useTranslations("lead");
  const { open, closeLead } = useLead();
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");
  const [pending, setPending] = useState(false);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setStatus("idle");
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const tId = window.setTimeout(() => firstFieldRef.current?.focus(), 50);
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeLead();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.clearTimeout(tId);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, closeLead]);

  if (!open) return null;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setPending(true);
    setStatus("idle");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: String(data.get("email") || "").trim(),
          phone: String(data.get("phone") || "").trim(),
          message: data.get("message"),
          consent: data.get("consent") === "on",
          website: data.get("website") || "",
        }),
      });
      if (!res.ok) throw new Error("fail");
      setStatus("ok");
      form.reset();
    } catch {
      setStatus("err");
    } finally {
      setPending(false);
    }
  }

  function onBackdropPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.target === e.currentTarget) closeLead();
  }

  return (
    <div
      className="np-lead"
      role="dialog"
      aria-modal="true"
      aria-labelledby="np-lead-title"
      onPointerDown={onBackdropPointerDown}
    >
      <div
        className="np-lead__card"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <h2 id="np-lead-title" className="np-lead__title">
          {t("title")}
        </h2>

        {status === "ok" ? (
          <div className="np-lead__success">
            <p>{t("success")}</p>
            <button type="button" className="np-lead__submit" onClick={closeLead}>
              {t("close")}
            </button>
          </div>
        ) : (
          <form className="np-lead__form" onSubmit={onSubmit}>
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="np-lead__honeypot"
            />

            <div className="np-lead__field">
              <input
                ref={firstFieldRef}
                name="name"
                required
                autoComplete="name"
                placeholder={t("name")}
                aria-label={t("name")}
              />
            </div>

            <div className="np-lead__field">
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder={t("email")}
                aria-label={t("email")}
              />
            </div>

            <div className="np-lead__field np-lead__phone">
              <svg
                className="np-lead__phone-flag"
                viewBox="0 0 22 16"
                aria-hidden
              >
                <rect width="22" height="16" fill="#1EB53A" />
                <rect width="22" height="5.33" y="0" fill="#0099B5" />
                <rect width="22" height="5.33" y="10.67" fill="#0099B5" />
                <rect width="22" height="1.2" y="5.33" fill="#fff" />
                <rect width="22" height="1.2" y="9.47" fill="#fff" />
                <circle cx="4.2" cy="2.7" r="1.55" fill="#fff" />
                <circle cx="4.75" cy="2.7" r="1.25" fill="#0099B5" />
              </svg>
              <span className="np-lead__phone-code" aria-hidden>
                +998
              </span>
              <input
                name="phone"
                required
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="(00) 000-00-00"
                aria-label={t("phone")}
              />
            </div>

            <div className="np-lead__field">
              <textarea
                name="message"
                rows={3}
                placeholder={t("message")}
                aria-label={t("message")}
              />
            </div>

            <label className="np-lead__consent">
              <span className="np-lead__check">
                <input name="consent" type="checkbox" required />
                <span className="np-lead__check-box" aria-hidden />
              </span>
              <span>{t("consent")}</span>
            </label>

            <button className="np-lead__submit" disabled={pending} type="submit">
              {pending ? "…" : t("submit")}
            </button>

            {status === "err" ? (
              <p className="np-lead__error">{t("error")}</p>
            ) : null}
          </form>
        )}
      </div>
    </div>
  );
}
