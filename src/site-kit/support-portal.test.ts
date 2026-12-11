import { describe, expect, it } from "vitest";
import { supportPortalTemplates } from "./support-portal-templates.ts";
import { SUPPORT_TICKETS_SCRIPT } from "./support-tickets-script.ts";

const ticket = {
  reference: "T-1",
  number: 1,
  subject: "<b>Broken</b>",
  status: "RESOLVED",
  category: "Billing",
  unread: true,
  lastMessageAt: "2026-12-01T10:00:00.000Z",
  createdAt: "2026-12-01T09:00:00.000Z",
  latest: { fromTeam: true, text: "Fixed" },
};

describe("support portal templates", () => {
  it("work on their own, as embedded in the live script (nothing from outside the factory)", () => {
    const standalone = new Function(`return (${String(supportPortalTemplates)})();`)() as ReturnType<typeof supportPortalTemplates>;
    const html = standalone.list([ticket], "timeline", 1);
    expect(html).toContain('data-open="1"');
    expect(html).toContain("is-active");
    expect(html).toContain("wb-tkp-progress");
    expect(html).toContain("&lt;b&gt;Broken&lt;/b&gt;");
    expect(standalone.stats([ticket])).toContain("<strong>1</strong><span>Resolved</span>");
    expect(standalone.detail({ ...ticket, messages: [{ author: "STAFF", authorName: "Priya", body: "Hi", createdAt: ticket.createdAt }] }, "classic")).toContain("Replying opens it again");
  });

  it("only the timeline and sidebar lists show the latest reply", () => {
    const t = supportPortalTemplates();
    expect(t.list([ticket], "sidebar", null)).toContain("wb-tkp-latest");
    expect(t.list([ticket], "classic", null)).not.toContain("wb-tkp-latest");
  });

  it("the live script is valid JavaScript", () => {
    expect(() => new Function(SUPPORT_TICKETS_SCRIPT)).not.toThrow();
  });
});
