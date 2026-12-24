// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { SHOP_DESIGN_HOOKS_SCRIPT } from "./shop-design-hooks.ts";

const STARS = ["Ashwathi", "Bharani", "Rohini"];
const variants = (id: string, pricePaise: number) =>
  STARS.map((star) => ({ id: `${id}-${star}`, pricePaise, options: [{ name: "Birth Star", value: star }] }));
const PRODUCTS = [
  { id: "pu", slug: "pushpanjali", name: "Pushpanjali", variants: variants("pu", 3000) },
  { id: "gh", slug: "ganapathi-homam", name: "Ganapathi Homam", variants: variants("gh", 35000) },
];

const POOJA_FORM = `<div class="wb-site" data-wb-shop-website="11111111-1111-1111-1111-111111111111">
<form class="card book" data-wb-booking="" data-wb-booking-group="Poojas &amp; Seva">
  <h3>Book an offering</h3>
  <div class="field"><label for="bPooja">Pooja</label><select id="bPooja" required data-wb-booking-product></select></div>
  <div class="field"><label for="bName">Devotee name</label><input id="bName" required data-wb-booking-note="Devotee"></div>
  <div class="field"><label for="bStar">Birth star</label><select id="bStar" required data-wb-booking-option><option value="">Choose star</option></select></div>
  <div class="row2"><div class="field"><input id="bDate" type="date" required data-wb-booking-note="Date"></div><div class="field"><input id="bQty" type="number" value="1" data-wb-booking-qty></div></div>
  <p><span data-wb-booking-total>₹30</span></p>
  <button class="btn" type="submit">Add to cart</button>
</form></div>`;

async function setup(html: string) {
  document.body.innerHTML = html;
  delete (window as { __wbDesignHooksReady?: number }).__wbDesignHooksReady;
  const added: { variantId: string; note: string }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (url.includes("/products")) return new Response(JSON.stringify({ products: PRODUCTS }));
      if (init?.body) added.push(JSON.parse(String(init.body)));
      return new Response(JSON.stringify({ ok: true }));
    }),
  );
  new Function(SHOP_DESIGN_HOOKS_SCRIPT)();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setTimeout(resolve, 0));
  return added;
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const pick = (el: Element | null | undefined, value: string) => {
  const field = el as HTMLInputElement | HTMLSelectElement;
  field.value = value;
  field.dispatchEvent(new Event(field.tagName === "SELECT" ? "change" : "input"));
};

afterEach(() => vi.unstubAllGlobals());

describe("pooja booking form with several offerings", () => {
  it("adds one line per offering, each with its own pooja, devotee and star", async () => {
    const added = await setup(POOJA_FORM);
    const form = document.querySelector("form")!;
    const addButton = form.querySelector<HTMLButtonElement>(".wb-book-add")!;
    expect(addButton.disabled).toBe(false);

    pick(form.querySelector("#bName"), "Ananya");
    pick(form.querySelector("#bStar"), "Rohini");
    addButton.click();
    const second = form.querySelector(".wb-book-offering")!;
    expect(second.querySelector(".wb-book-offering-head")?.textContent).toContain("Offering 2");
    expect(second.querySelector("[id]")).toBeNull();
    pick(second.querySelector("[data-wb-booking-product]"), "gh");
    pick(second.querySelector("[data-wb-booking-note]"), "Rahul");
    pick(second.querySelector("[data-wb-booking-option]"), "Bharani");

    expect(form.querySelector("[data-wb-booking-total]")?.textContent).toBe("₹380");
    expect(form.querySelector('[type="submit"]')?.textContent).toBe("Add 2 offerings to cart");

    form.dispatchEvent(new Event("submit", { cancelable: true }));
    for (let i = 0; i < 6; i++) await flush();
    expect(added.map((line) => line.variantId)).toEqual(["pu-Rohini", "gh-Bharani"]);
    expect(added[0]!.note).toMatch(/^Devotee: Ananya · Date: /);
    expect(added[1]!.note).toMatch(/^Devotee: Rahul · Date: /);
  });

  it("Book adds a new offering only after the last one is filled in, and never the same pooja twice", async () => {
    await setup(POOJA_FORM + '<div data-wb-products="poojas" data-wb-products-group="Poojas &amp; Seva" data-wb-products-book="/poojas"><div data-wb-product-card><b data-wb-product-name></b><button data-wb-product-book>Book</button></div></div>');
    const books = () => Array.from(document.querySelectorAll<HTMLButtonElement>("[data-wb-product-book]"));
    expect(books().length).toBe(2);
    const form = document.querySelector("form")!;
    const offerings = () => form.querySelectorAll(".wb-book-offering");
    books()[1]!.click();
    expect((form.querySelector("#bPooja") as HTMLSelectElement).value).toBe("gh");
    expect(offerings().length).toBe(0);
    // Nothing typed yet: the next Book changes the pooja instead of adding a box.
    books()[0]!.click();
    expect((form.querySelector("#bPooja") as HTMLSelectElement).value).toBe("pu");
    expect(offerings().length).toBe(0);
    // Clicking the same pooja again only shows it.
    books()[0]!.click();
    expect(offerings().length).toBe(0);
    // Once a name is typed, Book adds the next pooja below, once.
    pick(form.querySelector("#bName"), "Ananya");
    books()[1]!.click();
    expect(offerings().length).toBe(1);
    expect((offerings()[0]!.querySelector("[data-wb-booking-product]") as HTMLSelectElement).value).toBe("gh");
    books()[1]!.click();
    books()[1]!.click();
    expect(offerings().length).toBe(1);
  });

  it("uses the translated page's own words for its buttons and offering titles, English where a word is missing", async () => {
    (window as { __wbBookingWords?: Record<string, string> }).__wbBookingWords = {
      addPerson: "+ മറ്റൊരാളെ ചേർക്കുക",
      addOffering: "+ മറ്റൊരു വഴിപാട് ചേർക്കുക",
      offering: "വഴിപാട് {n}",
    };
    try {
      await setup(POOJA_FORM);
      const form = document.querySelector("form")!;
      expect(form.querySelector(".wb-book-add-person")?.textContent).toBe("+ മറ്റൊരാളെ ചേർക്കുക");
      expect(form.querySelector(".wb-book-add")?.textContent).toBe("+ മറ്റൊരു വഴിപാട് ചേർക്കുക");
      form.querySelector<HTMLButtonElement>(".wb-book-add")!.click();
      const box = form.querySelector(".wb-book-offering")!;
      expect(box.textContent).toContain("വഴിപാട് 2");
      expect(box.querySelector(".wb-book-remove")?.textContent).toBe("✕ Remove");
    } finally {
      delete (window as { __wbBookingWords?: unknown }).__wbBookingWords;
    }
  });

  it("gives every offering its own count", async () => {
    const added = await setup(POOJA_FORM);
    const form = document.querySelector("form")!;
    pick(form.querySelector("#bName"), "Ananya");
    pick(form.querySelector("#bStar"), "Rohini");
    pick(form.querySelector("#bQty"), "3");
    form.querySelector<HTMLButtonElement>(".wb-book-add")!.click();
    const second = form.querySelector(".wb-book-offering")!;
    expect((second.querySelector("[data-wb-booking-qty]") as HTMLInputElement).value).toBe("1");
    pick(second.querySelector("[data-wb-booking-product]"), "gh");
    pick(second.querySelector("[data-wb-booking-note]"), "Rahul");
    pick(second.querySelector("[data-wb-booking-option]"), "Bharani");
    expect(form.querySelector("[data-wb-booking-total]")?.textContent).toBe("₹440");
    form.dispatchEvent(new Event("submit", { cancelable: true }));
    for (let i = 0; i < 6; i++) await flush();
    expect(added.map((line) => [line.variantId, (line as { quantity?: number }).quantity])).toEqual([["pu-Rohini", 3], ["gh-Bharani", 1]]);
  });

  it("books one pooja for several people, each with their own name and star", async () => {
    const added = await setup(POOJA_FORM);
    const form = document.querySelector("form")!;
    pick(form.querySelector("#bName"), "Ananya");
    pick(form.querySelector("#bStar"), "Rohini");
    expect(form.querySelector<HTMLInputElement>("#bQty")!.value).toBe("1");
    form.querySelector<HTMLButtonElement>(".wb-book-add-person")!.click();
    // Count follows the people: 1, then 2 with a second person, 3 with a third, back to 2 when one is removed.
    expect(form.querySelector<HTMLInputElement>("#bQty")!.value).toBe("2");
    form.querySelector<HTMLButtonElement>(".wb-book-add-person")!.click();
    expect(form.querySelector<HTMLInputElement>("#bQty")!.value).toBe("3");
    form.querySelectorAll<HTMLButtonElement>(".wb-book-person .wb-book-remove")[1]!.click();
    expect(form.querySelector<HTMLInputElement>("#bQty")!.value).toBe("2");
    const person = form.querySelector(".wb-book-person")!;
    expect(person.querySelector(".wb-book-person-head")?.textContent).toContain("Person 2");
    expect(person.querySelector("[data-wb-booking-product]")).toBeNull();
    pick(person.querySelector("[data-wb-booking-note]"), "Rahul");
    pick(person.querySelector("[data-wb-booking-option]"), "Bharani");
    expect(form.querySelector("[data-wb-booking-total]")?.textContent).toBe("₹60");
    expect(form.querySelector('[type="submit"]')?.textContent).toBe("Add 2 offerings to cart");

    form.querySelector<HTMLButtonElement>(".wb-book-add")!.click();
    const offering = form.querySelector(".wb-book-offering")!;
    expect(offering.querySelector(".wb-book-add-person")).not.toBeNull();
    pick(offering.querySelector("[data-wb-booking-product]"), "gh");
    pick(offering.querySelector("[data-wb-booking-note]"), "Meera");
    pick(offering.querySelector("[data-wb-booking-option]"), "Ashwathi");

    form.dispatchEvent(new Event("submit", { cancelable: true }));
    for (let i = 0; i < 8; i++) await flush();
    expect(added.map((line) => [line.variantId, (line as { quantity?: number }).quantity])).toEqual([["pu-Rohini", 1], ["pu-Bharani", 1], ["gh-Ashwathi", 1]]);
    expect(added[1]!.note).toMatch(/^Devotee: Rahul · Date: /);
  });

  it("removing the extra offering goes back to a single booking", async () => {
    await setup(POOJA_FORM);
    const form = document.querySelector("form")!;
    form.querySelector<HTMLButtonElement>(".wb-book-add")!.click();
    form.querySelector<HTMLButtonElement>(".wb-book-remove")!.click();
    expect(form.querySelector(".wb-book-offering")).toBeNull();
    expect(form.querySelector('[type="submit"]')?.textContent).toBe("Add to cart");
  });

  it("leaves a donation form (amount chips) as one line", async () => {
    await setup(POOJA_FORM.replace('<select id="bStar" required data-wb-booking-option><option value="">Choose star</option></select>', '<div data-wb-booking-chips><button type="button">₹501</button></div>'));
    expect(document.querySelector(".wb-book-add")).toBeNull();
  });
});

describe("booking form with its own product (course and workshop pages)", () => {
  it("starts on the product named by data-wb-booking-pick", async () => {
    await setup(POOJA_FORM.replace('data-wb-booking-group="Poojas &amp; Seva"', 'data-wb-booking-group="Poojas &amp; Seva" data-wb-booking-pick="ganapathi-homam"'));
    const product = document.querySelector<HTMLSelectElement>("[data-wb-booking-product]")!;
    expect(product.options[product.selectedIndex]?.textContent).toContain("Ganapathi Homam");
  });

  it("offers only the choices named in data-wb-booking-values", async () => {
    await setup(POOJA_FORM.replace('data-wb-booking-group="Poojas &amp; Seva"', 'data-wb-booking-group="Poojas &amp; Seva" data-wb-booking-values="Bharani|Rohini"'));
    const option = document.querySelector<HTMLSelectElement>("[data-wb-booking-option]")!;
    expect([...option.options].map((o) => o.value).filter(Boolean)).toEqual(["Bharani", "Rohini"]);
  });

  it("lets ?pick= in the address win over the form's own pick", async () => {
    window.history.replaceState(null, "", "/?pick=pushpanjali");
    await setup(POOJA_FORM.replace('data-wb-booking-group="Poojas &amp; Seva"', 'data-wb-booking-group="Poojas &amp; Seva" data-wb-booking-pick="ganapathi-homam"'));
    const product = document.querySelector<HTMLSelectElement>("[data-wb-booking-product]")!;
    expect(product.options[product.selectedIndex]?.textContent).toContain("Pushpanjali");
    window.history.replaceState(null, "", "/");
  });

  it("keeps a pay form's choice when the visitor must log in, and adds it once they are logged in", async () => {
    window.sessionStorage.clear();
    const html = '<div class="wb-site" data-wb-shop-website="w1">' + POOJA_FORM.slice(POOJA_FORM.indexOf("<form")).replace("data-wb-booking=\"\"", 'data-wb-booking="" data-wb-booking-single data-wb-booking-checkout');
    await setup(html);
    const posts: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_url: string, init?: RequestInit) => { posts.push(init?.method ?? "GET"); return new Response("{}", { status: 401 }); }));
    pick(document.querySelector("[data-wb-booking-option]"), "Rohini");
    document.querySelector("form")!.dispatchEvent(new Event("submit", { cancelable: true }));
    await flush(); await flush(); await flush();
    expect(JSON.parse(window.sessionStorage.getItem("wb:pay:w1")!).id).toBe("pu-Rohini");

    const added = await setup('<div class="wb-site" data-wb-shop-website="w1"><h1>Account</h1></div>');
    await flush(); await flush();
    expect(added.some((line) => line?.variantId === "pu-Rohini")).toBe(true);
    expect(window.sessionStorage.getItem("wb:pay:w1")).toBeNull();
  });
});
