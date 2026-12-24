import { useEffect, useState } from "react";
import { shopApi } from "../../api/shop.ts";

/** Names of the "Festival sevas" products, for a festival's Sponsor product. Empty while loading or if none. */
export function useFestivalSevas(websiteId: string): string[] {
  const [names, setNames] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    shopApi
      .categories(websiteId)
      .then((categories) => {
        const category = categories.find((c) => c.name.toLowerCase() === "festival sevas");
        return category ? shopApi.products(websiteId, { categoryId: category.id, page: 1, pageSize: 50 }) : null;
      })
      .then((page) => {
        if (live && page) setNames(page.products.map((p) => p.name));
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [websiteId]);
  return names;
}
