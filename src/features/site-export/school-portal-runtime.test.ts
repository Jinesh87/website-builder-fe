// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";

const record = {
  id: "r1", kind: "APPLICATION", reference: "ENQ-1", stage: "APPROVED", name: "<b>Aarav</b> Menon", parents: "Suresh Menon", address: "Kochi", className: "Class IX", payable: { application: 750, admission: 32000 }, year: "2027-28",
  visitType: "", visitDate: null, visitTime: null, admissionNumber: null, confirmedAt: null, sentAt: "2026-12-21T05:00:00Z", text: "The admission is approved.",
  documents: [{ label: "Birth certificate", status: "REQUESTED", note: "", file: null }], fees: [],
  messages: [{ id: "m1", fromSchool: true, kind: "UPDATE", body: "Please upload: Birth certificate.", unread: true, createdAt: "2026-12-21T05:00:00Z" }],
};
const overview = {
  parent: "Suresh", email: "s@example.com", school: "Test School", letter: { address: "Kochi", yearStarts: "1 June 2027", orientation: "", note: "", signatory: "Lakshmi", role: "Principal" },
  steps: { APPLICATION: [["SUBMITTED", "Submitted"], ["APPROVED", "Approved"], ["CONFIRMED", "Confirmed"]], VISIT: [["REQUESTED", "Requested"]] },
  records: [record],
};
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

async function open(records: unknown[], hash = "") {
  vi.resetModules();
  delete (window as unknown as Record<string, unknown>).__wbSchoolPortal;
  window.location.hash = hash;
  document.body.setAttribute("data-wb-contact", "/contact");
  document.body.innerHTML = `<div class="wb-site" data-wb-shop-website="site-1"><div data-wb-school-portal>Loading</div></div>`;
  const fetch = vi.fn(async (..._args: unknown[]) => new Response(JSON.stringify({ ...overview, records }), { status: 200 }));
  vi.stubGlobal("fetch", fetch);
  await import("./school-portal-runtime.js");
  await settle();
  return fetch;
}

describe("school parent portal", () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
    window.sessionStorage.clear();
  });

  it("shows the child, what to do next and the new updates, as plain text", async () => {
    const fetch = await open([record]);
    const page = document.querySelector("[data-wb-school-portal]")!;
    expect(fetch.mock.calls[0]![0]).toBe("/api/shop/site-1/auth/school");
    expect(page.textContent).toContain("<b>Aarav</b> Menon");
    expect(page.textContent).toContain("Upload: Birth certificate");
    expect(page.textContent).toContain("Pay the admission fee");
    expect(page.querySelector(".pside em")!.textContent).toBe("1");
  });

  it("opens the letter only for a confirmed admission", async () => {
    await open([record], "#letter-r1");
    expect(document.body.textContent).not.toContain("ADMISSION CONFIRMATION LETTER");
    await open([{ ...record, stage: "CONFIRMED", admissionNumber: "ADM-0001", confirmedAt: "2026-12-21T05:00:00Z" }], "#letter-r1");
    expect(document.body.textContent).toContain("ADMISSION CONFIRMATION LETTER");
    expect(document.body.textContent).toContain("ADM-0001");
  });
});
