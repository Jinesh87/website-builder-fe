import { describe, expect, it } from "vitest";
import { qrSvg, tooLightToScan } from "./qr-image.ts";
import { pageUrl, phoneUrl, productUrl, validLink, validPhone, whatsappMessage, whatsappUrl, type QrSite } from "./qr-targets.ts";

const site: QrSite = {
  baseUrl: "https://rock.example",
  pages: [{ name: "Home", slug: "/" }, { name: "Menu", slug: "/menu" }],
  productPage: "product",
  logoUrl: null,
  brandColor: null,
  phone: null,
};

describe("QR links", () => {
  it("builds page and product addresses on the live site", () => {
    expect(pageUrl(site, "/")).toBe("https://rock.example/");
    expect(pageUrl(site, "/menu")).toBe("https://rock.example/menu");
    expect(productUrl(site, "red sandal")).toBe("https://rock.example/product/red%20sandal");
  });

  it("makes WhatsApp and phone links from a typed number", () => {
    expect(whatsappUrl("+91 98470 12345", "Hi, I'd like to order")).toBe("https://wa.me/919847012345?text=Hi%2C%20I'd%20like%20to%20order");
    expect(whatsappUrl("+91 98470 12345", " ")).toBe("https://wa.me/919847012345");
    expect(whatsappMessage("https://wa.me/919847012345?text=Hi%20there")).toBe("Hi there");
    expect(phoneUrl("+61 (02) 1234-5678")).toBe("tel:+610212345678");
    expect(validPhone("12345")).toBe(false);
    expect(validPhone("+91 98470 12345")).toBe(true);
  });

  it("accepts only web links", () => {
    expect(validLink("https://instagram.com/rock")).toBe(true);
    expect(validLink("javascript:alert(1)")).toBe(false);
    expect(validLink("instagram.com")).toBe(false);
  });
});

describe("QR picture", () => {
  it("draws the code in the chosen colour with an escaped caption", () => {
    const svg = qrSvg({ url: "https://rock.example/", color: "#194a7a", logo: null, caption: "Scan <here> & save" });
    expect(svg).toMatch(/^<svg /);
    expect(svg).toContain('fill="#194a7a"');
    expect(svg).toContain("Scan &lt;here&gt; &amp; save");
    expect(svg).not.toContain("<image");
  });

  it("puts the logo on a white box in the middle and uses a denser code for it", () => {
    const plain = qrSvg({ url: "https://rock.example/menu", color: "#000000", logo: null, caption: null });
    const withLogo = qrSvg({ url: "https://rock.example/menu", color: "#000000", logo: "data:image/png;base64,AAAA", caption: null });
    expect(withLogo).toContain('<image href="data:image/png;base64,AAAA"');
    const width = (svg: string) => Number(/viewBox="0 0 (\d+)/.exec(svg)![1]);
    expect(width(withLogo)).toBeGreaterThan(width(plain));
  });

  it("warns about colours too light to scan", () => {
    expect(tooLightToScan("#fde047")).toBe(true);
    expect(tooLightToScan("#194a7a")).toBe(false);
  });
});
