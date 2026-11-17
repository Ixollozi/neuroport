"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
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
  kind: "doctor" | "client";
  sortOrder: number;
  photoKey: string;
  nameRu: string;
  nameUz: string;
  roleRu: string;
  roleUz: string;
  topicRu: string;
  topicUz: string;
  textRu: string;
  textUz: string;
  published: boolean;
};

type FormState = {
  kind: "doctor" | "client";
  sortOrder: number;
  photoKey: string;
  nameRu: string;
  nameUz: string;
  roleRu: string;
  roleUz: string;
  topicRu: string;
  topicUz: string;
  textRu: string;
  textUz: string;
  published: boolean;
};

const empty: FormState = {
  kind: "doctor",
  sortOrder: 0,
  photoKey: "",
  nameRu: "",
  nameUz: "",
  roleRu: "",
  roleUz: "",
  topicRu: "",
  topicUz: "",
  textRu: "",
  textUz: "",
  published: true,
};

export default function AdminReviewsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [kind, setKind] = useState("");
  const [filter, setFilter] = useState("");
  const [q, setQ] = useState("");
  const [form, setForm] = useState<FormState>(empty);
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [localeTab, setLocaleTab] = useState("ru");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const params = kind ? `?kind=${kind}` : "";
    const res = await fetch(`/api/admin/reviews${params}`);
    if (!res.ok) return;
    const data = await res.json();
    setItems(data.items || []);
  }

  useEffect(() => {
    void load();
  }, [kind]);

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
      const hay = `${item.nameRu} ${item.nameUz} ${item.textRu}`.toLowerCase();
      return hay.includes(q.trim().toLowerCase());
    });
  }, [items, filter, q]);

  const chips = useMemo(() => {
    const list: { id: string; label: string; onRemove: () => void }[] = [];
    if (kind === "doctor") list.push({ id: "k", label: "Врачи", onRemove: () => setKind("") });
    if (kind === "client") list.push({ id: "k", label: "Клиенты", onRemove: () => setKind("") });
    if (filter === "live") list.push({ id: "f", label: "На сайте", onRemove: () => setFilter("") });
    if (filter === "draft") list.push({ id: "f", label: "Скрытые", onRemove: () => setFilter("") });
    if (q.trim()) list.push({ id: "q", label: `Поиск: ${q.trim()}`, onRemove: () => setQ("") });
    return list;
  }, [kind, filter, q]);

  function startCreate() {
    setEditId(null);
    setForm({
      ...empty,
      kind: kind === "client" ? "client" : "doctor",
      sortOrder: items.length,
    });
    setLocaleTab("ru");
    setOpen(true);
    setErr("");
    setMsg("");
  }

  function startEdit(item: Item) {
    setEditId(item.id);
    setForm({
      kind: item.kind,
      sortOrder: item.sortOrder,
      photoKey: item.photoKey,
      nameRu: item.nameRu,
      nameUz: item.nameUz,
      roleRu: item.roleRu,
      roleUz: item.roleUz,
      topicRu: item.topicRu,
      topicUz: item.topicUz,
      textRu: item.textRu,
      textUz: item.textUz,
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
      const res = await fetch(
        editId ? `/api/admin/reviews/${editId}` : "/api/admin/reviews",
        {
          method: editId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        },
      );
      if (!res.ok) {
        setErr("Не удалось сохранить отзыв");
        return;
      }
      setMsg(editId ? "Отзыв сохранён" : "Отзыв добавлен");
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
        title="Отзывы"
        description="Карточки на главной"
      >
        {open ? (
          <button type="button" className="np-admin__btn np-admin__btn--ghost" onClick={closeForm}>
            <X size={14} /> Закрыть форму
          </button>
        ) : (
          <button type="button" className="np-admin__btn" onClick={startCreate}>
            <Plus size={14} /> Новый отзыв
          </button>
        )}
      </AdminPageHeader>

      {err ? <AdminFlash tone="err">{err}</AdminFlash> : null}
      {msg ? <AdminFlash tone="ok">{msg}</AdminFlash> : null}

      <div className="np-admin__stack">
        {open ? (
          <AdminPanel
            id="admin-editor"
            title={editId ? "Редактирование отзыва" : "Новый отзыв"}
            footer={
              <>
                <button type="button" className="np-admin__btn np-admin__btn--ghost" onClick={closeForm}>
                  <X size={14} /> Отмена
                </button>
                <button type="submit" form="reviews-form" className="np-admin__btn" disabled={saving}>
                  {saving ? "Сохраняю…" : editId ? "Сохранить" : "Добавить"}
                </button>
              </>
            }
          >
            <form id="reviews-form" className="np-admin__form np-admin__form--grid" onSubmit={onSubmit}>
              <AdminField label="Тип">
                <select
                  value={form.kind}
                  onChange={(e) =>
                    setForm({ ...form, kind: e.target.value as "doctor" | "client" })
                  }
                >
                  <option value="doctor">Врач</option>
                  <option value="client">Клиент</option>
                </select>
              </AdminField>
              <AdminField label="Порядок">
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                />
              </AdminField>
              <AdminField
                label="Ключ фото"
                hint="Имя файла без расширения, например serova"
              >
                <input
                  value={form.photoKey}
                  onChange={(e) => setForm({ ...form, photoKey: e.target.value })}
                  placeholder="serova"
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
                  <AdminField label="Имя" full>
                    <input
                      value={form.nameRu}
                      onChange={(e) => setForm({ ...form, nameRu: e.target.value })}
                      required
                    />
                  </AdminField>
                  {form.kind === "doctor" ? (
                    <AdminField label="Должность" full>
                      <input
                        value={form.roleRu}
                        onChange={(e) => setForm({ ...form, roleRu: e.target.value })}
                      />
                    </AdminField>
                  ) : (
                    <AdminField label="Тема" full>
                      <input
                        value={form.topicRu}
                        onChange={(e) => setForm({ ...form, topicRu: e.target.value })}
                      />
                    </AdminField>
                  )}
                  <AdminField label="Текст отзыва" full>
                    <textarea
                      value={form.textRu}
                      onChange={(e) => setForm({ ...form, textRu: e.target.value })}
                      required
                      maxLength={2000}
                      rows={5}
                    />
                  </AdminField>
                </>
              ) : (
                <>
                  <AdminField label="Ism" full>
                    <input
                      value={form.nameUz}
                      onChange={(e) => setForm({ ...form, nameUz: e.target.value })}
                      required
                    />
                  </AdminField>
                  {form.kind === "doctor" ? (
                    <AdminField label="Lavozim" full>
                      <input
                        value={form.roleUz}
                        onChange={(e) => setForm({ ...form, roleUz: e.target.value })}
                      />
                    </AdminField>
                  ) : (
                    <AdminField label="Mavzu" full>
                      <input
                        value={form.topicUz}
                        onChange={(e) => setForm({ ...form, topicUz: e.target.value })}
                      />
                    </AdminField>
                  )}
                  <AdminField label="Matn" full>
                    <textarea
                      value={form.textUz}
                      onChange={(e) => setForm({ ...form, textUz: e.target.value })}
                      required
                      maxLength={2000}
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
          <AdminSearch value={q} onChange={setQ} placeholder="Поиск по имени или тексту" />
          <AdminSeg
            value={kind}
            onChange={setKind}
            options={[
              { value: "", label: "Тип: все" },
              { value: "doctor", label: "Врачи" },
              { value: "client", label: "Клиенты" },
            ]}
          />
        </div>
        <AdminFilterChips
          chips={chips}
          onClearAll={() => {
            setKind("");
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
                  <th>Автор</th>
                  <th>Тип</th>
                  <th>Статус</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {visible.map((item) => (
                  <tr key={item.id} className={editId === item.id ? "is-editing" : undefined}>
                    <td>
                      <span className="np-admin__cell-title">{item.nameRu}</span>
                      <span className="np-admin__cell-sub">
                        {item.kind === "doctor" && item.roleRu
                          ? `${item.roleRu} · `
                          : item.kind === "client" && item.topicRu
                            ? `${item.topicRu} · `
                            : ""}
                        {item.textRu.slice(0, 64)}
                        {item.textRu.length > 64 ? "…" : ""}
                      </span>
                    </td>
                    <td>
                      <span className="np-admin__cell-sub">
                        {item.kind === "doctor" ? "Врач" : "Клиент"}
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
                            await fetch(`/api/admin/reviews/${item.id}`, {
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
                            if (!confirm("Удалить отзыв?")) return;
                            await fetch(`/api/admin/reviews/${item.id}`, {
                              method: "DELETE",
                            });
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
                title={items.length ? "Ничего не найдено" : "Отзывов пока нет"}
                hint={
                  items.length
                    ? "Сбросьте фильтр или измените запрос"
                    : "Добавьте первый отзыв для блока на главной"
                }
                action={
                  !items.length ? (
                    <button type="button" className="np-admin__btn" onClick={startCreate}>
                      <Plus size={14} /> Добавить отзыв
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
