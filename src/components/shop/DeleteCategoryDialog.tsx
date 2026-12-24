import { useEffect, useState } from "react";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import { shopApi, type ShopCategory } from "../../api/shop.ts";

/** Names listed in the box; a bigger category says "and N more". */
const SHOWN = 50;

/** Asks before a category goes; one with products says how many products are deleted with it. */
export default function DeleteCategoryDialog({
  websiteId,
  category,
  pending,
  onConfirm,
  onCancel,
}: {
  websiteId: string;
  category: ShopCategory | null;
  pending: boolean;
  onConfirm: (category: ShopCategory) => void | Promise<void>;
  onCancel: () => void;
}) {
  const count = category?.productCount ?? 0;
  const [names, setNames] = useState<string[] | null>(null);
  useEffect(() => {
    setNames(null);
    if (!category || category.productCount === 0) return;
    let live = true;
    shopApi
      .products(websiteId, { categoryId: category.id, page: 1, pageSize: SHOWN })
      .then((page) => live && setNames(page.products.map((p) => p.name)))
      .catch(() => live && setNames([]));
    return () => {
      live = false;
    };
  }, [websiteId, category]);
  const more = names ? count - names.length : 0;
  const products = `${count} product${count === 1 ? "" : "s"}`;
  return (
    <ConfirmDialog
      isOpen={Boolean(category)}
      title={`Delete “${category?.name ?? ""}”?`}
      confirmLabel={count > 0 ? `Delete category and ${products}` : "Delete category"}
      tone="danger"
      isPending={pending}
      onConfirm={() => (category ? onConfirm(category) : undefined)}
      onCancel={onCancel}
    >
      {count > 0 ? (
        <p className="text-sm text-ink-body">
          The <b>{products}</b> in this category will be deleted too and taken off the website. Past orders keep their details. This
          cannot be undone. To keep a product, move it to another category first.
        </p>
      ) : null}
      {count > 0 ? (
        <p className="mt-2 rounded-md bg-canvas px-3 py-2 text-sm text-ink">
          {names === null ? "Loading the product names…" : names.length ? `${names.join(", ")}${more > 0 ? ` and ${more} more` : ""}` : null}
        </p>
      ) : (
        <p className="text-sm text-ink-body">This category has no products. It is taken off the website.</p>
      )}
    </ConfirmDialog>
  );
}
