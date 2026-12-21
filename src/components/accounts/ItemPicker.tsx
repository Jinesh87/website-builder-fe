import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import type { AccountsApi, AccountsItem, ItemType } from "../../api/accounts.ts";
import { errorMessage } from "../../api/http.ts";
import { useDebouncedValue } from "../../hooks/use-debounced-value.ts";
import { formatInr } from "../shop/shop-format.ts";
import type { PickedItem } from "./accounts-draft.ts";

/** Finds an item by name, SKU or barcode and adds it to an invoice or purchase. Enter picks the first match, so a scanner works. */
export default function ItemPicker({
  api,
  type,
  showCost = false,
  onPick,
}: {
  api: AccountsApi;
  type?: ItemType;
  /** Purchases show what the item cost instead of its price. */
  showCost?: boolean;
  onPick: (picked: PickedItem) => void;
}) {
  const [text, setText] = useState("");
  const query = useDebouncedValue(text.trim(), 200);
  const [found, setFound] = useState<{ query: string; items: AccountsItem[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  // Enter pressed before the results arrived (a barcode scanner types and presses Enter at once).
  const enterFor = useRef<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setError(null);
    api
      .items({ search: query, type })
      .then((page) => !cancelled && setFound({ query, items: page.items }))
      .catch((err: unknown) => !cancelled && setError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [api, type, query, open]);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const options: PickedItem[] = (found?.items ?? []).flatMap((item) => item.variants.map((variant) => ({ item, variant })));
  const ready = found !== null && found.query === text.trim();

  function pick(picked: PickedItem) {
    enterFor.current = null;
    onPick(picked);
    setText("");
    setOpen(false);
  }

  /** The exact barcode or SKU when one was typed, else the first match. */
  function best(): PickedItem | undefined {
    const code = text.trim().toLowerCase();
    return options.find(({ variant }) => variant.barcode?.toLowerCase() === code || variant.sku?.toLowerCase() === code) ?? options[0];
  }

  useEffect(() => {
    if (!ready || enterFor.current === null || enterFor.current !== text.trim()) return;
    const match = best();
    enterFor.current = null;
    if (match) pick(match);
  });

  return (
    <div ref={box} className="relative">
      <Search className="pointer-events-none absolute left-3 top-[18px] size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
      <input
        value={text}
        role="combobox"
        aria-expanded={open}
        aria-controls="accounts-item-options"
        aria-label="Add an item"
        placeholder="Add an item: type a name or SKU, or scan a barcode"
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setText(event.target.value);
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
          if (event.key !== "Enter") return;
          event.preventDefault();
          if (!text.trim()) return;
          const match = ready ? best() : undefined;
          if (match) pick(match);
          else if (!ready) enterFor.current = text.trim();
        }}
        className="h-9 w-full rounded-lg border border-ed-border bg-surface pl-9 pr-3 text-sm text-ink focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15"
      />
      {open && (
        <ul
          id="accounts-item-options"
          role="listbox"
          className="absolute inset-x-0 top-10 z-20 max-h-72 overflow-y-auto rounded-lg border border-ed-border bg-surface p-1 shadow-ed-pop"
        >
          {error && <li className="px-3 py-2 text-sm text-danger">{error}</li>}
          {!found && !error && <li className="px-3 py-2 text-sm text-ink-muted">Loading…</li>}
          {found && options.length === 0 && (
            <li className="px-3 py-2 text-sm text-ink-muted">{query ? "No items match." : "No items yet. Add one under Items first."}</li>
          )}
          {options.map(({ item, variant }) => (
            <li key={variant.id} role="option" aria-selected={false}>
              <button
                type="button"
                onClick={() => pick({ item, variant })}
                className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-canvas"
              >
                <span className="min-w-0">
                  <span className="block truncate text-ink">
                    {item.name}
                    {variant.name !== "Standard" && <span className="text-ink-muted"> · {variant.name}</span>}
                  </span>
                  <span className="block text-xs text-ink-muted">{item.type === "service" ? "Service" : `${variant.quantity} in stock`}</span>
                </span>
                <span className="shrink-0 tabular-nums text-ink-body">
                  {showCost ? (variant.costPaise === null ? "No cost yet" : `Cost ${formatInr(variant.costPaise)}`) : formatInr(variant.payablePaise)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
