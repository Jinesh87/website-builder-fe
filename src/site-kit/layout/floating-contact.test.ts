import { describe, expect, it } from "vitest";
import { floatingContactOn, telHref, whatsappHref, whatsappNumber } from "./FloatingContact.tsx";

describe("floating contact buttons", () => {
  it("adds India's 91 to a 10-digit mobile number for WhatsApp", () => {
    expect(whatsappNumber("98765 43210")).toBe("919876543210");
    expect(whatsappNumber("+91 98765-43210")).toBe("919876543210");
    expect(whatsappNumber("09876543210")).toBe("919876543210");
    expect(whatsappNumber("+44 7700 900123")).toBe("447700900123");
  });

  it("builds the call and WhatsApp links", () => {
    expect(telHref("+91 98765 43210")).toBe("tel:+919876543210");
    expect(whatsappHref("9876543210", "Hello temple")).toBe("https://wa.me/919876543210?text=Hello%20temple");
  });

  it("shows only when switched on with a number", () => {
    expect(floatingContactOn(undefined)).toBe(false);
    expect(floatingContactOn({ enabled: true })).toBe(false);
    expect(floatingContactOn({ enabled: false, phone: "1" })).toBe(false);
    expect(floatingContactOn({ enabled: true, whatsapp: "9876543210" })).toBe(true);
  });
});
