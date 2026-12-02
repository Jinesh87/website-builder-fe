import { describe, expect, it } from "vitest";
import { joinEmails, toEmailFields, validateEmails } from "./client-emails.ts";

describe("client email box", () => {
  it("first email is the main one, the rest are other emails", () => {
    expect(toEmailFields("Bytezorasales@gmail.com, bytezoradigital@gmail.com; x@y.com")).toEqual({
      email: "bytezorasales@gmail.com",
      otherEmails: ["bytezoradigital@gmail.com", "x@y.com"],
    });
    expect(toEmailFields("")).toEqual({ email: "", otherEmails: [] });
  });

  it("shows a saved client's emails main first", () => {
    expect(joinEmails("a@b.com", ["c@d.com"])).toBe("a@b.com, c@d.com");
    expect(joinEmails(null, [])).toBe("");
  });

  it("checks every email and duplicates", () => {
    expect(validateEmails("a@b.com, c@d.com", false)).toBeUndefined();
    expect(validateEmails("a@b.com, abc@", false)).toContain("abc@");
    expect(validateEmails("a@b.com, A@b.com", false)).toContain("twice");
    expect(validateEmails("", false)).toBeUndefined();
    expect(validateEmails("", true)).toBeTruthy();
  });
});
