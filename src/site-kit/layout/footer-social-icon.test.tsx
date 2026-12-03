import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import SiteFooter, { guessBrandIcon } from "./SiteFooter.tsx";
import { BRAND_ICONS } from "../brand-icons.ts";

const waPath = BRAND_ICONS.whatsapp!.path;

describe("footer social icons", () => {
  it("guesses WhatsApp from the name or a wa.me link", () => {
    expect(guessBrandIcon({ label: "WhatsApp", href: "#" })).toBe("brand:whatsapp");
    expect(guessBrandIcon({ label: "Chat", href: "https://wa.me/919999999999" })).toBe("brand:whatsapp");
    expect(guessBrandIcon({ label: "Blog", href: "https://example.com" })).toBeUndefined();
  });

  it("draws the icon picked in the editor, else the guessed brand", () => {
    const html = (social: object[]) =>
      renderToStaticMarkup(<SiteFooter footer={{ social, columns: [], links: [], brand: { name: "Test" } } as never} />);
    expect(html([{ label: "Chat with us", href: "https://example.com", icon: "brand:whatsapp" }])).toContain(waPath);
    expect(html([{ label: "WhatsApp", href: "https://Whatsapp.com" }])).toContain(waPath);
  });
});
