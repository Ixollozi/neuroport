import type { ReactNode } from "react";

export function AdminPageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <header className="np-admin__page-head">
      <div>
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {children ? <div className="np-admin__page-head-actions">{children}</div> : null}
    </header>
  );
}

export function AdminPanel({
  title,
  meta,
  children,
  body = true,
  footer,
  id,
}: {
  title?: string;
  meta?: string;
  children: ReactNode;
  body?: boolean;
  footer?: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className="np-admin__panel">
      {title ? (
        <div className="np-admin__panel-head">
          <h2>{title}</h2>
          {meta ? <span>{meta}</span> : null}
        </div>
      ) : null}
      {body ? <div className="np-admin__panel-body">{children}</div> : children}
      {footer ? <div className="np-admin__panel-foot">{footer}</div> : null}
    </section>
  );
}

export function AdminField({
  label,
  hint,
  full,
  children,
}: {
  label: string;
  hint?: string;
  full?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={`np-admin__field${full ? " np-admin__field--full" : ""}`}>
      <span>{label}</span>
      {children}
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

export function AdminFlash({
  tone,
  children,
}: {
  tone: "ok" | "err";
  children: ReactNode;
}) {
  return (
    <p className={`np-admin__flash np-admin__flash--${tone}`} role="status">
      {children}
    </p>
  );
}

export function AdminBadge({
  tone = "draft",
  children,
}: {
  tone?: "new" | "work" | "done" | "draft";
  children: ReactNode;
}) {
  return <span className={`np-admin__badge np-admin__badge--${tone}`}>{children}</span>;
}

export function AdminEmpty({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="np-admin__empty">
      <strong>{title}</strong>
      {hint ? <span>{hint}</span> : null}
      {action ? <div className="np-admin__empty-action">{action}</div> : null}
    </div>
  );
}

export function AdminSearch({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="np-admin__search">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
        <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

export function AdminSeg({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string; count?: number }[];
}) {
  return (
    <div className="np-admin__seg" role="tablist">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="tab"
          aria-selected={value === opt.value}
          className={value === opt.value ? "is-on" : undefined}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
          {typeof opt.count === "number" ? (
            <span className="np-admin__seg-count">{opt.count}</span>
          ) : null}
        </button>
      ))}
    </div>
  );
}

/** Quick views with counts — like saved filter tabs */
export function AdminViewTabs({
  value,
  onChange,
  views,
}: {
  value: string;
  onChange: (v: string) => void;
  views: { value: string; label: string; count?: number }[];
}) {
  return (
    <div className="np-admin__views" role="tablist">
      {views.map((view) => (
        <button
          key={view.value}
          type="button"
          role="tab"
          aria-selected={value === view.value}
          className={`np-admin__view${value === view.value ? " is-on" : ""}`}
          onClick={() => onChange(view.value)}
        >
          <span>{view.label}</span>
          {typeof view.count === "number" ? (
            <em>{view.count}</em>
          ) : null}
        </button>
      ))}
    </div>
  );
}

export function AdminFilterChips({
  chips,
  onClearAll,
}: {
  chips: { id: string; label: string; onRemove: () => void }[];
  onClearAll?: () => void;
}) {
  if (!chips.length) return null;
  return (
    <div className="np-admin__chips">
      <span className="np-admin__chips-label">Фильтры:</span>
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          className="np-admin__chip"
          onClick={chip.onRemove}
          title="Сбросить"
        >
          {chip.label}
          <span aria-hidden>×</span>
        </button>
      ))}
      {onClearAll ? (
        <button type="button" className="np-admin__chips-clear" onClick={onClearAll}>
          Сбросить всё
        </button>
      ) : null}
    </div>
  );
}

export function AdminBulkBar({
  count,
  onClear,
  children,
}: {
  count: number;
  onClear: () => void;
  children: ReactNode;
}) {
  if (count <= 0) return null;
  return (
    <div className="np-admin__bulk" role="region" aria-label="Массовые действия">
      <div className="np-admin__bulk-info">
        <strong>{count}</strong> выбрано
        <button type="button" className="np-admin__bulk-clear" onClick={onClear}>
          Снять выбор
        </button>
      </div>
      <div className="np-admin__bulk-actions">{children}</div>
    </div>
  );
}

export function AdminResultMeta({
  shown,
  total,
  loading,
}: {
  shown: number;
  total: number;
  loading?: boolean;
}) {
  return (
    <p className="np-admin__result-meta">
      {loading
        ? "Загрузка…"
        : total === shown
          ? `${total} записей`
          : `Показано ${shown} из ${total}`}
    </p>
  );
}

export function AdminStickyBar({
  dirty,
  saving,
  onSave,
  label = "Сохранить",
}: {
  dirty: boolean;
  saving?: boolean;
  onSave: () => void;
  label?: string;
}) {
  if (!dirty) return null;
  return (
    <div className="np-admin__sticky-bar">
      <span>
        Есть несохранённые изменения <kbd>Ctrl</kbd>
        <kbd>S</kbd>
      </span>
      <button
        type="button"
        className="np-admin__btn"
        disabled={saving}
        onClick={onSave}
      >
        {saving ? "Сохраняю…" : label}
      </button>
    </div>
  );
}

export function AdminSortTh({
  label,
  active,
  dir,
  onClick,
}: {
  label: string;
  active?: boolean;
  dir?: "asc" | "desc";
  onClick?: () => void;
}) {
  if (!onClick) return <th>{label}</th>;
  return (
    <th>
      <button
        type="button"
        className={`np-admin__th-sort${active ? " is-on" : ""}`}
        onClick={onClick}
      >
        {label}
        <span aria-hidden>{active ? (dir === "asc" ? " ↑" : " ↓") : ""}</span>
      </button>
    </th>
  );
}
