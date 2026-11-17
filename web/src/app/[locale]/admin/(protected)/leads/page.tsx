import { Suspense } from "react";
import AdminLeadsPage from "./LeadsClient";

export default function LeadsPage() {
  return (
    <Suspense
      fallback={
        <div className="np-admin__empty">
          <span>Загрузка заявок…</span>
        </div>
      }
    >
      <AdminLeadsPage />
    </Suspense>
  );
}
