import { Spinner } from "@heroui/react";
import { useEffect, useState } from "react";
import {
  JEWELLERY_PROJECT_IMAGES_MAX,
  JEWELLERY_PROJECTS_MAX,
  PORTFOLIO_CATEGORIES,
  emptyProject,
  jewelleryApi,
  type JewelleryProject,
} from "../../api/jewellery.ts";
import { shopApi } from "../../api/shop.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import { getLiveSiteUrl } from "../../utils/live-url.ts";
import { TextField, inputClass, labelClass } from "../institute/institute-fields.tsx";
import { useSavedList } from "../temple/useSavedList.ts";
import FormAlert from "../ui/FormAlert.tsx";
import EditableList from "./EditableList.tsx";
import { AreaField, CategoryField, Check, ImagesField } from "./jewellery-fields.tsx";

type ProductChoice = { id: string; name: string };

/** Shop → Portfolio (Jewellery Brand template): sketches, models and finished pieces, each with its own page. */
export default function PortfolioPanel({ website }: { website: WebsiteDetail }) {
  const api = jewelleryApi(website.id);
  const list = useSavedList<JewelleryProject>(api.portfolio, api.savePortfolio, website.id);
  const [products, setProducts] = useState<ProductChoice[]>([]);
  const liveUrl = website.publishedAt ? getLiveSiteUrl(website.subdomain, website.customDomain) : null;
  useEffect(() => {
    shopApi
      .products(website.id, { pageSize: 50 })
      .then((page) => setProducts(page.products.map((p) => ({ id: p.id, name: p.name }))))
      .catch(() => setProducts([]));
  }, [website.id]);
  const { draft } = list;

  if (!draft) return list.error ? <FormAlert status="danger">{list.error}</FormAlert> : <Spinner size="sm" />;

  const titles = draft.map((p) => p.title.trim().toLowerCase());
  const problems = [
    ...(titles.some((t) => !t) ? ["Every design needs a title."] : []),
    ...(titles.some((t, i) => t && titles.indexOf(t) !== i) ? ["Two designs have the same title."] : []),
  ];

  return (
    <div className="max-w-3xl space-y-4">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">Design portfolio</h2>
        <p className="mt-1 text-sm text-ink-body">
          Sketches, CAD models, experiments and finished pieces. Each design gets its own page and shows on the Portfolio page
          (filtered by category), in Latest creations on Home (newest date first) and, when marked signature, under Signature
          designs. Link a design to its shop product to show “View in shop” with the price. Designs are never priced on their own.
        </p>
      </section>
      <EditableList
        list={{ ...list, draft }}
        noun="design"
        max={JEWELLERY_PROJECTS_MAX}
        make={emptyProject}
        problems={problems}
        saved="Saved. The website shows the designs now."
        note="Removing a design takes its page off the website and out of its collections."
        row={(p) => ({
          image: p.images[0]?.url ?? "",
          title: p.title,
          line: [p.category, p.date, p.featured ? "Signature" : "", p.productId ? "In the shop" : "", p.visible ? "" : "Hidden"].filter(Boolean).join(" · "),
          href: p.id && liveUrl && p.visible ? `${liveUrl}/project-${p.id}` : null,
        })}
        editor={(p, set) => (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Title" value={p.title} max={120} placeholder="Lumière Solitaire" onChange={(title) => set({ title })} />
              <CategoryField label="Category" value={p.category} options={PORTFOLIO_CATEGORIES} onChange={(category) => set({ category })} />
              <TextField label="Completed on" type="date" value={p.date} onChange={(date) => set({ date })} />
              <TextField label="Materials" value={p.materials} max={300} placeholder="18k yellow gold, lab-grown diamond 1.2 ct" onChange={(materials) => set({ materials })} />
            </div>
            <ImagesField clientId={website.clientId} websiteId={website.id} value={p.images} max={JEWELLERY_PROJECT_IMAGES_MAX} onChange={(images) => set({ images })} />
            <AreaField label="Description" value={p.description} max={1500} onChange={(description) => set({ description })} />
            <AreaField label="Design inspiration" value={p.inspiration} max={1000} onChange={(inspiration) => set({ inspiration })} />
            <AreaField label="Design process" value={p.process} max={1500} placeholder="Sketch → CAD → resin print → cast → polish" onChange={(process) => set({ process })} />
            <label className={labelClass}>
              Sold in the shop as
              <select className={inputClass} value={p.productId} onChange={(e) => set({ productId: e.target.value })}>
                <option value="">Not sold (no shop link)</option>
                {products.map((pr) => (
                  <option key={pr.id} value={pr.id}>
                    {pr.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex flex-wrap gap-6">
              <Check label="Signature design" hint="Shown under Signature designs on Home." checked={p.featured} onChange={(featured) => set({ featured })} />
              <Check label="Show on the website" checked={p.visible} onChange={(visible) => set({ visible })} />
            </div>
          </>
        )}
      />
    </div>
  );
}
