import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import type { AccountsApi } from "../../../api/accounts.ts";
import type { Party, PartyKind, PartyRow } from "../../../api/accounts-books.ts";
import { errorMessage } from "../../../api/http.ts";
import { useDebouncedValue } from "../../../hooks/use-debounced-value.ts";

/** The saved entry behind a row of the list; a website customer gets one now. */
export function openParty(api: AccountsApi, kind: PartyKind, row: PartyRow): Promise<Party> {
  return row.partyId ? api.party(kind, row.partyId) : api.websiteCustomer(row.shopCustomerId!);
}

/** Finds someone in the customer or supplier list by name, phone, email or GSTIN. */
export default function PersonPicker({ api, kind, onPick }: { api: AccountsApi; kind: PartyKind; onPick: (party: Party) => void }) {
  const [text, setText] = useState("");
  const query = useDebouncedValue(text.trim(), 200);
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState<PartyRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const listId = `accounts-${kind}-options`;

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setError(null);
    api
      .parties(kind, { search: query })
      .then((page) => !cancelled && setFound(page.parties))
      .catch((err: unknown) => !cancelled && setError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [api, kind, query, open]);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  async function pick(row: PartyRow) {
    try {
      onPick(await openParty(api, kind, row));
      setText("");
      setOpen(false);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <div ref={box} className="relative">
      <Search className="pointer-events-none absolute left-3 top-[18px] size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
      <input
        value={text}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`Choose a saved ${kind}`}
        placeholder={`Choose a saved ${kind}, or type a new one below`}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setText(event.target.value);
          setOpen(true);
        }}
        onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
        className="h-9 w-full rounded-lg border border-ed-border bg-surface pl-9 pr-3 text-sm text-ink focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15"
      />
      {open && (
        <ul id={listId} role="listbox" className="absolute inset-x-0 top-10 z-20 max-h-72 overflow-y-auto rounded-lg border border-ed-border bg-surface p-1 shadow-ed-pop">
          {error && <li className="px-3 py-2 text-sm text-danger">{error}</li>}
          {!found && !error && <li className="px-3 py-2 text-sm text-ink-muted">Loading…</li>}
          {found?.length === 0 && <li className="px-3 py-2 text-sm text-ink-muted">{query ? `No ${kind}s match.` : `No ${kind}s saved yet.`}</li>}
          {found?.map((row) => (
            <li key={row.partyId ?? row.shopCustomerId} role="option" aria-selected={false}>
              <button
                type="button"
                onClick={() => void pick(row)}
                className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-canvas"
              >
                <span className="min-w-0">
                  <span className="block truncate text-ink">{row.name}</span>
                  <span className="block truncate text-xs text-ink-muted">{[row.phone, row.email].filter(Boolean).join(" · ") || "No phone or email"}</span>
                </span>
                {row.onWebsite && <span className="shrink-0 text-xs text-ink-muted">Website</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
