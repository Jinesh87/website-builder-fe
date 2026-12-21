// @vitest-environment happy-dom
import { beforeAll, expect, it, vi } from "vitest";

const stage = (n: number) => `<div data-wb-track-stage="${n}"><i>${n}</i><b>Step ${n}</b></div>`;
const settle = () => new Promise((resolve) => setTimeout(resolve, 10));
const stages = () => [...document.querySelectorAll("[data-wb-track-stage]")].map((el) => `${el.querySelector("b")!.textContent}:${el.className}`);

async function track(reply: object) {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ reference: "ENQ-1", name: "Aarav", sentAt: "2026-12-21T05:00:00Z", ...reply }), { status: 200 })));
  document.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  await settle();
}

beforeAll(async () => {
  Element.prototype.scrollIntoView = vi.fn();
  document.body.setAttribute("data-wb-contact", "/contact");
  document.body.innerHTML = `<form data-wb-track-form><input name="reference"><input name="phone"><p data-wb-track-status></p></form>
<div data-wb-track-result hidden><b data-wb-track="name"></b><div class="tl">${stage(1)}${stage(2)}${stage(3)}</div><p data-wb-track-text="1">one</p><p data-wb-track-text="2" hidden>two</p></div>`;
  await import("./imported-track-runtime.js");
});

it("shows the plain three steps", async () => {
  await track({ stage: 2 });
  expect(stages()).toEqual(["Step 1:is-done", "Step 2:is-current", "Step 3:"]);
  expect(document.querySelector<HTMLElement>('[data-wb-track-text="2"]')!.hidden).toBe(false);
});

it("shows the site's own steps, more or fewer than the page has", async () => {
  await track({ stage: 4, steps: ["A", "B", "C", "D", "E"], text: "Approved" });
  expect(stages()).toEqual(["A:is-done", "B:is-done", "C:is-done", "D:is-current", "E:"]);
  expect(document.querySelector("[data-wb-track-text]")!.textContent).toBe("Approved");
  await track({ stage: 3, steps: ["A", "B", "C"], text: "Done" });
  expect(stages()).toEqual(["A:is-done", "B:is-done", "C:is-done"]);
  await track({ stage: 0, steps: [], text: "Cancelled" });
  expect(document.querySelector<HTMLElement>(".tl")!.style.display).toBe("none");
});
