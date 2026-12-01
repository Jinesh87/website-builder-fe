import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { shopApi, type ShopCategory } from "../../api/shop.ts";

type GroupInfo = { name: string; total: number; shown: number };

function groupsOf(categories: ShopCategory[]): GroupInfo[] {
  const byKey = new Map<string, GroupInfo>();
  for (const category of categories) {
    const name = category.group?.trim();
    if (!name) continue;
    const key = name.toLowerCase();
    const info = byKey.get(key) ?? { name, total: 0, shown: 0 };
    info.total += 1;
    if (category.visible !== false) info.shown += 1;
    byKey.set(key, info);
  }
  return [...byKey.values()];
}

/**
 * Category groups (e.g. "Fresh meat") with a show / hide switch each. Hiding a group hides every
 * category in it, so the group label, its tiles, menu links and products leave the live site.
 */
export default function CategoryGroupsBar({
  websiteId,
  categories,
  onChange,
}: {
  websiteId: string;
  categories: ShopCategory[];
  onChange: (categories: ShopCategory[]) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const groups = groupsOf(categories);
  if (groups.length === 0) return null;

  async function toggle(group: GroupInfo) {
    const visible = group.shown === 0;
    setBusy(group.name);
    setError(null);
    try {
      await shopApi.setCategoryGroupVisibility(websiteId, group.name, visible);
      const key = group.name.toLowerCase();
      onChange(categories.map((item) => (item.group?.trim().toLowerCase() === key ? { ...item, visible } : item)));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mt-4 rounded-lg border border-line p-3">
      <p className="text-xs font-medium text-ink">Groups on the site</p>
      <p className="mt-0.5 text-xs text-ink-muted">Hide a group to take all its categories and their products off the site.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {groups.map((group) => {
          const hidden = group.shown === 0;
          return (
            <button
              key={group.name}
              type="button"
              disabled={busy !== null}
              onClick={() => void toggle(group)}
              aria-label={hidden ? `Show group ${group.name}` : `Hide group ${group.name}`}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${
                hidden ? "border-line bg-canvas text-ink-muted line-through" : "border-line bg-surface text-ink"
              } disabled:opacity-60`}
            >
              {hidden ? <EyeOff className="size-3.5" aria-hidden /> : <Eye className="size-3.5" aria-hidden />}
              {group.name}
              <span className="text-ink-muted no-underline">
                {hidden ? "Hidden" : group.shown < group.total ? `${group.shown}/${group.total} shown` : "Shown"}
              </span>
            </button>
          );
        })}
      </div>
      {error && <p className="mt-2 text-xs text-ed-danger">{error}</p>}
    </div>
  );
}
