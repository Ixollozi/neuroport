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
  slug: string;
  sortOrder: number;
  cityRu: string;
  cityUz: string;
  nameRu: string;
  nameUz: string;
  published: boolean;
};

const empty = {
  slug: "",
  sortOrder: 0,
  cityRu: "",
  cityUz: "",
  nameRu: "",
  nameUz: "",
  published: true,
};

export default function AdminInstitutionsPage() {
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
    const res = await fetch("/api/admin/institutions");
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
      const hay = `${item.cityRu} ${item.nameRu} ${item.slug}`.toLowerCase();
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
      slug: item.slug,
      sortOrder: item.sortOrder,
      cityRu: item.cityRu,
      cityUz: item.cityUz,
      nameRu: item.nameRu,
      nameUz: item.nameUz,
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
        editId ? `/api/admin/institutions/${editId}` : "/api/admin/institutions",
        {
          method: editId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        },
      );
      if (!res.ok) {
        setErr("Не удалось сохранить. Проверьте slug (a-z0-9-)");
        return;
      }
      setMsg(editId ? "Учреждение сохранено" : "Учреждение добавлено");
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
        title="Учреждения"
        description="Карусель клиник на главной"
      >
        {open ? (
          <button type="button" className="np-admin__btn np-admin__btn--ghost" onClick={closeForm}>
            <X size={14} /> Закрыть форму
          </button>
        ) : (
          <button type="button" className="np-admin__btn" onClick={startCreate}>
            <Plus size={14} /> Добавить
          </button>
        )}
      </AdminPageHeader>

      {err ? <AdminFlash tone="err">{err}</AdminFlash> : null}
      {msg ? <AdminFlash tone="ok">{msg}</AdminFlash> : null}

      <div className="np-admin__stack">
        {open ? (
          <AdminPanel
            id="admin-editor"
            title={editId ? "Редактирование" : "Новое учреждение"}
            footer={
              <>
                <button type="button" className="np-admin__btn np-admin__btn--ghost" onClick={closeForm}>
                  <X size={14} /> Отмена
                </button>
                <button type="submit" form="inst-form" className="np-admin__btn" disabled={saving}>
                  {saving ? "Сохраняю…" : editId ? "Сохранить" : "Добавить"}
                </button>
              </>
            }
          >
            <form id="inst-form" className="np-admin__form np-admin__form--grid" onSubmit={onSubmit}>
              <AdminField label="Slug" hint="Латиница, цифры, дефис">
                <input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  required
                  pattern="[a-z0-9-]+"
                  placeholder="klinika-moskva"
                />
              </AdminField>
              <AdminField label="Порядок">
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                />
              </AdminField>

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
                  <AdminField label="Город">
                    <input
                      value={form.cityRu}
                      onChange={(e) => setForm({ ...form, cityRu: e.target.value })}
                      required
                    />
                  </AdminField>
                  <AdminField label="Название">
                    <input
                      value={form.nameRu}
                      onChange={(e) => setForm({ ...form, nameRu: e.target.value })}
                      required
                      maxLength={240}
                    />
                  </AdminField>
                </>
              ) : (
                <>
                  <AdminField label="Shahar">
                    <input
                      value={form.cityUz}
                      onChange={(e) => setForm({ ...form, cityUz: e.target.value })}
                      required
                    />
                  </AdminField>
                  <AdminField label="Nomi">
                    <input
                      value={form.nameUz}
                      onChange={(e) => setForm({ ...form, nameUz: e.target.value })}
                      required
                      maxLength={240}
                    />
                  </AdminField>
                </>
              )}

              <label className="np-admin__check np-admin__field--full">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                />
                Показывать на сайте
              </label>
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
          <AdminSearch value={q} onChange={setQ} placeholder="Поиск: город, название, slug" />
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
                  <th>Учреждение</th>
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
                      <span
                        className="np-admin__cell-title np-admin__cell-title--clamp"
                        title={`${item.cityRu} · ${item.nameRu}`}
                      >
                        {item.cityRu} · {item.nameRu}
                      </span>
                      <span className="np-admin__cell-sub">{item.slug}</span>
                    </td>
                    <td>
                      <AdminBadge tone={item.published ? "done" : "draft"}>
                        {item.published ? "На сайте" : "Скрыто"}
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
                            await fetch(`/api/admin/institutions/${item.id}`, {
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
                            if (!confirm("Удалить учреждение?")) return;
                            await fetch(`/api/admin/institutions/${item.id}`, {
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
                title={items.length ? "Ничего не найдено" : "Список пуст"}
                hint={
                  items.length
                    ? "Сбросьте фильтр или измените запрос"
                    : "Добавьте клинику — она появится в карусели на главной"
                }
                action={
                  !items.length ? (
                    <button type="button" className="np-admin__btn" onClick={startCreate}>
                      <Plus size={14} /> Добавить учреждение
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
