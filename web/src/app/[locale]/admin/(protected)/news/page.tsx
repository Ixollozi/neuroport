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

type Post = {
  id: string;
  slug: string;
  date: string;
  titleRu: string;
  titleUz: string;
  excerptRu: string;
  excerptUz: string;
  bodyRu: string;
  bodyUz: string;
  published: boolean;
};

const empty = {
  slug: "",
  date: new Date().toISOString().slice(0, 10),
  titleRu: "",
  titleUz: "",
  excerptRu: "",
  excerptUz: "",
  bodyRu: "",
  bodyUz: "",
  published: true,
};

export default function AdminNewsPage() {
  const params = useParams<{ locale: string }>();
  const locale = params.locale || "ru";
  const [posts, setPosts] = useState<Post[]>([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [localeTab, setLocaleTab] = useState("ru");
  const [filter, setFilter] = useState("");
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/news");
    if (!res.ok) return;
    const data = await res.json();
    setPosts(data.posts || []);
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
    const live = posts.filter((p) => p.published).length;
    return {
      all: posts.length,
      live,
      draft: posts.length - live,
    };
  }, [posts]);

  const visible = useMemo(() => {
    return posts.filter((p) => {
      if (filter === "live" && !p.published) return false;
      if (filter === "draft" && p.published) return false;
      if (!q.trim()) return true;
      const hay = `${p.titleRu} ${p.titleUz} ${p.slug}`.toLowerCase();
      return hay.includes(q.trim().toLowerCase());
    });
  }, [posts, filter, q]);

  const chips = useMemo(() => {
    const list: { id: string; label: string; onRemove: () => void }[] = [];
    if (filter === "live") {
      list.push({ id: "f", label: "На сайте", onRemove: () => setFilter("") });
    }
    if (filter === "draft") {
      list.push({ id: "f", label: "Черновики", onRemove: () => setFilter("") });
    }
    if (q.trim()) {
      list.push({
        id: "q",
        label: `Поиск: ${q.trim()}`,
        onRemove: () => setQ(""),
      });
    }
    return list;
  }, [filter, q]);

  function startCreate() {
    setEditId(null);
    setForm(empty);
    setLocaleTab("ru");
    setOpen(true);
    setMsg("");
    setErr("");
  }

  function startEdit(p: Post) {
    setEditId(p.id);
    setForm({
      slug: p.slug,
      date: p.date.slice(0, 10),
      titleRu: p.titleRu,
      titleUz: p.titleUz,
      excerptRu: p.excerptRu,
      excerptUz: p.excerptUz,
      bodyRu: p.bodyRu || "",
      bodyUz: p.bodyUz || "",
      published: p.published,
    });
    setLocaleTab("ru");
    setOpen(true);
    setMsg("");
    setErr("");
  }

  function closeForm() {
    setOpen(false);
    setEditId(null);
    setForm(empty);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setMsg("");
    setErr("");
    setSaving(true);
    try {
      const res = await fetch(editId ? `/api/admin/news/${editId}` : "/api/admin/news", {
        method: editId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        setErr("Проверьте slug: только латиница, цифры и дефис (a-z0-9-)");
        return;
      }
      setMsg(editId ? "Статья сохранена" : "Статья создана");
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
        title="Новости"
        description="Черновики скрыты с сайта"
      >
        {open ? (
          <button type="button" className="np-admin__btn np-admin__btn--ghost" onClick={closeForm}>
            <X size={14} /> Закрыть форму
          </button>
        ) : (
          <button type="button" className="np-admin__btn" onClick={startCreate}>
            <Plus size={14} /> Новая статья
          </button>
        )}
      </AdminPageHeader>

      {err ? <AdminFlash tone="err">{err}</AdminFlash> : null}
      {msg ? <AdminFlash tone="ok">{msg}</AdminFlash> : null}

      <div className="np-admin__stack">
        {open ? (
          <AdminPanel
            id="admin-editor"
            title={editId ? "Редактирование статьи" : "Новая статья"}
            meta={editId ? "правка" : "создание"}
            footer={
              <>
                <button type="button" className="np-admin__btn np-admin__btn--ghost" onClick={closeForm}>
                  <X size={14} /> Отмена
                </button>
                <button type="submit" form="news-form" className="np-admin__btn" disabled={saving}>
                  {saving ? "Сохраняю…" : editId ? "Сохранить" : "Создать"}
                </button>
              </>
            }
          >
            <form id="news-form" className="np-admin__form np-admin__form--grid" onSubmit={onSubmit}>
              <AdminField label="Адрес в URL" hint="Только a-z, 0-9 и дефис">
                <input
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  required
                  pattern="[a-z0-9-]+"
                  placeholder="nazvanie-stati"
                />
              </AdminField>
              <AdminField label="Дата публикации">
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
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
                  <AdminField label="Заголовок" full>
                    <input
                      value={form.titleRu}
                      onChange={(e) => setForm({ ...form, titleRu: e.target.value })}
                      required
                      maxLength={120}
                    />
                  </AdminField>
                  <AdminField label="Анонс" full>
                    <textarea
                      value={form.excerptRu}
                      onChange={(e) => setForm({ ...form, excerptRu: e.target.value })}
                      required
                      maxLength={400}
                    />
                  </AdminField>
                  <AdminField label="Текст" full>
                    <textarea
                      value={form.bodyRu}
                      onChange={(e) => setForm({ ...form, bodyRu: e.target.value })}
                      rows={8}
                    />
                  </AdminField>
                </>
              ) : (
                <>
                  <AdminField label="Sarlavha" full>
                    <input
                      value={form.titleUz}
                      onChange={(e) => setForm({ ...form, titleUz: e.target.value })}
                      required
                      maxLength={120}
                    />
                  </AdminField>
                  <AdminField label="Qisqa matn" full>
                    <textarea
                      value={form.excerptUz}
                      onChange={(e) => setForm({ ...form, excerptUz: e.target.value })}
                      required
                      maxLength={400}
                    />
                  </AdminField>
                  <AdminField label="Matn" full>
                    <textarea
                      value={form.bodyUz}
                      onChange={(e) => setForm({ ...form, bodyUz: e.target.value })}
                      rows={8}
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
                Опубликовать на сайте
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
            { value: "draft", label: "Черновики", count: counts.draft },
          ]}
        />
        <div className="np-admin__toolbar">
          <AdminSearch value={q} onChange={setQ} placeholder="Поиск по заголовку или slug" />
        </div>
        <AdminFilterChips
          chips={chips}
          onClearAll={() => {
            setFilter("");
            setQ("");
          }}
        />
        <div className="np-admin__ops-meta">
          <AdminResultMeta shown={visible.length} total={posts.length} />
        </div>

        <AdminPanel title="Статьи" meta={`${visible.length} из ${posts.length}`} body={false}>
          <div className="np-admin__table-wrap">
            <table className="np-admin__table">
              <thead>
                <tr>
                  <th>Статья</th>
                  <th>Статус</th>
                  <th>Дата</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {visible.map((p) => (
                  <tr key={p.id} className={editId === p.id ? "is-editing" : undefined}>
                    <td>
                      <span className="np-admin__cell-title">{p.titleRu}</span>
                      <span className="np-admin__cell-sub">
                        /news/{p.slug}
                        {p.published ? (
                          <>
                            {" · "}
                            <a
                              className="np-admin__link"
                              href={`/${locale}/news/${p.slug}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              открыть
                            </a>
                          </>
                        ) : null}
                      </span>
                    </td>
                    <td>
                      <AdminBadge tone={p.published ? "done" : "draft"}>
                        {p.published ? "На сайте" : "Черновик"}
                      </AdminBadge>
                    </td>
                    <td>
                      <span className="np-admin__cell-sub">
                        {new Date(p.date).toLocaleDateString("ru-RU", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        })}
                      </span>
                    </td>
                    <td>
                      <div className="np-admin__actions">
                        <button
                          type="button"
                          className="np-admin__btn np-admin__btn--ghost np-admin__btn--sm"
                          onClick={() => startEdit(p)}
                        >
                          Изменить
                        </button>
                        <button
                          type="button"
                          className="np-admin__btn np-admin__btn--ghost np-admin__btn--sm"
                          onClick={async () => {
                            await fetch(`/api/admin/news/${p.id}`, {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ published: !p.published }),
                            });
                            void load();
                          }}
                        >
                          {p.published ? "Скрыть" : "Опубликовать"}
                        </button>
                        <button
                          type="button"
                          className="np-admin__btn np-admin__btn--danger-ghost np-admin__btn--sm"
                          onClick={async () => {
                            if (!confirm("Удалить статью безвозвратно?")) return;
                            await fetch(`/api/admin/news/${p.id}`, { method: "DELETE" });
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
                title={posts.length ? "Ничего не найдено" : "Новостей пока нет"}
                hint={
                  posts.length
                    ? "Сбросьте фильтр или измените запрос"
                    : "Создайте первую статью — она появится в этом списке"
                }
                action={
                  !posts.length ? (
                    <button type="button" className="np-admin__btn" onClick={startCreate}>
                      <Plus size={14} /> Создать статью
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
