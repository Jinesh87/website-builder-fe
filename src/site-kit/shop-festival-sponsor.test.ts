// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { NAKSHATRAS } from "../components/shop/product-form/nakshatra-master.ts";
import { SHOP_DESIGN_HOOKS_SCRIPT } from "./shop-design-hooks.ts";

const product = (id: string, repeatBooking: boolean) => ({ id, slug: id, name: `${id} sponsorship`, repeatBooking, variants: [{ id: `${id}-v`, pricePaise: 250000, options: [] }] });
const PRODUCTS = [product("Vishu", false), product("Utsavam", true)];
const card = (name: string, attrs: string) =>
  `<div data-wb-festival ${attrs}><h3 data-wb-festival-name>${name}</h3><a href="/poojas" data-wb-festival-product="${name} sponsorship">Sponsor</a></div>`;
const flush = () => new Promise((resolve) => setTimeout(resolve, 5));

async function open(html: string) {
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
  document.querySelector<HTMLElement>("[data-wb-festival-product]")!.click();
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

  it("adds nothing on Cancel", async () => {
    const s = await open(card("Vishu", ""));
    s.box.querySelector<HTMLElement>(".s-cancel")!.click();
    await flush();
    expect(s.added).toHaveLength(0);
  });
});
