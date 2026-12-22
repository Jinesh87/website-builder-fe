// @vitest-environment happy-dom
import { beforeAll, describe, expect, it, vi } from "vitest";

const FORM = `<div class="stepper" data-wb-wizard-bar><div>1</div><div>2</div></div>
<form data-wb-wizard data-wb-age-on="2027-03-31" data-wb-form-next="done" data-wb-form-hide>
  <fieldset data-wb-wizard-step><h2>Student</h2>
    <label for="n">Student name</label><input id="n" name="student_name" required>
    <select name="cls" data-wb-age-for><option value="Class I" data-min="6">Class I</option></select>
    <input type="date" name="dob" data-wb-age-dob required></fieldset>
  <fieldset data-wb-wizard-step><h2>Review</h2><div data-wb-wizard-review></div></fieldset>
  <button type="button" data-wb-wizard-go="back">Back</button><button type="button" data-wb-wizard-go="next">Next</button><button type="submit">Send</button>
</form>
<div data-wb-form-step="done" hidden><b data-wb-form-reference></b><input id="who" data-wb-form-carry="student_name"></div>`;

const el = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const steps = () => [...document.querySelectorAll<HTMLElement>("[data-wb-wizard-step]")].map((step) => !step.hidden);

describe("imported step-by-step forms", () => {
  beforeAll(async () => {
    Element.prototype.scrollIntoView = vi.fn();
    globalThis.CSS ??= { escape: (value: string) => value } as unknown as typeof CSS;
    document.body.setAttribute("data-wb-contact", "/contact");
    document.body.innerHTML = FORM;
    await import("./imported-forms-runtime.js");
  });

  it("shows one step and holds back an empty or wrong-age step", () => {
    const next = el('[data-wb-wizard-go="next"]');
    expect(steps()).toEqual([true, false]);
    next.click();
    expect(steps()).toEqual([true, false]);
    el<HTMLInputElement>("#n").value = "Aarav";
    el<HTMLInputElement>("[name=dob]").value = "2024-01-10";
    next.click();
    expect(steps()).toEqual([true, false]);
    // The reason stays on screen under the date (the browser bubble alone vanished at once).
    expect(el("[data-wb-age-note]").textContent).toContain("Class I");
    const dob = el<HTMLInputElement>("[name=dob]");
    dob.value = "2021-01-10";
    dob.dispatchEvent(new Event("change", { bubbles: true }));
    expect(document.querySelector("[data-wb-age-note]")).toBeNull();
    next.click();
    expect(steps()).toEqual([false, true]);
    expect(el("[data-wb-wizard-review]").textContent).toContain("Aarav");
  });

  it("fills the next step with the reference and the sent answers", () => {
    const form = el<HTMLFormElement>("form");
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    form.dispatchEvent(new CustomEvent("wb:form-sent", { bubbles: true, detail: { reference: "ENQ-7" } }));
    expect(el("[data-wb-form-reference]").textContent).toBe("ENQ-7");
    expect(el<HTMLInputElement>("#who").value).toBe("Aarav");
    expect(form.hidden).toBe(true);
  });
});
