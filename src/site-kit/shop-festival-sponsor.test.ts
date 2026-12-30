// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { NAKSHATRAS } from "../components/shop/product-form/nakshatra-master.ts";
import { SHOP_DESIGN_HOOKS_SCRIPT } from "./shop-design-hooks.ts";

const product = (id: string, repeatBooking: boolean) => ({ id, slug: id, name: `${id} sponsorship`, repeatBooking, variants: [{ id: `${id}-v`, pricePaise: 250000, options: [] }] });
const amount = (rupees: number, value: string, more = {}) => ({ id: `v${rupees}`, name: value, pricePaise: rupees * 100, quantity: null, options: [{ name: "Amount", value }], ...more });
const PRODUCTS = [
  product("Vishu", false),
  product("Utsavam", true),
  { ...product("Navaratri", true), variants: [amount(501, "₹501"), amount(1001, "1001"), amount(5001, "Annadanam"), amount(9001, "₹9,001", { quantity: 0 })] },
  { ...product("Shivaratri", false), gstPercent: 18, priceIncludesGst: false, variants: [amount(1000, "₹1,000"), amount(2000, "₹2,000")] },
  { ...product("Pooram", false), variants: ["Ashwathi", "Bharani"].map((value) => ({ id: value, name: value, pricePaise: 100, options: [{ name: "Birth Star", value }] })) },
];
const card = (name: string, attrs: string) =>
  `<div data-wb-festival ${attrs}><h3 data-wb-festival-name>${name}</h3><a href="/poojas" data-wb-festival-product="${name} sponsorship">Sponsor</a></div>`;
const flush = () => new Promise((resolve) => setTimeout(resolve, 5));

async function open(html: string, button = 0, anyAmount = false) {
  document.body.innerHTML = `<div class="wb-site" data-wb-shop-website="11111111-1111-1111-1111-111111111111">${html}</div>`;
  delete (window as { __wbDesignHooksReady?: number }).__wbDesignHooksReady;
  const added: { variantId: string; quantity: number; note: string }[] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    if (url.includes("/products")) return new Response(JSON.stringify({ products: PRODUCTS }));
    if (init?.body) added.push(JSON.parse(String(init.body)));
    return new Response(JSON.stringify({ ok: true }));
  }));
  new Function(SHOP_DESIGN_HOOKS_SCRIPT)();
  await flush();
  const pressed = document.querySelectorAll<HTMLElement>("[data-wb-festival-product]")[button]!;
  if (anyAmount) pressed.removeAttribute("data-wb-festival-variant");
  pressed.click();
  await flush();
  const box = document.querySelector<HTMLElement>("#wb-sponsor-ask")!;
  const field = <T extends HTMLElement>(id: string) => box.querySelector<T>(`#${id}`)!;
  return { added, box, name: field<HTMLInputElement>("wbSpName"), star: field<HTMLSelectElement>("wbSpStar"), often: field<HTMLSelectElement>("wbSpOften"), add: box.querySelector<HTMLButtonElement>(".s-add")! };
}

// Listeners sit on the shared document, so earlier scripts must not answer later clicks.
const realAdd = document.addEventListener.bind(document);
const listeners: [string, EventListenerOrEventListenerObject][] = [];
document.addEventListener = ((type: string, fn: EventListenerOrEventListenerObject, options?: boolean) => { listeners.push([type, fn]); realAdd(type, fn, options); }) as typeof document.addEventListener;
afterEach(() => {
  listeners.splice(0).forEach(([type, fn]) => document.removeEventListener(type, fn));
  vi.unstubAllGlobals();
});

describe("festival sponsor box", () => {
  it("needs a name before anything goes to the cart, and saves name, star and every date", async () => {
    const s = await open(card("Vishu", 'data-wb-festival-date="2099-04-14" data-wb-festival-days="2099-04-14,2099-04-16"'));
    expect(s.often).toBeNull();
    expect([...s.star.options].slice(1).map((o) => o.textContent)).toEqual([...NAKSHATRAS]);
    s.add.click();
    await flush();
    expect(s.added).toHaveLength(0);
    expect(s.box.querySelector<HTMLElement>(".s-need")!.style.display).toBe("block");
    s.name.value = "  Suresh | Nair · family ";
    s.star.value = "Rohini";
    s.add.click();
    await flush();
    expect(s.added).toHaveLength(1);
    expect(s.added[0]).toMatchObject({ variantId: "Vishu-v", quantity: 1 });
    expect(s.added[0]!.note).toBe("Devotee: Suresh Nair family · Birth star: Rohini · Festival: Vishu · Date: 14 Apr 2099 · Days: 14 Apr, 16 Apr");
    expect(document.querySelector("#wb-sponsor-ask")).toBeNull();
  });

  it("leaves the star out when none is picked, and works for a festival without a date", async () => {
    const s = await open(card("Vishu", ""));
    expect(s.add.disabled).toBe(false);
    s.name.value = "Bytezora";
    s.add.click();
    await flush();
    expect(s.added[0]!.note).toBe("Devotee: Bytezora · Festival: Vishu");
  });

  it("keeps the yearly choice first in the note", async () => {
    const s = await open(card("Utsavam", 'data-wb-festival-date="2099-02-10"'));
    s.name.value = "Anu";
    s.star.value = "Makam";
    s.often.value = "3";
    s.often.dispatchEvent(new Event("change", { bubbles: true }));
    s.add.click();
    await flush();
    expect(s.added[0]).toMatchObject({ quantity: 3 });
    expect(s.added[0]!.note).toBe("Every year: 3 years × 1, paid now · Devotee: Anu · Birth star: Makam · Festival: Utsavam · Date: 10 Feb 2099");
  });

  it("gives every amount its own button, and that button's box is for its amount", async () => {
    const s = await open(card("Navaratri", ""), 1);
    const buttons = [...document.querySelectorAll("[data-wb-festival-product]")];
    expect(buttons.map((b) => b.textContent)).toEqual(["Sponsor ₹501", "Sponsor ₹1,001", "Sponsor Annadanam ₹5,001"]); // the sold-out one has none
    expect(s.box.querySelector(".s-amounts")).toBeNull();
    expect(s.box.querySelector(".s-sub")!.textContent).toBe("Navaratri · ₹1,001");
    expect(s.box.querySelector(".s-total")!.textContent).toBe("Total now: ₹1,001");
    s.name.value = "Anu";
    s.add.click();
    await flush();
    expect(s.added[0]).toMatchObject({ variantId: "v1001", quantity: 1 });
  });

  it("asks for the sponsorships under their own names, also on a translated page", async () => {
    await open(card("Vishu", ""));
    const urls = vi.mocked(fetch).mock.calls.map((call) => String(call[0])).filter((url) => url.includes("Festival%20sevas"));
    expect(urls).toHaveLength(1);
    expect(urls[0]).not.toContain("lang=");
  });

  it("keeps one button for one amount", async () => {
    await open(card("Vishu", ""));
    expect([...document.querySelectorAll("[data-wb-festival-product]")].map((b) => b.textContent)).toEqual(["Sponsor"]);
  });

  it("without separate buttons, the box lets the devotee choose the amount", async () => {
    const s = await open(card("Navaratri", ""), 0, true);
    const radios = [...s.box.querySelectorAll<HTMLInputElement>('input[name="wbSpAmount"]')];
    const shown = radios.map((r) => [r.parentElement!.querySelector("b")!.textContent, r.parentElement!.querySelector("small")!.textContent]);
    expect(shown).toEqual([["₹501", ""], ["₹1,001", ""], ["₹5,001", "Annadanam"]]); // the sold-out one is left out
    const total = () => s.box.querySelector(".s-total")!.textContent;
    expect(total()).toBe("Total now: ₹501");
    radios[1]!.checked = true;
    s.often.value = "2";
    s.often.dispatchEvent(new Event("change", { bubbles: true }));
    expect(total()).toBe("Total now: ₹2,002");
    s.name.value = "Anu";
    s.add.click();
    await flush();
    expect(s.added[0]).toMatchObject({ variantId: "v1001", quantity: 2 });
  });

  it("shows each amount with GST when the shop adds it on top", async () => {
    const s = await open(card("Shivaratri", ""), 0, true);
    expect(document.querySelector("[data-wb-festival-product]")!.textContent).toBe("Sponsor ₹1,180");
    expect([...s.box.querySelectorAll(".s-amounts b")].map((b) => b.textContent)).toEqual(["₹1,180", "₹2,360"]);
    expect(s.box.querySelector(".s-total")!.textContent).toBe("Total now: ₹1,180");
  });

  it("shows no amount choice for a single price, and leaves birth-star products to the pooja form", async () => {
    expect((await open(card("Vishu", ""))).box.querySelector(".s-amounts")).toBeNull();
    document.body.innerHTML = "";
    listeners.splice(0).forEach(([type, fn]) => document.removeEventListener(type, fn));
    await expect(open(card("Pooram", ""))).rejects.toThrow(); // no box: the link opens instead
    expect(document.querySelector("#wb-sponsor-ask")).toBeNull();
  });

  it("adds nothing on Cancel", async () => {
    const s = await open(card("Vishu", ""));
    s.box.querySelector<HTMLElement>(".s-cancel")!.click();
    await flush();
    expect(s.added).toHaveLength(0);
  });
});
