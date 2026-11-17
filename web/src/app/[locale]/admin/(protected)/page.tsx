"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AdminBadge,
  AdminEmpty,
  AdminPageHeader,
  AdminPanel,
} from "@/components/admin/AdminUi";

type Counters = { new: number; in_progress: number; done: number; total: number };
type Lead = {
  id: string;
  name: string;
  phone: string;
  message: string;
  status: "new" | "in_progress" | "done";
  createdAt: string;
};

export default function AdminDashboardPage() {
  const params = useParams<{ locale: string }>();
  const locale = params.locale || "ru";
  const base = `/${locale}/admin`;

  const [counters, setCounters] = useState<Counters>({
    new: 0,
    in_progress: 0,
    done: 0,
    total: 0,
  });
  const [todayCount, setTodayCount] = useState(0);
  const [queue, setQueue] = useState<Lead[]>([]);
  const [cms, setCms] = useState({ news: 0, faq: 0, reviews: 0, institutions: 0 });
  const [loading, setLoading] = useState(true);
  const today = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  })();

  useEffect(() => {
    void (async () => {
      setLoading(true);
      try {
        const [leadsRes, todayRes, queueRes, newsRes, faqRes, reviewsRes, instRes] =
          await Promise.all([
            fetch("/api/admin/leads?page=1&pageSize=1"),
            fetch(`/api/admin/leads?page=1&pageSize=1&from=${today}&to=${today}`),
            fetch("/api/admin/leads?status=new&page=1&pageSize=8"),
            fetch("/api/admin/news"),
            fetch("/api/admin/faq"),
            fetch("/api/admin/reviews"),
            fetch("/api/admin/institutions"),
          ]);
        if (leadsRes.ok) {
          const data = await leadsRes.json();
          if (data.counters) setCounters(data.counters);
        }
        if (todayRes.ok) {
          const data = await todayRes.json();
          setTodayCount(data.total || 0);
        }
        if (queueRes.ok) {
          const data = await queueRes.json();
          setQueue(data.leads || []);
        }
        const [news, faq, reviews, inst] = await Promise.all([
          newsRes.ok ? newsRes.json() : null,
          faqRes.ok ? faqRes.json() : null,
          reviewsRes.ok ? reviewsRes.json() : null,
          instRes.ok ? instRes.json() : null,
        ]);
        setCms({
          news: news?.posts?.length || 0,
          faq: faq?.items?.length || 0,
          reviews: reviews?.items?.length || 0,
          institutions: inst?.items?.length || 0,
        });
      } finally {
        setLoading(false);
      }
    })();
  }, [today]);

  return (
    <div>
      <AdminPageHeader
        title="Обзор"
        description="Очередь и быстрый вход в разделы"
      >
        <Link className="np-admin__btn" href={`${base}/leads?status=new`}>
          Разобрать новые
        </Link>
      </AdminPageHeader>

      <div className="np-admin__dash-grid">
        <Link
          href={`${base}/leads?status=new`}
          className="np-admin__dash-card np-admin__dash-card--accent"
        >
          <span>Новые заявки</span>
          <strong>{loading ? "…" : counters.new}</strong>
          <em>Открыть очередь →</em>
        </Link>
        <Link href={`${base}/leads?status=in_progress`} className="np-admin__dash-card">
          <span>В работе</span>
          <strong>{loading ? "…" : counters.in_progress}</strong>
          <em>Продолжить →</em>
        </Link>
        <Link href={`${base}/leads`} className="np-admin__dash-card">
          <span>Всего</span>
          <strong>{loading ? "…" : counters.total}</strong>
          <em>Все заявки →</em>
        </Link>
        <Link href={`${base}/leads?from=${today}&to=${today}`} className="np-admin__dash-card">
          <span>Сегодня</span>
          <strong>{loading ? "…" : todayCount}</strong>
          <em>За сегодня →</em>
        </Link>
      </div>

      <div className="np-admin__stack" style={{ marginTop: 16 }}>
        <AdminPanel
          title="Очередь новых"
          meta={loading ? "…" : `${queue.length}`}
          body={false}
          footer={
            <Link className="np-admin__btn np-admin__btn--ghost np-admin__btn--sm" href={`${base}/leads?status=new`}>
              Все новые
            </Link>
          }
        >
          <div className="np-admin__table-wrap">
            <table className="np-admin__table np-admin__table--ops">
              <thead>
                <tr>
                  <th>Клиент</th>
                  <th>Сообщение</th>
                  <th>Статус</th>
                  <th>Когда</th>
                </tr>
              </thead>
              <tbody>
                {queue.map((lead) => (
                  <tr key={lead.id}>
                    <td>
                      <Link className="np-admin__cell-title" href={`${base}/leads?status=new&q=${encodeURIComponent(lead.phone)}`}>
                        {lead.name}
                      </Link>
                      <a className="np-admin__cell-sub np-admin__link" href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}>
                        {lead.phone}
                      </a>
                    </td>
                    <td>
                      <span className="np-admin__cell-sub">
                        {lead.message || "Без сообщения"}
                      </span>
                    </td>
                    <td>
                      <AdminBadge tone="new">Новая</AdminBadge>
                    </td>
                    <td>
                      <span className="np-admin__cell-sub">
                        {new Date(lead.createdAt).toLocaleString("ru-RU", {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && !queue.length ? (
              <AdminEmpty title="Новых нет" hint="Все заявки обработаны или очередь пуста" />
            ) : null}
          </div>
        </AdminPanel>

        <AdminPanel title="Контент">
          <div className="np-admin__dash-actions">
            <Link className="np-admin__btn np-admin__btn--ghost" href={`${base}/settings`}>
              Настройки
            </Link>
            <Link className="np-admin__btn np-admin__btn--ghost" href={`${base}/news`}>
              Новости · {cms.news}
            </Link>
            <Link className="np-admin__btn np-admin__btn--ghost" href={`${base}/faq`}>
              Вопросы · {cms.faq}
            </Link>
            <Link className="np-admin__btn np-admin__btn--ghost" href={`${base}/reviews`}>
              Отзывы · {cms.reviews}
            </Link>
            <Link className="np-admin__btn np-admin__btn--ghost" href={`${base}/institutions`}>
              Учреждения · {cms.institutions}
            </Link>
          </div>
        </AdminPanel>
      </div>
    </div>
  );
}
