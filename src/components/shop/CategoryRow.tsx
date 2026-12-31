import { useRef, useState } from "react";
import Allowed from "../../auth/Allowed.tsx";
import { Button } from "@heroui/react";
import { Eye, EyeOff, ImagePlus, Pencil, Trash2, X } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { mediaApi, uploadProblem } from "../../api/media.ts";
import { shopApi, type ShopCategory } from "../../api/shop.ts";
import { optimizeImageToWebP } from "../../utils/image-optimizer.ts";

const inputClass = "h-9 min-w-0 rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink";

type Draft = { name: string; group: string; note: string; sortOrder: string; imageMediaId: string | null; imageUrl: string | null };

function draftOf(category: ShopCategory): Draft {
  return {
    name: category.name,
    group: category.group ?? "",
    note: category.note ?? "",
    sortOrder: String(category.sortOrder ?? 0),
    imageMediaId: category.imageMediaId ?? null,
    imageUrl: category.imageUrl ?? null,
  };
}

/**
 * One category in Shop → Category: name, product count and how it shows on the site
 * (shelf group, tile note, tile photo, order). Templates such as ARA Shops build their
 * category tiles and menu from these.
 */
export default function CategoryRow({
  websiteId,
  clientId,
  category,
  groups,
  displayOptions = true,
  showGroup = displayOptions,
  fixedGroups = null,
  onSaved,
  onDelete,
}: {
  websiteId: string;
  clientId: string;
  category: ShopCategory;
  /** Group names already used by other categories, offered as suggestions. */
  groups: string[];
  /** Group, note and photo for category tiles (ARA-type shops); other shops edit name and order only. */
  displayOptions?: boolean;
  /** The group field and badge; also on for shops whose categories already use groups (e.g. Temple Connect). */
  showGroup?: boolean;
  /** Groups to pick from instead of typing one (Temple Connect's three page groups). */
  fixedGroups?: readonly string[] | null;
  onSaved: (category: ShopCategory) => void;
  onDelete: (category: ShopCategory) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => draftOf(category));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const listId = `category-groups-${category.id}`;

  function open() {
    setDraft(draftOf(category));
    setError(null);
    setEditing(true);
  }

  async function pickPhoto(file: File | undefined) {
    if (!file) return;
    const problem = uploadProblem(file, "IMAGE");
    if (problem) {
      setError(problem);
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const { file: optimized } = await optimizeImageToWebP(file, { quality: 0.85, maxWidth: 800, maxHeight: 800 });
      const uploaded = await mediaApi.upload({ file: optimized, clientId, websiteId, altText: draft.name || category.name });
      setDraft((current) => ({ ...current, imageMediaId: uploaded.id, imageUrl: uploaded.url }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const hidden = category.visible === false;

  async function toggleVisible() {
    setSaving(true);
    setError(null);
    try {
      onSaved(await shopApi.updateCategory(websiteId, category.id, { name: category.name, visible: hidden }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function save() {
    const name = draft.name.trim();
    if (!name) {
      setError("Enter a category name");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const saved = await shopApi.updateCategory(websiteId, category.id, {
        name,
        group: draft.group.trim(),
        note: draft.note.trim(),
        sortOrder: Math.min(999, Math.max(0, Number(draft.sortOrder) || 0)),
        imageMediaId: draft.imageMediaId,
      });
      onSaved(saved);
      setEditing(false);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <li className={`rounded-lg px-2 py-1.5 hover:bg-canvas ${hidden ? "opacity-60" : ""}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {displayOptions &&
            (category.imageUrl ? (
              <img src={category.imageUrl} alt="" className="size-8 shrink-0 rounded object-cover" />
            ) : (
              <span className="grid size-8 shrink-0 place-items-center rounded bg-canvas text-xs text-ink-muted">
                {category.name.slice(0, 1)}
              </span>
            ))}
          <span className="min-w-0 truncate text-sm text-ink">
            {category.name}
            <span className="ml-1 text-ink-muted">({category.productCount})</span>
            {showGroup && category.group && (
              <span className="ml-2 rounded bg-canvas px-1.5 py-0.5 text-xs text-ink-muted">{category.group}</span>
            )}
            {displayOptions && category.note && <span className="ml-1 text-xs text-ink-muted">· {category.note}</span>}
            {hidden && <span className="ml-2 rounded bg-canvas px-1.5 py-0.5 text-xs text-ink-muted">Hidden from site</span>}
          </span>
        </div>
        <div className="flex shrink-0 gap-1">
          <Allowed to="sales.products">
          <button
            type="button"
            onClick={() => void toggleVisible()}
            disabled={saving}
            aria-label={hidden ? `Show ${category.name} on the site` : `Hide ${category.name} from the site`}
            title={hidden ? "Hidden from the site. Click to show" : "Shown on the site. Click to hide"}
            className="grid size-7 place-items-center rounded text-ink-muted hover:bg-canvas hover:text-ink disabled:opacity-50"
          >
            {hidden ? <EyeOff className="size-3.5" aria-hidden /> : <Eye className="size-3.5" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={editing ? () => setEditing(false) : open}
            aria-label={editing ? `Close ${category.name}` : `Edit ${category.name}`}
            className="grid size-7 place-items-center rounded text-ink-muted hover:bg-canvas hover:text-ink"
          >
            {editing ? <X className="size-3.5" aria-hidden /> : <Pencil className="size-3.5" aria-hidden />}
          </button>
          </Allowed>
          <Allowed to="sales.delete">
          <button
            type="button"
            onClick={() => onDelete(category)}
            aria-label={`Delete ${category.name}`}
            className="grid size-7 place-items-center rounded text-ink-muted hover:bg-danger/10 hover:text-danger"
          >
            <Trash2 className="size-3.5" aria-hidden />
          </button>
          </Allowed>
        </div>
      </div>

      {editing && (
        <div className="mt-3 grid gap-3 rounded-lg border border-line bg-surface p-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-xs font-medium text-ink">
              Name
              <input value={draft.name} maxLength={80} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={inputClass} />
            </label>
            {showGroup && (
            <label className="grid gap-1 text-xs font-medium text-ink">
              {displayOptions ? "Group on the site (e.g. Fresh meat)" : "Group on the site"}
              {fixedGroups ? (
                <select value={draft.group} onChange={(e) => setDraft({ ...draft, group: e.target.value })} className={inputClass}>
                  <option value="">No group (not shown on the site pages)</option>
                  {fixedGroups.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              ) : (
              <input
                value={draft.group}
                maxLength={60}
                list={listId}
                placeholder="No group"
                onChange={(e) => setDraft({ ...draft, group: e.target.value })}
                className={inputClass}
              />
              )}
              <datalist id={listId}>
                {groups.map((group) => (
                  <option key={group} value={group} />
                ))}
              </datalist>
            </label>
            )}
            {displayOptions && (
            <label className="grid gap-1 text-xs font-medium text-ink">
              Note under the tile (optional)
              <input
                value={draft.note}
                maxLength={60}
                placeholder="e.g. 8:00 AM"
                onChange={(e) => setDraft({ ...draft, note: e.target.value })}
                className={inputClass}
              />
            </label>
            )}
            <label className="grid gap-1 text-xs font-medium text-ink">
              Order (lower shows first)
              <input
                type="number"
                min={0}
                max={999}
                value={draft.sortOrder}
                onChange={(e) => setDraft({ ...draft, sortOrder: e.target.value })}
                className={inputClass}
              />
            </label>
          </div>
          {displayOptions && (
          <div className="flex flex-wrap items-center gap-3">
            {draft.imageUrl ? (
              <img src={draft.imageUrl} alt="" className="size-14 rounded-lg object-cover" />
            ) : (
              <span className="grid size-14 place-items-center rounded-lg bg-canvas text-[11px] text-ink-muted">No photo</span>
            )}
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => void pickPhoto(e.target.files?.[0])} />
            <Button size="sm" variant="outline" onPress={() => fileRef.current?.click()} isPending={uploading}>
              <ImagePlus className="size-4" aria-hidden /> {draft.imageUrl ? "Change photo" : "Add photo"}
            </Button>
            {draft.imageUrl && (
              <Button size="sm" variant="outline" onPress={() => setDraft({ ...draft, imageMediaId: null, imageUrl: null })}>
                Remove photo
              </Button>
            )}
            <span className="text-xs text-ink-muted">Without a photo, the site uses the first product photo.</span>
          </div>
          )}
          {error && <p className="text-xs text-ed-danger">{error}</p>}
          <div className="flex gap-2">
            <Button size="sm" onPress={() => void save()} isPending={saving} isDisabled={uploading}>
              Save category
            </Button>
            <Button size="sm" variant="outline" onPress={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}
