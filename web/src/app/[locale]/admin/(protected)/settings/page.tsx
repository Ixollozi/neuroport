"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  AdminField,
  AdminFlash,
  AdminPageHeader,
  AdminPanel,
  AdminStickyBar,
} from "@/components/admin/AdminUi";

type FormState = {
  phones: string;
  email: string;
  addressRu: string;
  addressUz: string;
  telegram: string;
  max: string;
  vk: string;
  youtube: string;
  priceFrom: string;
};

const empty: FormState = {
  phones: "",
  email: "",
  addressRu: "",
  addressUz: "",
  telegram: "",
  max: "",
  vk: "",
  youtube: "",
  priceFrom: "",
};

function snapshot(form: FormState) {
  return JSON.stringify(form);
}

export default function AdminSettingsPage() {
  const [form, setForm] = useState<FormState>(empty);
  const [baseline, setBaseline] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const saveRef = useRef<() => void>(() => {});

  const dirty = useMemo(
    () => Boolean(baseline) && snapshot(form) !== baseline,
    [form, baseline],
  );

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/admin/settings");
      if (!res.ok) {
        setError("Не удалось загрузить настройки");
        return;
      }
      const data = await res.json();
      const s = data.settings;
      const next: FormState = {
        phones: (s.phones || []).join("\n"),
        email: s.email || "",
        addressRu: s.address?.ru || "",
        addressUz: s.address?.uz || "",
        telegram: s.social?.telegram || "",
        max: s.social?.max || "",
        vk: s.social?.vk || "",
        youtube: s.social?.youtube || "",
        priceFrom: s.priceFrom || "",
      };
      setForm(next);
      setBaseline(snapshot(next));
    })();
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveRef.current();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    function onLeave(e: BeforeUnloadEvent) {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setMsg("");
  }

  async function onSubmit(e?: FormEvent) {
    e?.preventDefault();
    if (!dirty || saving) return;
    setMsg("");
    setError("");
    setSaving(true);
    const payload = {
      phones: form.phones
        .split(/\n|,/)
        .map((p) => p.trim())
        .filter(Boolean),
      email: form.email.trim(),
      addressRu: form.addressRu.trim(),
      addressUz: form.addressUz.trim(),
      telegram: form.telegram.trim(),
      max: form.max.trim(),
      vk: form.vk.trim(),
      youtube: form.youtube.trim(),
      priceFrom: form.priceFrom.trim(),
    };
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        setError(
          "Не сохранилось — проверьте, что заполненные ссылки соцсетей полные (https://…)",
        );
        return;
      }
      setBaseline(snapshot(form));
      setMsg("Сохранено. На сайте обновится после перезагрузки страницы.");
      window.setTimeout(() => setMsg(""), 3200);
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    saveRef.current = () => {
      void onSubmit();
    };
  });

  return (
    <div className={dirty ? "np-admin__has-sticky" : undefined}>
      <AdminPageHeader
        title="Настройки"
        description="Телефоны, соцсети и цена «от» для всего сайта"
      >
        <button
          type="button"
          className="np-admin__btn"
          disabled={!dirty || saving}
          onClick={() => void onSubmit()}
        >
          {saving ? "Сохраняю…" : "Сохранить"}
        </button>
      </AdminPageHeader>
      {error ? <AdminFlash tone="err">{error}</AdminFlash> : null}
      {msg ? <AdminFlash tone="ok">{msg}</AdminFlash> : null}

      <form ref={formRef} onSubmit={onSubmit} className="np-admin__stack">
        <AdminPanel title="Связь с клиентом">
          <div className="np-admin__form np-admin__form--grid">
            <AdminField
              label="Телефоны"
              hint="По одному номеру в строке. Первый чаще показывается в CTA"
              full
            >
              <textarea
                rows={3}
                value={form.phones}
                onChange={(e) => set("phones", e.target.value)}
                required
              />
            </AdminField>
            <AdminField label="Email" full>
              <input
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                required
              />
            </AdminField>
            <AdminField label="Адрес (RU)">
              <input
                value={form.addressRu}
                onChange={(e) => set("addressRu", e.target.value)}
                required
              />
            </AdminField>
            <AdminField label="Адрес (UZ)">
              <input
                value={form.addressUz}
                onChange={(e) => set("addressUz", e.target.value)}
                required
              />
            </AdminField>
          </div>
        </AdminPanel>

        <AdminPanel title="Социальные сети">
          <div className="np-admin__form np-admin__form--grid">
            <AdminField label="Telegram">
              <input
                value={form.telegram}
                onChange={(e) => set("telegram", e.target.value)}
                required
                placeholder="https://t.me/+998901234567"
              />
            </AdminField>
            <AdminField
              label="MAX (устарело, РФ)"
              hint="Российский мессенджер, для Узбекистана не используется. Оставьте пустым"
            >
              <input
                value={form.max}
                onChange={(e) => set("max", e.target.value)}
                placeholder="Не используется"
              />
            </AdminField>
            <AdminField
              label="VK (устарело, РФ)"
              hint="Российская соцсеть, для Узбекистана не используется. Оставьте пустым"
            >
              <input
                value={form.vk}
                onChange={(e) => set("vk", e.target.value)}
                placeholder="Не используется"
              />
            </AdminField>
            <AdminField label="YouTube">
              <input
                value={form.youtube}
                onChange={(e) => set("youtube", e.target.value)}
                required
                placeholder="https://youtube.com/…"
              />
            </AdminField>
          </div>
        </AdminPanel>

        <AdminPanel title="Цена на главной">
          <div className="np-admin__form">
            <AdminField
              label="Цена «от»"
              hint="Только число в сумах. Например, 14500000 → «от 14,5 млн сум» / «14,5 mln soʻm dan»"
            >
              <input
                value={form.priceFrom}
                onChange={(e) => set("priceFrom", e.target.value)}
                required
                inputMode="numeric"
                style={{ maxWidth: 220 }}
              />
            </AdminField>
          </div>
        </AdminPanel>
      </form>

      <AdminStickyBar
        dirty={dirty}
        saving={saving}
        label="Сохранить настройки"
        onSave={() => void onSubmit()}
      />
    </div>
  );
}
