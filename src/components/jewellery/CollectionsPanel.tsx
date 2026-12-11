import { Spinner } from "@heroui/react";
import { useEffect, useState } from "react";
import {
  JEWELLERY_CATEGORIES,
  JEWELLERY_COLLECTIONS_MAX,
  emptyCollection,
  jewelleryApi,
  type JewelleryCollection,
  type JewelleryProject,
} from "../../api/jewellery.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import { getLiveSiteUrl } from "../../utils/live-url.ts";
import { ImageField, TextField, labelClass } from "../institute/institute-fields.tsx";
import { useSavedList } from "../temple/useSavedList.ts";
import FormAlert from "../ui/FormAlert.tsx";
import EditableList from "./EditableList.tsx";
import { AreaField, CategoryField, Check } from "./jewellery-fields.tsx";

/** Shop → Collections (Jewellery Brand template): each collection has its own page listing its designs. */
export default function CollectionsPanel({ website }: { website: WebsiteDetail }) {
  const api = jewelleryApi(website.id);
  const list = useSavedList<JewelleryCollection>(api.collections, api.saveCollections, website.id);
  const [designs, setDesigns] = useState<JewelleryProject[]>([]);
  const liveUrl = website.publishedAt ? getLiveSiteUrl(website.subdomain, website.customDomain) : null;
  useEffect(() => {
    api.portfolio().then(setDesigns).catch(() => setDesigns([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [website.id]);
  const { draft } = list;

  if (!draft) return list.error ? <FormAlert status="danger">{list.error}</FormAlert> : <Spinner size="sm" />;

  const names = draft.map((c) => c.name.trim().toLowerCase());
  const problems = [
    ...(names.some((n) => !n) ? ["Every collection needs a name."] : []),
    ...(names.some((n, i) => n && names.indexOf(n) !== i) ? ["Two collections have the same name."] : []),
  ];

  return (
    <div className="max-w-3xl space-y-4">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">Collections</h2>
        <p className="mt-1 text-sm text-ink-body">
          Collections show on the Home and Collections pages, filtered by their category. Each one gets its own page with the
          designs you pick from the Portfolio. Hidden collections stay here but leave the website.
        </p>
      </section>
      <EditableList
        list={{ ...list, draft }}
        noun="collection"
        max={JEWELLERY_COLLECTIONS_MAX}
        make={emptyCollection}
        problems={problems}
        saved="Saved. The website shows the collections now."
        note="Removing a collection takes its page off the website. Its designs stay in the Portfolio."
        row={(c) => ({
          image: c.cover.url,
          title: c.name,
          line: [c.category, `${c.designs.length} ${c.designs.length === 1 ? "design" : "designs"}`, c.visible ? "" : "Hidden"].filter(Boolean).join(" · "),
          href: c.id && liveUrl && c.visible ? `${liveUrl}/collection-${c.id}` : null,
        })}
        editor={(c, set) => (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Collection name" value={c.name} max={120} placeholder="Lumière" onChange={(name) => set({ name })} />
              <CategoryField label="Category" value={c.category} options={JEWELLERY_CATEGORIES} onChange={(category) => set({ category })} />
            </div>
            <AreaField label="Description" value={c.description} max={600} placeholder="Solitaires and slender bands that catch morning light." onChange={(description) => set({ description })} />
            <ImageField clientId={website.clientId} websiteId={website.id} value={c.cover} onChange={(cover) => set({ cover })} />
            <DesignPicker designs={designs} value={c.designs} onChange={(ids) => set({ designs: ids })} />
            <Check label="Show on the website" checked={c.visible} onChange={(visible) => set({ visible })} />
          </>
        )}
      />
    </div>
  );
}

/** Designs in a collection, in portfolio order. New designs appear here after the Portfolio is saved. */
function DesignPicker(props: { designs: JewelleryProject[]; value: string[]; onChange: (ids: string[]) => void }) {
  const saved = props.designs.filter((d) => d.id);
  return (
    <div className={labelClass}>
      Designs in this collection
      {saved.length === 0 ? (
        <span className="font-normal text-ink-muted">Add designs in Shop → Portfolio first.</span>
      ) : (
        <div className="grid max-h-56 gap-1 overflow-auto rounded-lg border border-line p-2 sm:grid-cols-2">
          {saved.map((d) => (
            <Check
              key={d.id}
              label={d.title}
              hint={d.category}
              checked={props.value.includes(d.id)}
              onChange={(on) => props.onChange(on ? saved.map((x) => x.id).filter((id) => id === d.id || props.value.includes(id)) : props.value.filter((id) => id !== d.id))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
