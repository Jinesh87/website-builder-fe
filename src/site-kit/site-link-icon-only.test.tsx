import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SiteLink } from "./primitives.tsx";

const base = { label: "Facebook", href: "https://www.facebook.com/p/CVI-Paralegal" };

describe("SiteLink icon only", () => {
  it("shows the text next to the icon by default", () => {
    const html = renderToStaticMarkup(<SiteLink link={{ ...base, icon: "facebook" }} className="wb-btn" />);
    expect(html).toContain('class="wb-btn-text">Facebook<');
    expect(html).toContain("wb-btn-icon-wrapper");
    expect(html).not.toContain("wb-btn-icon-only");
  });

  it("shows only the icon and keeps the text as its name", () => {
    const html = renderToStaticMarkup(<SiteLink link={{ ...base, icon: "facebook", iconOnly: true }} className="wb-btn" />);
    expect(html).not.toContain("wb-btn-text");
    expect(html).toContain("wb-btn-icon-wrapper");
    expect(html).toContain('class="wb-btn wb-btn-icon-only"');
    expect(html).toContain('aria-label="Facebook"');
  });

  it("ignores icon only when there is no icon, so the link never goes blank", () => {
    const html = renderToStaticMarkup(<SiteLink link={{ ...base, iconOnly: true }} className="wb-btn" />);
    expect(html).toContain('class="wb-btn-text">Facebook<');
  });
});
