import { useEffect, useState } from "react";
import { errorMessage } from "../../api/http.ts";
import { shopApi, type ShopProduct } from "../../api/shop.ts";
import { amountsOf, amountsProblem, newSponsorship, parseAmounts, sponsorshipName, withAmounts } from "./festival-amounts.ts";

const CATEGORY = "Festival sevas";

async function loadSevas(websiteId: string): Promise<ShopProduct[]> {
  const categories = await shopApi.categories(websiteId);
  const category = categories.find((c) => c.name.toLowerCase() === CATEGORY.toLowerCase());
  return category ? (await shopApi.products(websiteId, { categoryId: category.id, page: 1, pageSize: 50 })).products : [];
}

/**
 * The "Festival sevas" products a festival's Sponsor button can add, and their amounts, edited here and saved to
 * the products. Two festivals on one product share its amounts. `linked` = the products the festivals use now:
 * edits to a product no festival uses any more are not saved.
 */
export function useFestivalSevas(websiteId: string, linked: string[]) {
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let live = true;
    setLoaded(false);
    loadSevas(websiteId)
      .then((list) => {
        if (!live) return;
        setProducts(list);
        setLoaded(true);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [websiteId]);

  const find = (name: string) => products.find((p) => p.name === name);
  const savedAmounts = (name: string) => {
    const product = find(name);
    return product ? amountsOf(product) : null;
  };
  const changed = Object.keys(edits).filter(
    (name) => linked.includes(name) && JSON.stringify(parseAmounts(edits[name]!)) !== JSON.stringify(savedAmounts(name)),
  );

  /** Saves the changed amounts; false when that failed (the reason is in `error`). */
  async function save(): Promise<boolean> {
    if (changed.length === 0) return true;
    setSaving(true);
    setError(null);
    try {
      // Read again first, so a change made meanwhile in Shop → Products is not undone.
      const fresh = await loadSevas(websiteId);
      for (const name of changed) {
        const product = fresh.find((p) => p.name === name);
        if (!product) throw new Error(`“${name}” is no longer in Shop → Products. Refresh this page.`);
        if (!amountsOf(product)) throw new Error(`“${name}” now has its own options. Change its prices in Shop → Products.`);
        await shopApi.updateProduct(websiteId, product.id, withAmounts(product, parseAmounts(edits[name]!)));
      }
      setProducts(await loadSevas(websiteId));
      setEdits({});
      setDone(true);
      return true;
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : errorMessage(err));
      return false;
    } finally {
      setSaving(false);
    }
  }

  /**
   * Makes a sponsorship for each festival (and the category, in a shop that has none). Returns the new products'
   * names in order; fewer than asked when one failed (the reason is in `error`).
   */
  async function create(wanted: { festival: string; amounts: string[] }[]): Promise<string[]> {
    const made: string[] = [];
    setSaving(true);
    setError(null);
    try {
      const categories = await shopApi.categories(websiteId);
      const category = categories.find((c) => c.name.toLowerCase() === CATEGORY.toLowerCase()) ?? (await shopApi.createCategory(websiteId, CATEGORY));
      const taken = new Set((await loadSevas(websiteId)).map((p) => p.name.toLowerCase()));
      for (const { festival, amounts } of wanted) {
        const base = sponsorshipName(festival);
        let name = base;
        for (let n = 2; taken.has(name.toLowerCase()); n += 1) name = `${base} ${n}`;
        await shopApi.createProduct(websiteId, newSponsorship(name, category.id, amounts));
        taken.add(name.toLowerCase());
        made.push(name);
      }
      setProducts(await loadSevas(websiteId));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
    return made;
  }

  return {
    /** The shop's sponsorships have been read (never, while the shop is off). */
    loaded,
    create,
    names: products.map((p) => p.name),
    /** The amounts as typed ("101, 2001"). Null: not a product whose amounts can be edited here. */
    amounts: (name: string) => {
      const saved = savedAmounts(name);
      return saved && (edits[name] ?? saved.join(", "));
    },
    known: (name: string) => Boolean(find(name)),
    soldOut: (name: string) => Boolean(find(name)?.variants.every((v) => v.quantity <= 0)),
    /** Null forgets the edit: the product keeps its saved amounts. */
    setAmounts: (name: string, text: string | null) => {
      setDone(false);
      setEdits(({ [name]: _old, ...rest }) => (text === null ? rest : { ...rest, [name]: text }));
    },
    dirty: changed.length > 0,
    invalid: changed.some((name) => amountsProblem(parseAmounts(edits[name]!)) !== null),
    saving,
    error,
    done,
    save,
    discard: () => setEdits({}),
  };
}
