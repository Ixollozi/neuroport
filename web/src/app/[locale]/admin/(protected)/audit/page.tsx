"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AdminEmpty,
  AdminPageHeader,
  AdminPanel,
  AdminSearch,
} from "@/components/admin/AdminUi";

type AuditRow = {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  createdAt: string;
  admin: { email: string } | null;
  meta: unknown;
};

const LABELS: Record<string, string> = {
  login: "Вход",
  logout: "Выход",
  "admin.password_change": "Смена пароля",
  "admin.create": "Новый менеджер",
  "lead.update": "Заявка обновлена",
  "lead.bulk_update": "Массовое обновление заявок",
  "lead.export": "Экспорт CSV",
  "settings.update": "Настройки обновлены",
  "news.create": "Новость создана",
  "news.update": "Новость изменена",
  "news.delete": "Новость удалена",
  "faq.create": "Вопрос добавлен",
  "faq.update": "Вопрос изменён",
  "faq.delete": "Вопрос удалён",
  "review.create": "Отзыв добавлен",
  "review.update": "Отзыв изменён",
  "review.delete": "Отзыв удалён",
  "institution.create": "Учреждение добавлено",
  "institution.update": "Учреждение изменено",
  "institution.delete": "Учреждение удалено",
};

const ENTITY: Record<string, string> = {
  admin: "Аккаунт",
  lead: "Заявка",
  settings: "Настройки",
  news: "Новость",
  faq: "Вопрос",
  review: "Отзыв",
  institution: "Учреждение",
};

function formatWhen(iso: string) {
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

export default function AdminAuditPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/admin/audit");
      if (!res.ok) return;
      const data = await res.json();
      setLogs(data.logs || []);
    })();
  }, []);

  const visible = useMemo(() => {
    if (!q.trim()) return logs;
    const needle = q.trim().toLowerCase();
    return logs.filter((row) => {
      const label = LABELS[row.action] || row.action;
      const hay = `${label} ${row.admin?.email || ""} ${row.entity}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [logs, q]);

  return (
    <div>
      <AdminPageHeader
        title="Аудит"
        description="Кто что менял в панели"
      />

      <div className="np-admin__toolbar">
        <AdminSearch
          value={q}
          onChange={setQ}
          placeholder="Поиск: действие, email, объект"
        />
      </div>

      <AdminPanel title="Журнал" meta={`${visible.length}`} body={false}>
        <div className="np-admin__table-wrap">
          <table className="np-admin__table">
            <thead>
              <tr>
                <th>Действие</th>
                <th>Кто</th>
                <th>Объект</th>
                <th>Когда</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.id}>
                  <td className="np-admin__cell-title">
                    {LABELS[row.action] || row.action}
                  </td>
                  <td>
                    <span className="np-admin__cell-sub">
                      {row.admin?.email || "—"}
                    </span>
                  </td>
                  <td>
                    <span className="np-admin__cell-sub">
                      {ENTITY[row.entity] || row.entity}
                      {row.entityId ? ` · ${row.entityId.slice(0, 8)}` : ""}
                    </span>
                  </td>
                  <td>
                    <span
                      className="np-admin__cell-sub"
                      title={new Date(row.createdAt).toLocaleString("ru-RU")}
                    >
                      {formatWhen(row.createdAt)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!visible.length ? (
            <AdminEmpty
              title={logs.length ? "Ничего не найдено" : "Журнал пуст"}
              hint={
                logs.length
                  ? "Измените поисковый запрос"
                  : "Действия менеджеров появятся здесь автоматически"
              }
            />
          ) : null}
        </div>
      </AdminPanel>
    </div>
  );
}
