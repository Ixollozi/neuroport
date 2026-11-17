"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Settings,
  Newspaper,
  HelpCircle,
  MessageSquareQuote,
  Building2,
  UserCog,
  ScrollText,
  LogOut,
} from "lucide-react";

const groups = [
  {
    title: "Операции",
    items: [
      { href: "", label: "Обзор", icon: LayoutDashboard },
      { href: "leads", label: "Заявки", icon: ClipboardList },
      { href: "settings", label: "Настройки", icon: Settings },
    ],
  },
  {
    title: "Контент",
    items: [
      { href: "news", label: "Новости", icon: Newspaper },
      { href: "faq", label: "Вопросы", icon: HelpCircle },
      { href: "reviews", label: "Отзывы", icon: MessageSquareQuote },
      { href: "institutions", label: "Учреждения", icon: Building2 },
    ],
  },
  {
    title: "Система",
    items: [
      { href: "account", label: "Аккаунт", icon: UserCog },
      { href: "audit", label: "Аудит", icon: ScrollText },
    ],
  },
];

export function AdminNav({ locale }: { locale: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const base = `/${locale}/admin`;
  const [email, setEmail] = useState("");
  const [newLeads, setNewLeads] = useState(0);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/admin/me");
      if (!res.ok) return;
      const data = await res.json();
      setEmail(data.email || "");
    })();
  }, []);

  useEffect(() => {
    let alive = true;
    async function loadCount() {
      const res = await fetch("/api/admin/leads?page=1&pageSize=1");
      if (!res.ok || !alive) return;
      const data = await res.json();
      setNewLeads(data.counters?.new || 0);
    }
    void loadCount();
    const t = window.setInterval(loadCount, 30000);
    const onRefresh = () => void loadCount();
    window.addEventListener("np-admin-leads", onRefresh);
    return () => {
      alive = false;
      window.clearInterval(t);
      window.removeEventListener("np-admin-leads", onRefresh);
    };
  }, [pathname]);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push(`${base}/login`);
    router.refresh();
  }

  return (
    <aside className="np-admin__nav">
      <div className="np-admin__brand">
        <div className="np-admin__brand-mark">NP</div>
        <div className="np-admin__brand-text">
          <strong>NeyroPort</strong>
          <span>Панель управления</span>
        </div>
      </div>

      {groups.map((group) => (
        <div key={group.title}>
          <p className="np-admin__nav-group">{group.title}</p>
          {group.items.map((item) => {
            const href = item.href ? `${base}/${item.href}` : base;
            const active =
              item.href === ""
                ? pathname === base || pathname === `${base}/`
                : pathname.includes(`/admin/${item.href}`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href || "home"}
                href={href}
                className={`np-admin__nav-link${active ? " is-active" : ""}`}
              >
                <Icon aria-hidden strokeWidth={1.75} />
                <span className="np-admin__nav-label">{item.label}</span>
                {item.href === "leads" && newLeads > 0 ? (
                  <span className="np-admin__nav-count">{newLeads}</span>
                ) : null}
              </Link>
            );
          })}
        </div>
      ))}

      <div className="np-admin__nav-foot">
        {email ? (
          <p className="np-admin__nav-user" title={email}>
            {email}
          </p>
        ) : null}
        <button type="button" className="np-admin__nav-link" onClick={logout}>
          <LogOut aria-hidden strokeWidth={1.75} />
          Выйти
        </button>
      </div>
    </aside>
  );
}
