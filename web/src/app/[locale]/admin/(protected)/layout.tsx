import { AdminNav } from "@/components/admin/AdminNav";

export default async function AdminProtectedLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return (
    <div className="np-admin__shell">
      <AdminNav locale={locale} />
      <div className="np-admin__main">{children}</div>
    </div>
  );
}
