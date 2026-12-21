import type { ReactNode } from "react";
import { Button, Spinner } from "@heroui/react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { useSavedList } from "../temple/useSavedList.ts";
import FormAlert from "../ui/FormAlert.tsx";

type Props<T> = {
  title: string;
  about: string;
  /** "class", "document", "news item" */
  noun: string;
  max: number;
  list: ReturnType<typeof useSavedList<T>>;
  empty: () => T;
  name: (item: T) => string;
  /** False when a needed field is empty. */
  complete: (item: T) => boolean;
  /** News is ordered by date instead. */
  sortable?: boolean;
  /** The items themselves stay; only their fields change. */
  fixed?: boolean;
  children: (item: T, set: (patch: Partial<T>) => void) => ReactNode;
};

const iconButton = "grid size-8 place-items-center rounded-md text-ink-muted hover:bg-canvas hover:text-ink disabled:opacity-40";

/** An editable, saved list of a school site (classes, downloads, news). */
export default function SchoolListPanel<T>({ title, about, noun, max, list, empty, name, complete, sortable = true, fixed = false, children }: Props<T>) {
  const { draft } = list;
  if (!draft) return list.error ? <FormAlert status="danger">{list.error}</FormAlert> : <Spinner size="sm" />;
  const missing = draft.some((item) => !complete(item));
  return (
    <div className="max-w-3xl space-y-4">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        <p className="mt-1 text-sm text-ink-body">{about}</p>
      </section>
      {draft.map((item, index) => {
        const label = name(item) || `New ${noun}`;
        return (
          <section key={index} className="space-y-3 rounded-xl border border-line bg-surface p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-ink">{label}</span>
              <span className={fixed ? "hidden" : "flex items-center"}>
                {sortable && (
                  <>
                    <button type="button" aria-label={`Move ${label} up`} disabled={index === 0} className={iconButton} onClick={() => list.move(index, -1)}>
                      <ArrowUp className="size-4" />
                    </button>
                    <button type="button" aria-label={`Move ${label} down`} disabled={index === draft.length - 1} className={iconButton} onClick={() => list.move(index, 1)}>
                      <ArrowDown className="size-4" />
                    </button>
                  </>
                )}
                <button type="button" aria-label={`Remove ${label}`} className={iconButton} onClick={() => list.change(draft.filter((_, i) => i !== index))}>
                  <Trash2 className="size-4" />
                </button>
              </span>
            </div>
            {children(item, (patch) => list.edit(index, patch))}
          </section>
        );
      })}
      {!fixed && (
        <Button size="sm" variant="secondary" isDisabled={draft.length >= max} onPress={() => list.change(sortable ? [...draft, empty()] : [empty(), ...draft])}>
          <Plus className="size-4" /> Add a {noun}
        </Button>
      )}
      {list.error && <FormAlert status="danger">{list.error}</FormAlert>}
      {list.done && !list.dirty && <FormAlert status="success">Saved. The website shows it now.</FormAlert>}
      {missing && <p className="text-sm text-ed-danger">Fill the name{sortable ? "" : " and date"} of every {noun}.</p>}
      <div className="flex gap-2">
        <Button onPress={list.submit} isDisabled={!list.dirty || missing || list.saving} isPending={list.saving}>
          Save
        </Button>
        <Button variant="ghost" isDisabled={!list.dirty || list.saving} onPress={list.discard}>
          Discard changes
        </Button>
      </div>
    </div>
  );
}
