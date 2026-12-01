import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/** Small building blocks shared by the Delivery tab's editors, so every card and field looks the same. */

export const deliveryField =
  "h-10 w-full min-w-0 rounded-lg border border-ed-border bg-surface px-3 text-sm font-normal text-ink disabled:opacity-50";

/** A numbered card: "2 · Prices" with a short hint under the title. */
export function DeliveryCard({
  step,
  title,
  hint,
  aside,
  children,
}: {
  step?: number;
  title: string;
  hint?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-4 rounded-xl border border-line bg-surface p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {step != null && (
            <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-canvas text-xs font-semibold text-ink">
              {step}
            </span>
          )}
          <div>
            <h3 className="text-sm font-semibold text-ink">{title}</h3>
            {hint && <p className="mt-0.5 text-xs text-ink-muted">{hint}</p>}
          </div>
        </div>
        {aside}
      </header>
      {children}
    </section>
  );
}

/** A selectable card in a pick-one group (a styled radio button). */
export function ChoiceCard({
  name,
  checked,
  disabled,
  icon: Icon,
  title,
  text,
  badge,
  onSelect,
}: {
  name: string;
  checked: boolean;
  disabled?: boolean;
  icon?: LucideIcon;
  title: string;
  text: string;
  badge?: { label: string; tone: "good" | "warn" };
  onSelect: () => void;
}) {
  return (
    <label
      className={`relative flex gap-3 rounded-lg border p-3 transition-colors ${
        checked ? "border-brand bg-brand-soft ring-1 ring-brand" : "border-line hover:border-ink-muted"
      } ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
    >
      <input type="radio" name={name} className="sr-only" checked={checked} disabled={disabled} onChange={onSelect} />
      {Icon && (
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${checked ? "bg-brand text-white" : "bg-canvas text-ink-muted"}`}
        >
          <Icon size={18} aria-hidden />
        </span>
      )}
      <span className="grid gap-0.5">
        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
          {title}
          {badge && (
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                badge.tone === "good" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
              }`}
            >
              {badge.label}
            </span>
          )}
        </span>
        <span className="text-xs font-normal text-ink-muted">{text}</span>
      </span>
    </label>
  );
}

/** A rupee amount box with a ₹ in front. */
export function MoneyInput({
  label,
  value,
  placeholder,
  disabled,
  hint,
  className = "",
  onChange,
}: {
  label?: string;
  value: string;
  placeholder?: string;
  disabled?: boolean;
  hint?: ReactNode;
  className?: string;
  onChange: (value: string) => void;
}) {
  const box = (
    <span className="relative block">
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-ink-muted">₹</span>
      <input
        aria-label={label ? undefined : placeholder}
        type="number"
        min={0}
        step="0.01"
        inputMode="decimal"
        placeholder={placeholder}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={`${deliveryField} pl-7`}
      />
    </span>
  );
  if (!label) return <span className={className}>{box}</span>;
  return (
    <label className={`grid content-start gap-1 text-sm font-medium text-ink ${className}`}>
      {label}
      {box}
      {hint && <span className="text-xs font-normal text-ink-muted">{hint}</span>}
    </label>
  );
}
