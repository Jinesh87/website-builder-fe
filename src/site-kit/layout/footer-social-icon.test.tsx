import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import SiteFooter, { groupColumnLinks, guessBrandIcon } from "./SiteFooter.tsx";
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

describe("footer column icon links", () => {
  const icon = (label: string, brand: string) => ({ label, href: `https://${brand}.com`, icon: `brand:${brand}`, iconOnly: true });

  it("puts back-to-back icon-only links in one group and keeps text links apart", () => {
    const groups = groupColumnLinks([
      { label: "+91 92078 45968", href: "tel:+919207845968" },
      icon("Instagram", "instagram"),
      icon("Facebook", "facebook"),
      icon("WhatsApp", "whatsapp"),
    ]);
    expect(groups.map((group) => group.length)).toEqual([1, 3]);
  });

  it("renders the icon row as a single list item", () => {
    const html = renderToStaticMarkup(
      <SiteFooter
        footer={{ social: [], links: [], brand: { name: "T" }, columns: [{ title: "Contact", links: [icon("Facebook", "facebook"), icon("WhatsApp", "whatsapp")] }] } as never}
      />,
    );
    expect(html.match(/wb-footer-icon-row/g)).toHaveLength(1);
  });
});

describe("footer column icon layout setting", () => {
  const icon = (label: string, brand: string) => ({ label, href: `https://${brand}.com`, icon: `brand:${brand}`, iconOnly: true });
  const links = [icon("Facebook", "facebook"), icon("WhatsApp", "whatsapp")];
  const render = (iconLayout?: "row" | "stack") =>
    renderToStaticMarkup(
      <SiteFooter footer={{ social: [], links: [], brand: { name: "T" }, columns: [{ title: "Contact", links, iconLayout }] } as never} />,
    );

  it("keeps every icon on its own line when set to one per line", () => {
    expect(groupColumnLinks(links, "stack").map((group) => group.length)).toEqual([1, 1]);
    expect(render("stack")).not.toContain("wb-footer-icon-row");
  });

  it("puts them side by side by default", () => {
    expect(render()).toContain("wb-footer-icon-row");
    expect(render("row")).toContain("wb-footer-icon-row");
  });
});
