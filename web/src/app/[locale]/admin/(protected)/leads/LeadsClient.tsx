"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Download, RefreshCw } from "lucide-react";
import {
  AdminBulkBar,
  AdminEmpty,
  AdminFilterChips,
  AdminFlash,
  AdminPageHeader,
  AdminPanel,
  AdminResultMeta,
  AdminSearch,
  AdminSortTh,
  AdminViewTabs,
} from "@/components/admin/AdminUi";

type Lead = {
  id: string;
  name: string;
  phone: string;
  message: string;
  note: string;
  status: "new" | "in_progress" | "done";
  createdAt: string;
};

type Counters = { new: number; in_progress: number; done: number; total: number };

const STATUS_LABEL = {
  new: "Новая",
  in_progress: "В работе",
  done: "Готово",
} as const;

const TONE: Record<Lead["status"], string> = {
  new: "new",
  in_progress: "work",
  done: "done",
};

function formatLeadDate(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const time = d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) return `сегодня, ${time}`;
  return d.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toLocalISO(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function todayISO() {
  return toLocalISO(new Date());
}

function daysAgoISO(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return toLocalISO(d);
}

export default function AdminLeadsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const status = searchParams.get("status") || "";
  const qParam = searchParams.get("q") || "";
  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";
  const sort = searchParams.get("sort") || "createdAt";
  const dir = (searchParams.get("dir") === "asc" ? "asc" : "desc") as "asc" | "desc";
  const page = Math.max(1, Number(searchParams.get("page") || 1) || 1);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [q, setQ] = useState(qParam);
  const [qDebounced, setQDebounced] = useState(qParam);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [counters, setCounters] = useState<Counters>({
    new: 0,
    in_progress: 0,
    done: 0,
    total: 0,
  });
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);
  const [bulkBusy, setBulkBusy] = useState(false);

  function setParams(patch: Record<string, string | null>, resetPage = true) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (!value) next.delete(key);
      else next.set(key, value);
    }
    if (resetPage) next.delete("page");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  }

  useEffect(() => {
    const t = setTimeout(() => setQDebounced(q.trim()), 280);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    if (qDebounced === qParam) return;
    setParams({ q: qDebounced || null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qDebounced]);

  useEffect(() => {
    setQ(qParam);
    setQDebounced(qParam);
  }, [qParam]);

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (qDebounced) params.set("q", qDebounced);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    params.set("sort", sort);
    params.set("dir", dir);
    params.set("page", String(page));
    params.set("pageSize", "50");
    try {
      const res = await fetch(`/api/admin/leads?${params}`);
      if (!res.ok) {
        setError("Не удалось загрузить заявки");
        return;
      }
      const data = await res.json();
      setLeads(data.leads || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
      if (data.counters) setCounters(data.counters);
      setSelected([]);
    } finally {
      setLoading(false);
    }
  }, [status, qDebounced, from, to, sort, dir, page]);

  useEffect(() => {
    void load();
  }, [load]);

  async function updateLead(id: string, patch: Partial<Pick<Lead, "status" | "note">>) {
    setToast("");
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      setToast("Не удалось сохранить");
      return;
    }
    setToast("Сохранено");
    window.setTimeout(() => setToast(""), 1600);
    window.dispatchEvent(new Event("np-admin-leads"));
    void load();
  }

  async function bulkStatus(next: Lead["status"]) {
    if (!selected.length || bulkBusy) return;
    setBulkBusy(true);
    setToast("");
    try {
      const res = await fetch("/api/admin/leads/bulk", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selected, status: next }),
      });
      if (!res.ok) {
        setToast("Массовое обновление не удалось");
        return;
      }
      const data = await res.json();
      setToast(`Обновлено: ${data.updated}`);
      window.setTimeout(() => setToast(""), 2200);
      window.dispatchEvent(new Event("np-admin-leads"));
      void load();
    } finally {
      setBulkBusy(false);
    }
  }

  function toggleSort(col: string) {
    if (sort === col) {
      setParams({ sort: col, dir: dir === "asc" ? "desc" : "asc" });
    } else {
      setParams({ sort: col, dir: col === "name" ? "asc" : "desc" });
    }
  }

  const allSelected = leads.length > 0 && leads.every((l) => selected.includes(l.id));
  const someSelected = leads.some((l) => selected.includes(l.id));

  function toggleAll() {
    if (allSelected) setSelected([]);
    else setSelected(leads.map((l) => l.id));
  }

  function toggleOne(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  const chips = useMemo(() => {
    const list: { id: string; label: string; onRemove: () => void }[] = [];
    if (status) {
      list.push({
        id: "status",
        label: `Статус: ${STATUS_LABEL[status as Lead["status"]] || status}`,
        onRemove: () => setParams({ status: null }),
      });
    }
    if (qParam) {
      list.push({
        id: "q",
        label: `Поиск: ${qParam}`,
        onRemove: () => {
          setQ("");
          setParams({ q: null });
        },
      });
    }
    if (from || to) {
      list.push({
        id: "date",
        label: `Дата: ${from || "…"} → ${to || "…"}`,
        onRemove: () => setParams({ from: null, to: null }),
      });
    }
    return list;
  }, [status, qParam, from, to]);

  const hasFilters = chips.length > 0;
  const datePreset =
    from === todayISO() && to === todayISO()
      ? "today"
      : from === daysAgoISO(6) && to === todayISO()
        ? "7d"
        : from === daysAgoISO(29) && to === todayISO()
          ? "30d"
          : "";

  return (
    <div>
      <AdminPageHeader title="Заявки" description="Рабочий стол по лидам с сайта">
        <a className="np-admin__btn np-admin__btn--ghost" href="/api/admin/leads/export">
          <Download size={14} /> CSV
        </a>
        <button type="button" className="np-admin__btn" onClick={() => void load()}>
          <RefreshCw size={14} /> Обновить
        </button>
      </AdminPageHeader>

      <AdminViewTabs
        value={status}
        onChange={(v) => setParams({ status: v || null })}
        views={[
          { value: "", label: "Все", count: counters.total },
          { value: "new", label: "Новые", count: counters.new },
          { value: "in_progress", label: "В работе", count: counters.in_progress },
          { value: "done", label: "Готово", count: counters.done },
        ]}
      />

      <div className="np-admin__ops-bar">
        <AdminSearch
          value={q}
          onChange={setQ}
          placeholder="Поиск: имя, телефон или текст заявки"
        />
        <div className="np-admin__ops-filters">
          <label className="np-admin__ops-date">
            <span>С</span>
            <input
              type="date"
              value={from}
              onChange={(e) => setParams({ from: e.target.value || null })}
            />
          </label>
          <label className="np-admin__ops-date">
            <span>По</span>
            <input
              type="date"
              value={to}
              onChange={(e) => setParams({ to: e.target.value || null })}
            />
          </label>
          <div className="np-admin__seg">
            <button
              type="button"
              className={datePreset === "today" ? "is-on" : undefined}
              onClick={() => setParams({ from: todayISO(), to: todayISO() })}
            >
              Сегодня
            </button>
            <button
              type="button"
              className={datePreset === "7d" ? "is-on" : undefined}
              onClick={() => setParams({ from: daysAgoISO(6), to: todayISO() })}
            >
              7 дней
            </button>
            <button
              type="button"
              className={datePreset === "30d" ? "is-on" : undefined}
              onClick={() => setParams({ from: daysAgoISO(29), to: todayISO() })}
            >
              30 дней
            </button>
          </div>
        </div>
      </div>

      <AdminFilterChips
        chips={chips}
        onClearAll={() => {
          setQ("");
          setParams({ status: null, q: null, from: null, to: null });
        }}
      />

      <div className="np-admin__ops-meta">
        <AdminResultMeta shown={leads.length} total={total} loading={loading} />
      </div>

      {error ? <AdminFlash tone="err">{error}</AdminFlash> : null}
      {toast ? (
        <AdminFlash tone={toast.startsWith("Не") ? "err" : "ok"}>{toast}</AdminFlash>
      ) : null}

      <AdminBulkBar count={selected.length} onClear={() => setSelected([])}>
        <button
          type="button"
          className="np-admin__btn np-admin__btn--ghost np-admin__btn--sm"
          disabled={bulkBusy}
          onClick={() => void bulkStatus("in_progress")}
        >
          В работу
        </button>
        <button
          type="button"
          className="np-admin__btn np-admin__btn--ghost np-admin__btn--sm"
          disabled={bulkBusy}
          onClick={() => void bulkStatus("done")}
        >
          Готово
        </button>
        <button
          type="button"
          className="np-admin__btn np-admin__btn--ghost np-admin__btn--sm"
          disabled={bulkBusy}
          onClick={() => void bulkStatus("new")}
        >
          Снова «новая»
        </button>
      </AdminBulkBar>

      <AdminPanel body={false}>
        <div className="np-admin__table-wrap">
          <table className="np-admin__table np-admin__table--ops">
            <thead>
              <tr>
                <th className="np-admin__th-check">
                  <button
                    type="button"
                    className={`np-admin__checkbtn${allSelected ? " is-on" : ""}${!allSelected && someSelected ? " is-mid" : ""}`}
                    onClick={toggleAll}
                    aria-label="Выбрать все на странице"
                  />
                </th>
                <AdminSortTh
                  label="Клиент"
                  active={sort === "name"}
                  dir={dir}
                  onClick={() => toggleSort("name")}
                />
                <th>Сообщение</th>
                <AdminSortTh
                  label="Статус"
                  active={sort === "status"}
                  dir={dir}
                  onClick={() => toggleSort("status")}
                />
                <th>Заметка</th>
                <AdminSortTh
                  label="Дата"
                  active={sort === "createdAt"}
                  dir={dir}
                  onClick={() => toggleSort("createdAt")}
                />
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id} className={selected.includes(lead.id) ? "is-selected" : undefined}>
                  <td className="np-admin__th-check">
                    <button
                      type="button"
                      className={`np-admin__checkbtn${selected.includes(lead.id) ? " is-on" : ""}`}
                      onClick={() => toggleOne(lead.id)}
                      aria-label={`Выбрать ${lead.name}`}
                      aria-pressed={selected.includes(lead.id)}
                    />
                  </td>
                  <td>
                    <span className="np-admin__cell-title">{lead.name}</span>
                    <a
                      className="np-admin__cell-sub np-admin__link"
                      href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}
                    >
                      {lead.phone}
                    </a>
                  </td>
                  <td style={{ maxWidth: 240 }}>
                    <span className="np-admin__cell-sub" title={lead.message || undefined}>
                      {lead.message
                        ? lead.message.length > 100
                          ? `${lead.message.slice(0, 100)}…`
                          : lead.message
                        : "Без сообщения"}
                    </span>
                  </td>
                  <td>
                    <select
                      className="np-admin__select--status"
                      data-tone={TONE[lead.status]}
                      value={lead.status}
                      onChange={(e) =>
                        void updateLead(lead.id, {
                          status: e.target.value as Lead["status"],
                        })
                      }
                      aria-label="Статус заявки"
                    >
                      {(Object.keys(STATUS_LABEL) as Lead["status"][]).map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABEL[s]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      defaultValue={lead.note}
                      placeholder="Заметка"
                      onBlur={(e) => {
                        if (e.target.value !== lead.note) {
                          void updateLead(lead.id, { note: e.target.value });
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                      }}
                    />
                  </td>
                  <td>
                    <span
                      className="np-admin__cell-sub"
                      title={new Date(lead.createdAt).toLocaleString("ru-RU")}
                    >
                      {formatLeadDate(lead.createdAt)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!leads.length && !loading ? (
            <AdminEmpty
              title={hasFilters ? "Ничего не найдено" : "Заявок пока нет"}
              hint={
                hasFilters
                  ? "Снимите фильтры или измените период — в базе есть другие записи"
                  : "Когда посетитель отправит форму на сайте, заявка появится здесь"
              }
              action={
                hasFilters ? (
                  <button
                    type="button"
                    className="np-admin__btn"
                    onClick={() => {
                      setQ("");
                      setParams({ status: null, q: null, from: null, to: null });
                    }}
                  >
                    Сбросить фильтры
                  </button>
                ) : undefined
              }
            />
          ) : null}
          {loading && !leads.length ? (
            <div className="np-admin__empty">
              <span>Загрузка…</span>
            </div>
          ) : null}
        </div>
        {totalPages > 1 ? (
          <div className="np-admin__pager">
            <button
              type="button"
              className="np-admin__btn np-admin__btn--ghost np-admin__btn--sm"
              disabled={page <= 1}
              onClick={() => setParams({ page: String(page - 1) }, false)}
            >
              Назад
            </button>
            <span>
              {page} из {totalPages}
            </span>
            <button
              type="button"
              className="np-admin__btn np-admin__btn--ghost np-admin__btn--sm"
              disabled={page >= totalPages}
              onClick={() => setParams({ page: String(page + 1) }, false)}
            >
              Вперёд
            </button>
          </div>
        ) : null}
      </AdminPanel>
    </div>
  );
}
