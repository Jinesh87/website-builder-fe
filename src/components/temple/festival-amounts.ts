import type { ShopProduct, ShopProductInput } from "../../api/shop.ts";
import { blankOption, blankProduct, draftFromProduct, paiseToRupees, rupeesToPaise, toInput, valueKey, withoutOptions, type ProductDraft, type SetDraft } from "../shop/product-form/product-draft.ts";

/**
 * Shop → Festivals: the amounts a devotee can sponsor with, read from and written to the sponsorship product.
 * One amount is the product's plain price; several are an "Amount" option with a price per value.
 */

/** The Sponsor box offers at most this many (site-kit/shop-festival-sponsor-script.ts). */
export const MAX_AMOUNTS = 20;

const typedPaise = (typed: string) => rupeesToPaise(typed.replace(/[₹,\s]/g, ""));
const asRupees = (paise: number) => paiseToRupees(paise).replace(/\.00$/, "");
const asLabel = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN", { minimumFractionDigits: paise % 100 ? 2 : 0 })}`;
/** "₹1,001" and "Rs 1001" are only a price; "Annadanam" is a name the owner gave. */
const isPrice = (value: string) => typedPaise(value.replace(/rs\.?|inr|\/-/gi, "")) !== null;

const priceOf = (set: SetDraft, value: string) => rupeesToPaise(set.overrides[valueKey(value)] || set.price) ?? 0;

/** The product's amounts as typed text, or null when its options are more than plain amounts (edit it in Products). */
export function amountsOf(product: ShopProduct): string[] | null {
  const draft = draftFromProduct(product, 0, true);
  const set = draft.sets[0];
  if (!set || draft.sets.length > 1 || set.options.length > 1) return null;
  const option = set.options[0];
  if (!option) return [asRupees(rupeesToPaise(set.price) ?? 0)];
  if (!/^amounts?$/i.test(option.name.trim()) || !option.values.every(isPrice)) return null;
  return option.values.map((value) => asRupees(priceOf(set, value)));
}

/**
 * The amounts in one typed line: "101, 2001, 5001". "1,001" is one amount (a thousands comma), "101,501" is two;
 * the screen shows what was understood. Anything else typed comes back as an amount that amountsProblem refuses.
 */
export function parseAmounts(text: string): string[] {
  const amounts = [...text.matchAll(/(?<![\d.])(?:\d{1,2}(?:,\d{2})*,\d{3}(?!\d)|\d+)(?:\.\d+)?/g)].map((m) => m[0].replace(/,/g, ""));
  const rest = text.replace(/\d+(?:\.\d+)?/g, "").replace(/rs\.?|[₹,;\s]|\/-/gi, "");
  return rest ? [...amounts, rest] : amounts;
}

export const amountLabels = (amounts: string[]) => amounts.map((typed) => asLabel(typedPaise(typed) ?? 0));

/** "Sponsor ₹101, ₹2,001" → the words and the amounts after them. "Day 1 lamp ₹501" keeps its "Day 1". */
export function splitButton(text: string): { words: string; amounts: string } {
  const [, words = "", amounts = ""] = /^(.*?)((?:[\d,.;\s₹]|rs\.?(?=\s*\d)|\/-)*)$/i.exec(text) ?? [];
  return { words: words.trim(), amounts: amounts.trim() };
}

/** What the button says on the site: the price when there is one amount, only its words when devotees choose. */
export function buttonText(words: string, amounts: string[]): string {
  const name = (words || "Sponsor").slice(0, 25).trim();
  return amounts.length === 1 && !amountsProblem(amounts) ? `${name} ${amountLabels(amounts)[0]}` : name;
}

/** What is wrong with the typed amounts, or null. */
export function amountsProblem(amounts: string[]): string | null {
  const paise = amounts.map(typedPaise);
  if (paise.length === 0 || paise.some((p) => !p)) return "Type the amounts in rupees, like 101, 2001, 5001.";
  if (paise.length > MAX_AMOUNTS) return `At most ${MAX_AMOUNTS} amounts.`;
  if (new Set(paise).size < paise.length) return "Two amounts are the same.";
  return null;
}

/** The product, ready to save, with these amounts and everything else as it was. */
export function withAmounts(product: ShopProduct, amounts: string[]): ShopProductInput {
  return priced(draftFromProduct(product, 0, true), amounts);
}

/** The amounts typed on a festival that has no sponsorship yet ("Sponsor 101, 2001"), or null when there are none. */
export function unlinkedAmounts(festival: { product?: string; button: string }): string[] | null {
  const amounts = festival.product ? [] : parseAmounts(splitButton(festival.button).amounts);
  return amountsProblem(amounts) ? null : amounts;
}

/** The sponsorship made for a festival is named after it. */
export const sponsorshipName = (festival: string) => `${festival.trim()} sponsorship`;

type SponsoredFestival = { name: string; product?: string; button: string };

/**
 * The Sponsor box of one festival was typed in. Amounts belong to one festival: when others use the same
 * sponsorship, the festival it is named after keeps it and the rest get their own on save (they lose the link here
 * and keep their amounts as text, see unlinkedAmounts). `shared` = that sponsorship's amounts before this change;
 * `shows` = is this festival still on the site. `amounts` = the linked sponsorship's new amounts, null = as saved,
 * undefined = not touched.
 */
export function typeSponsor<F extends SponsoredFestival>(
  festivals: F[], index: number, typed: string, shared: string, shows: (f: F) => boolean,
): { festivals: F[]; amounts: string | null | undefined } {
  const me = festivals[index]!;
  const put = (patch: Partial<SponsoredFestival>) => festivals.map((f, i) => (i === index ? { ...f, ...patch } : f));
  if (!typed.trim()) return { festivals: put({ button: "" }), amounts: me.product ? null : undefined };
  if (!me.product) return { festivals: put({ button: typed }), amounts: undefined };
  const shares = (f: F, i: number) => i !== index && f.product === me.product && Boolean(f.button) && shows(f);
  if (festivals.some(shares) && me.product !== sponsorshipName(me.name)) return { festivals: put({ product: "", button: typed }), amounts: undefined };
  const { words, amounts } = splitButton(typed);
  return {
    festivals: put({ button: buttonText(words, parseAmounts(amounts)) }).map((f, i) =>
      shares(f, i) ? { ...f, product: "", button: `${splitButton(f.button).words || "Sponsor"} ${shared}` } : f,
    ),
    amounts,
  };
}

/** A new sponsorship for a festival: a service (no delivery, no returns) with these amounts. */
export function newSponsorship(name: string, categoryId: string, amounts: string[]): ShopProductInput {
  return priced({ ...blankProduct(categoryId), name, needsDelivery: false, returnsEnabled: false }, amounts);
}

function priced(start: ProductDraft, amounts: string[]): ShopProductInput {
  const problem = amountsProblem(amounts);
  if (problem) throw new Error(problem);
  const paise = amounts.map((typed) => typedPaise(typed)!);
  let draft = start;
  const set = draft.sets[0]!;
  const price = paiseToRupees(paise[0]!);
  // Products saved before base prices existed have none; a sponsorship costs the shop nothing.
  const cost = set.cost || "0";
  if (paise.length === 1) {
    if (set.options.length) draft = withoutOptions(draft);
    draft.sets = [{ ...draft.sets[0]!, price, cost, overrides: {} }];
  } else {
    const option = set.options[0] ?? { ...blankOption(), name: "Amount" };
    // An amount that stays keeps its own wording, and with it its stock and past orders' name.
    const kept = new Map(option.values.map((value) => [priceOf(set, value), value]));
    const values = paise.map((p) => {
      const old = kept.get(p);
      return old && typedPaise(old.replace(/rs\.?|inr|\/-/gi, "")) === p ? old : asLabel(p);
    });
    const overrides = Object.fromEntries(values.map((value, i) => [valueKey(value), paiseToRupees(paise[i]!)]));
    draft.sets = [{ ...set, price, cost, options: [{ ...option, values }], overrides }];
  }
  const result = toInput(draft);
  if ("error" in result) throw new Error(result.error);
  return result.input;
}
