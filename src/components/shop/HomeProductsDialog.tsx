import { useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { ArrowDown, ArrowUp, Plus, Search, X } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { HOME_PRODUCTS_MAX, shopApi, type HomeProduct } from "../../api/shop.ts";
import AppModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import { moveItem } from "./move-item.ts";

const iconButton = "grid size-8 place-items-center rounded-md text-ink-muted hover:bg-canvas hover:text-ink disabled:opacity-30";

/** Shop → Products → Arrange order: the poojas on the Home page, picked from every category, and their order. */
export default function HomeProductsDialog({ websiteId, onClose }: { websiteId: string; onClose: () => void }) {
  const [all, setAll] = useState<HomeProduct[] | null>(null);
  const [picked, setPicked] = useState<HomeProduct[]>([]);
  const [search, setSearch] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function show(list: HomeProduct[]) {
    setAll(list);
    // Nothing chosen yet: start from the ones the site shows now, so they only need moving or swapping.
    const chosen = list.filter((item) => item.picked);
    setPicked((chosen.length > 0 ? chosen : list).slice(0, HOME_PRODUCTS_MAX));
  }

  useEffect(() => {
    let live = true;
    shopApi
      .homeProducts(websiteId)
      .then((list) => live && show(list))
      .catch((caught) => {
        if (!live) return;
        setAll([]);
        setError(errorMessage(caught));
      });
    return () => {
      live = false;
    };
  }, [websiteId]);

  function change(next: HomeProduct[]) {
    setPicked(next);
    setDirty(true);
    setSaved(false);
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      show(await shopApi.saveHomeProducts(websiteId, picked.map((item) => item.id)));
      setDirty(false);
      setSaved(true);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  const full = picked.length >= HOME_PRODUCTS_MAX;
  const needle = search.trim().toLowerCase();
  const others = (all ?? []).filter(
    (item) => !picked.some((chosen) => chosen.id === item.id) && `${item.name} ${item.categoryName}`.toLowerCase().includes(needle),
  );

  return (
    <AppModal
      isOpen
      size="lg"
      title="Poojas on the Home page"
      subtitle={`Choose ${HOME_PRODUCTS_MAX} from any category and put them in order.`}
      onClose={onClose}
      isDismissable={!dirty && !saving}
      primaryAction={{ label: "Save order", onPress: save, isPending: saving, isDisabled: !dirty || saving }}
      secondaryAction={{ label: dirty ? "Cancel" : "Close", onPress: onClose, isDisabled: saving }}
    >
      {error && <div className="mb-3"><FormAlert status="danger">{error}</FormAlert></div>}
      {saved && <div className="mb-3"><FormAlert status="success">Saved. The website shows the new order within a minute.</FormAlert></div>}
      {all === null ? (
        <div className="grid place-items-center py-10"><Spinner aria-label="Loading poojas" /></div>
      ) : (
        <>
          <h4 className="text-xs font-semibold text-ink">Showing on Home ({picked.length} of {HOME_PRODUCTS_MAX})</h4>
          <ol aria-label="Showing on Home" className="mt-1 divide-y divide-line rounded-lg border border-line">
            {picked.map((item, index) => (
              <li key={item.id} className="flex items-center gap-1 px-3 py-1.5">
                <span className="w-5 shrink-0 text-sm font-semibold text-ink">{index + 1}</span>
                <Name item={item} />
                <button type="button" title="Move up" aria-label={`Move ${item.name} up`} className={iconButton} disabled={index === 0 || saving} onClick={() => change(moveItem(picked, index, index - 1))}>
                  <ArrowUp className="size-4" />
                </button>
                <button type="button" title="Move down" aria-label={`Move ${item.name} down`} className={iconButton} disabled={index === picked.length - 1 || saving} onClick={() => change(moveItem(picked, index, index + 1))}>
                  <ArrowDown className="size-4" />
                </button>
                <button type="button" title="Remove from Home" aria-label={`Remove ${item.name} from Home`} className={iconButton} disabled={saving} onClick={() => change(picked.filter((chosen) => chosen.id !== item.id))}>
                  <X className="size-4" />
                </button>
              </li>
            ))}
            {picked.length === 0 && <li className="px-3 py-3 text-sm text-ink-muted">None chosen. The website picks {HOME_PRODUCTS_MAX} by itself.</li>}
          </ol>

          <h4 className="mt-4 text-xs font-semibold text-ink">All other poojas</h4>
          {full && <p className="text-xs text-ink-muted">To add another one, first remove one above with ✕.</p>}
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search poojas"
              aria-label="Search poojas"
              className="h-9 w-full rounded-lg border border-ed-border bg-surface pl-9 pr-3 text-sm text-ink"
            />
          </div>
          <ul aria-label="All other poojas" className="mt-2 max-h-[32vh] divide-y divide-line overflow-y-auto rounded-lg border border-line">
            {others.map((item) => (
              <li key={item.id} className="flex items-center gap-2 px-3 py-1.5">
                <Name item={item} />
                <Button size="sm" variant="outline" aria-label={`Add ${item.name}`} isDisabled={full || saving} onPress={() => change([...picked, item])}>
                  <Plus className="size-4" aria-hidden /> Add
                </Button>
              </li>
            ))}
            {others.length === 0 && <li className="px-3 py-4 text-center text-sm text-ink-muted">{needle ? "No poojas match this search." : "No other poojas."}</li>}
          </ul>
        </>
      )}
    </AppModal>
  );
}

function Name({ item }: { item: HomeProduct }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block text-sm text-ink">{item.name}</span>
      <span className="block text-xs text-ink-muted">{item.categoryName}</span>
    </span>
  );
}
