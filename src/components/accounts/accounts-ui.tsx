import type { ReactNode } from "react";
import { Button, Spinner } from "@heroui/react";
import { ChevronLeft } from "lucide-react";
import FormAlert from "../ui/FormAlert.tsx";

/** A bordered Accounts block: title, what it's for, and buttons on the right. */
export function Card({ title, text, actions, children }: { title: string; text?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-ink">{title}</h3>
          {text && <p className="mt-0.5 text-xs text-ink-muted">{text}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  );
}

/** The error, spinner or empty text of a list, whichever applies. */
export function ListState({ error, loading, empty }: { error: string | null; loading: boolean; empty: string | null }) {
  if (error) {
    return (
      <div className="px-5 py-4">
        <FormAlert status="danger">{error}</FormAlert>
      </div>
    );
  }
  if (loading) {
    return (
      <div className="grid place-items-center py-12">
        <Spinner aria-label="Loading" />
      </div>
    );
  }
  return empty ? <p className="px-5 py-10 text-center text-sm text-ink-muted">{empty}</p> : null;
}

export function Pager({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
      <p className="text-xs text-ink-muted">
        Page {page} of {pages} · {total} in all
      </p>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" isDisabled={page <= 1} onPress={() => onPage(page - 1)}>
          Previous
        </Button>
        <Button size="sm" variant="outline" isDisabled={page >= pages} onPress={() => onPage(page + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}

export function BackButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <button type="button" onClick={onPress} className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink">
      <ChevronLeft className="size-4" aria-hidden /> {label}
    </button>
  );
}

/** A small input inside a table row; `label` is read out, not shown. */
export function CellInput({
  label,
  value,
  onChange,
  invalid = false,
  width = "w-24",
  text = false,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  width?: string;
  /** Words rather than a number: left-aligned, with the normal keyboard. */
  text?: boolean;
  placeholder?: string;
}) {
  return (
    <input
      aria-label={label}
      aria-invalid={invalid || undefined}
      inputMode={text ? "text" : "decimal"}
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`h-9 ${width} rounded-lg border bg-surface px-2.5 ${text ? "text-left" : "text-right tabular-nums"} text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-ed-accent/15 ${
        invalid ? "border-ed-danger" : "border-ed-border focus:border-ed-accent"
      }`}
    />
  );
}

export function CheckRow({ checked, onChange, children }: { checked: boolean; onChange: (value: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex items-start gap-2 text-sm text-ink">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 size-4 accent-ink" />
      <span>{children}</span>
    </label>
  );
}

/** A date box with its label, for days up to `max`. */
export function DateInput({
  label,
  value,
  onChange,
  min,
  max,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-ink">{label}</span>
      <input
        type="date"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink"
      />
    </label>
  );
}

export type SaveMessage = { status: "success" | "danger"; text: string } | null;

/** A settings card's Save button, with how the last save went above it. */
export function SaveRow({ saving, message, onSave, isDisabled = false }: { saving: boolean; message: SaveMessage; onSave: () => Promise<void>; isDisabled?: boolean }) {
  return (
    <div className="col-span-full space-y-3">
      {message && <FormAlert status={message.status}>{message.text}</FormAlert>}
      <Button size="sm" onPress={() => void onSave()} isPending={saving} isDisabled={saving || isDisabled}>
        Save
      </Button>
    </div>
  );
}
