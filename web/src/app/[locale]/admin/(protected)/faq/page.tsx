"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Plus, X } from "lucide-react";
import {
  AdminBadge,
  AdminEmpty,
  AdminField,
  AdminFilterChips,
  AdminFlash,
  AdminPageHeader,
  AdminPanel,
  AdminResultMeta,
  AdminSearch,
  AdminSeg,
  AdminViewTabs,
} from "@/components/admin/AdminUi";

type Item = {
  id: string;
  sortOrder: number;
  qRu: string;
  qUz: string;
  aRu: string;
  aUz: string;
  published: boolean;
};

const empty = {
  sortOrder: 0,
  qRu: "",
  qUz: "",
  aRu: "",
  aUz: "",
  published: true,
};

export default function AdminFaqPage() {
  const params = useParams<{ locale: string }>();
  const locale = params.locale || "ru";
  const [items, setItems] = useState<Item[]>([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [localeTab, setLocaleTab] = useState("ru");
  const [filter, setFilter] = useState("");
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/faq");
    if (!res.ok) return;
    const data = await res.json();
    setItems(data.items || []);
  }

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    if (open) {
      document.getElementById("admin-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [open, editId]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeForm();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const counts = useMemo(() => {
    const live = items.filter((i) => i.published).length;
    return { all: items.length, live, draft: items.length - live };
  }, [items]);

  const visible = useMemo(() => {
    return items.filter((item) => {
      if (filter === "live" && !item.published) return false;
      if (filter === "draft" && item.published) return false;
      if (!q.trim()) return true;
      const hay = `${item.qRu} ${item.qUz} ${item.aRu}`.toLowerCase();
      return hay.includes(q.trim().toLowerCase());
    });
  }, [items, filter, q]);

  const chips = useMemo(() => {
    const list: { id: string; label: string; onRemove: () => void }[] = [];
    if (filter === "live") list.push({ id: "f", label: "На сайте", onRemove: () => setFilter("") });
    if (filter === "draft") list.push({ id: "f", label: "Скрытые", onRemove: () => setFilter("") });
    if (q.trim()) list.push({ id: "q", label: `Поиск: ${q.trim()}`, onRemove: () => setQ("") });
    return list;
  }, [filter, q]);

  function startCreate() {
    setEditId(null);
    setForm({ ...empty, sortOrder: items.length });
    setLocaleTab("ru");
    setOpen(true);
    setErr("");
    setMsg("");
  }

  function startEdit(item: Item) {
    setEditId(item.id);
    setForm({
      sortOrder: item.sortOrder,
      qRu: item.qRu,
      qUz: item.qUz,
      aRu: item.aRu,
      aUz: item.aUz,
      published: item.published,
    });
    setLocaleTab("ru");
    setOpen(true);
    setErr("");
    setMsg("");
  }

  function closeForm() {
    setOpen(false);
    setEditId(null);
    setForm(empty);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setErr("");
    setMsg("");
    setSaving(true);
    try {
      const res = await fetch(editId ? `/api/admin/faq/${editId}` : "/api/admin/faq", {
        method: editId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        setErr("Не удалось сохранить вопрос");
        return;
      }
      setMsg(editId ? "Вопрос сохранён" : "Вопрос добавлен");
      window.setTimeout(() => setMsg(""), 2800);
      closeForm();
      void load();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Вопросы"
        description="Порядок: меньше число — выше в списке"
      >
        <a
          className="np-admin__btn np-admin__btn--ghost"
          href={`/${locale}/faq`}
          target="_blank"
          rel="noreferrer"
        >
          Открыть FAQ
        </a>
        {open ? (
          <button type="button" className="np-admin__btn np-admin__btn--ghost" onClick={closeForm}>
            <X size={14} /> Закрыть форму
          </button>
        ) : (
          <button type="button" className="np-admin__btn" onClick={startCreate}>
            <Plus size={14} /> Добавить вопрос
          </button>
        )}
      </AdminPageHeader>

      {err ? <AdminFlash tone="err">{err}</AdminFlash> : null}
      {msg ? <AdminFlash tone="ok">{msg}</AdminFlash> : null}

      <div className="np-admin__stack">
        {open ? (
          <AdminPanel
            id="admin-editor"
            title={editId ? "Редактирование" : "Новый вопрос"}
            footer={
              <>
                <button type="button" className="np-admin__btn np-admin__btn--ghost" onClick={closeForm}>
                  <X size={14} /> Отмена
                </button>
                <button type="submit" form="faq-form" className="np-admin__btn" disabled={saving}>
                  {saving ? "Сохраняю…" : editId ? "Сохранить" : "Добавить"}
                </button>
              </>
            }
          >
            <form id="faq-form" className="np-admin__form np-admin__form--grid" onSubmit={onSubmit}>
              <AdminField label="Порядок" hint="Меньше — выше в списке">
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                />
              </AdminField>
              <label className="np-admin__check" style={{ alignSelf: "end", paddingBottom: 8 }}>
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                />
                Показывать на сайте
              </label>

              <div className="np-admin__field--full">
                <AdminSeg
                  value={localeTab}
                  onChange={setLocaleTab}
                  options={[
                    { value: "ru", label: "Русский" },
                    { value: "uz", label: "O‘zbekcha" },
                  ]}
                />
              </div>

              {localeTab === "ru" ? (
                <>
                  <AdminField label="Вопрос" full>
                    <input
                      value={form.qRu}
                      onChange={(e) => setForm({ ...form, qRu: e.target.value })}
                      required
                      maxLength={200}
                    />
                  </AdminField>
                  <AdminField label="Ответ" full>
                    <textarea
                      value={form.aRu}
                      onChange={(e) => setForm({ ...form, aRu: e.target.value })}
                      required
                      maxLength={1200}
                      rows={5}
                    />
                  </AdminField>
                </>
              ) : (
                <>
                  <AdminField label="Savol" full>
                    <input
                      value={form.qUz}
                      onChange={(e) => setForm({ ...form, qUz: e.target.value })}
                      required
                      maxLength={200}
                    />
                  </AdminField>
                  <AdminField label="Javob" full>
                    <textarea
                      value={form.aUz}
                      onChange={(e) => setForm({ ...form, aUz: e.target.value })}
                      required
                      maxLength={1200}
                      rows={5}
                    />
                  </AdminField>
                </>
              )}
            </form>
          </AdminPanel>
        ) : null}

        <AdminViewTabs
          value={filter}
          onChange={setFilter}
          views={[
            { value: "", label: "Все", count: counts.all },
            { value: "live", label: "На сайте", count: counts.live },
            { value: "draft", label: "Скрытые", count: counts.draft },
          ]}
        />
        <div className="np-admin__toolbar">
          <AdminSearch value={q} onChange={setQ} placeholder="Поиск по вопросу" />
        </div>
        <AdminFilterChips
          chips={chips}
          onClearAll={() => {
            setFilter("");
            setQ("");
          }}
        />
        <div className="np-admin__ops-meta">
          <AdminResultMeta shown={visible.length} total={items.length} />
        </div>

        <AdminPanel title="Список" meta={`${visible.length} из ${items.length}`} body={false}>
          <div className="np-admin__table-wrap">
            <table className="np-admin__table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Вопрос</th>
                  <th>Статус</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {visible.map((item) => (
                  <tr key={item.id} className={editId === item.id ? "is-editing" : undefined}>
                    <td>
                      <span className="np-admin__cell-sub">{item.sortOrder}</span>
                    </td>
                    <td>
                      <span className="np-admin__cell-title">{item.qRu}</span>
                      <span className="np-admin__cell-sub">
                        {item.aRu.slice(0, 90)}
                        {item.aRu.length > 90 ? "…" : ""}
                      </span>
                    </td>
                    <td>
                      <AdminBadge tone={item.published ? "done" : "draft"}>
                        {item.published ? "На сайте" : "Скрыт"}
                      </AdminBadge>
                    </td>
                    <td>
                      <div className="np-admin__actions">
                        <button
                          type="button"
                          className="np-admin__btn np-admin__btn--ghost np-admin__btn--sm"
                          onClick={() => startEdit(item)}
                        >
                          Изменить
                        </button>
                        <button
                          type="button"
                          className="np-admin__btn np-admin__btn--ghost np-admin__btn--sm"
                          onClick={async () => {
                            await fetch(`/api/admin/faq/${item.id}`, {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ published: !item.published }),
                            });
                            void load();
                          }}
                        >
                          {item.published ? "Скрыть" : "Показать"}
                        </button>
                        <button
                          type="button"
                          className="np-admin__btn np-admin__btn--danger-ghost np-admin__btn--sm"
                          onClick={async () => {
                            if (!confirm("Удалить этот вопрос?")) return;
                            await fetch(`/api/admin/faq/${item.id}`, { method: "DELETE" });
                            void load();
                          }}
                        >
                          Удалить
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!visible.length ? (
              <AdminEmpty
                title={items.length ? "Ничего не найдено" : "FAQ пуст"}
                hint={
                  items.length
                    ? "Сбросьте фильтр или измените запрос"
                    : "Добавьте первый вопрос — он появится на странице FAQ"
                }
                action={
                  !items.length ? (
                    <button type="button" className="np-admin__btn" onClick={startCreate}>
                      <Plus size={14} /> Добавить вопрос
                    </button>
                  ) : undefined
                }
              />
            ) : null}
          </div>
        </AdminPanel>
      </div>
    </div>
  );
}
