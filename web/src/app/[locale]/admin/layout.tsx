export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="np-admin">{children}</div>;
}
