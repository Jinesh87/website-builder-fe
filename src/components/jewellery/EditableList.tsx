import { Button } from "@heroui/react";
import { ArrowDown, ArrowUp, ChevronDown, ExternalLink, Plus, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { useSavedList } from "../temple/useSavedList.ts";
import FormAlert from "../ui/FormAlert.tsx";

const iconButton = "grid size-8 place-items-center rounded-md text-ink-muted hover:bg-canvas hover:text-ink disabled:opacity-30";

type Props<T> = {
  list: ReturnType<typeof useSavedList<T>> & { draft: T[] };
  /** "collection" / "design": used in buttons and messages. */
  noun: string;
  max: number;
  make: () => T;
  /** Row summary: picture, title, one line under it, and the live page (once saved and published). */
  row: (item: T) => { image: string; title: string; line: string; href: string | null };
  /** Messages shown above the Save button (e.g. "Every design needs a title"); saving waits until there are none. */
  problems: string[];
  saved: string;
  note?: ReactNode;
  editor: (item: T, set: (patch: Partial<T>) => void) => ReactNode;
};

/** Shop → Collections / Portfolio: rows that open into their editor, reorderable, saved together. */
export default function EditableList<T>({ list, noun, max, make, row, problems, saved, note, editor }: Props<T>) {
  const [open, setOpen] = useState<number | null>(null);
  // Editors keep some typed text of their own: a new version starts them afresh after saving or discarding.
  const [version, setVersion] = useState(0);
  const { draft } = list;
  const label = noun.charAt(0).toUpperCase() + noun.slice(1);

  function move(index: number, delta: -1 | 1) {
    list.move(index, delta);
    setOpen(open === index ? index + delta : open === index + delta ? index : open);
    setVersion((v) => v + 1);
  }

  return (
    <>
      {draft.map((item, index) => {
        const expanded = open === index;
        const r = row(item);
        return (
          <section key={`${index}-${version}`} className="rounded-xl border border-line bg-surface">
            <div className="flex items-center gap-2 p-4">
              <button type="button" className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => setOpen(expanded ? null : index)}>
                {r.image ? <img src={r.image} alt="" className="h-12 w-12 shrink-0 rounded-md object-cover" /> : <div className="h-12 w-12 shrink-0 rounded-md bg-canvas" />}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink">{r.title || `New ${noun}`}</span>
                  <span className="block truncate text-xs text-ink-muted">{r.line}</span>
                </span>
                <ChevronDown className={`ml-auto size-4 shrink-0 text-ink-muted transition-transform ${expanded ? "rotate-180" : ""}`} />
              </button>
              {r.href && (
                <a href={r.href} target="_blank" rel="noreferrer" aria-label={`Open the ${r.title} page`} className={iconButton}>
                  <ExternalLink className="size-4" />
                </a>
              )}
              <button type="button" aria-label="Move up" className={iconButton} disabled={index === 0} onClick={() => move(index, -1)}>
                <ArrowUp className="size-4" />
              </button>
              <button type="button" aria-label="Move down" className={iconButton} disabled={index === draft.length - 1} onClick={() => move(index, 1)}>
                <ArrowDown className="size-4" />
              </button>
              <button
                type="button"
                aria-label={`Remove ${r.title || noun}`}
                className={`${iconButton} hover:text-ed-danger`}
                onClick={() => {
                  list.change(draft.filter((_, i) => i !== index));
                  setOpen(null);
                }}
              >
                <Trash2 className="size-4" />
              </button>
            </div>
            {expanded && <div className="space-y-3 border-t border-line p-5">{editor(item, (patch) => list.edit(index, patch))}</div>}
          </section>
        );
      })}

      <Button
        size="sm"
        variant="secondary"
        isDisabled={draft.length >= max}
        onPress={() => {
          list.change([...draft, make()]);
          setOpen(draft.length);
        }}
      >
        <Plus className="size-4" /> Add a {noun}
      </Button>

      {list.error && <FormAlert status="danger">{list.error}</FormAlert>}
      {list.done && !list.dirty && <FormAlert status="success">{saved}</FormAlert>}
      {problems.map((p) => (
        <p key={p} className="text-sm text-ed-danger">
          {p}
        </p>
      ))}
      {note && <p className="text-xs text-ink-muted">{note}</p>}
      <div className="flex gap-2">
        <Button
          onPress={async () => {
            await list.submit();
            setVersion((v) => v + 1);
          }}
          isDisabled={!list.dirty || problems.length > 0 || list.saving}
          isPending={list.saving}
        >
          Save {label.toLowerCase()}s
        </Button>
        <Button
          variant="ghost"
          isDisabled={!list.dirty || list.saving}
          onPress={() => {
            list.discard();
            setVersion((v) => v + 1);
          }}
        >
          Discard changes
        </Button>
      </div>
    </>
  );
}
