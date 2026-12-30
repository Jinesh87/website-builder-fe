import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { easeJustifiedCss, easeJustifiedText } from "./imported-justify.ts";
import { ImportedHtmlBlock } from "./sections/ImportedHtmlSection.tsx";

const P = (text: string) => `<p data-wb-text-id="t18" style="font-size: 20px !important; text-align: justify !important;">${text}</p>`;
const ML = "കുടുംബപാരമ്പര്യവും ചരിത്രവും ദേവിയുടെ";

describe("justified text in long-word languages", () => {
  it("draws Malayalam from the left and keeps the other styles", () => {
    expect(easeJustifiedText(P(ML))).toBe(P(ML).replace("justify", "start"));
    expect(easeJustifiedText(P(`<span>${ML}</span><br>2016`))).toContain("text-align: start");
  });

  it("leaves English, and English with one Malayalam word, justified", () => {
    const mixed = P("The temple is known as കാവ് among the devotees who visit every single day.");
    expect(easeJustifiedText(P("The temple's rich family heritage") + mixed)).not.toContain("start");
  });

  it("decides text by text", () => {
    expect(easeJustifiedText(P("English words here") + P(ML))).toBe(P("English words here") + P(ML).replace("justify", "start"));
  });

  it("leaves centred Malayalam alone", () => {
    const centred = P(ML).replace("justify", "center");
    expect(easeJustifiedText(centred)).toBe(centred);
  });

  it("also covers text justified by the section's own CSS", () => {
    const css = ".wb-site .wbi-abcd1234 p{text-align:justify}";
    expect(easeJustifiedCss(css, `<p>${ML}</p>`)).toContain("text-align: start");
    expect(easeJustifiedCss(css, "<p>The temple's rich family heritage</p>")).toBe(css);
  });

  it("applies when a section is drawn, without changing the saved text", () => {
    const data = { html: P(ML), css: "", scope: "wbi-abcd1234" };
    expect(renderToStaticMarkup(<ImportedHtmlBlock data={data as never} />)).toContain("text-align: start");
    expect(data.html).toContain("justify");
  });
});
