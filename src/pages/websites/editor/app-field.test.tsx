import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ThemeSettings } from "../../../site-kit/index.ts";
import { AppField, withAppAnswer } from "./AppField.tsx";

const theme = {
  colors: { primary: "#1F4D3A", secondary: "#E0663A", background: "#FFFFFF", surface: "#F3F6F2", text: "#16231D", muted: "#5E6B64" },
  fonts: { heading: "inter", body: "inter" },
  buttonStyle: "filled",
  cardStyle: "border",
  radius: "lg",
  containerWidth: 1200,
  sectionSpacing: "normal",
} as ThemeSettings;

describe("phone app setting", () => {
  it("asks the question until the owner answers", () => {
    const html = renderToStaticMarkup(<AppField theme={theme} onChange={() => {}} />);
    expect(html).toContain("Do you also want this website as a phone app?");
    expect(html).not.toContain("App name");
  });

  it("saving an answer keeps earlier app details", () => {
    const named = { ...theme, app: { enabled: true, name: "ARA" } };
    expect(withAppAnswer(theme, false).app).toEqual({ enabled: false });
    expect(withAppAnswer(named, false).app).toEqual({ enabled: false, name: "ARA" });
  });

  it("shows name, icon and colour fields only when the app is on", () => {
    const on = renderToStaticMarkup(<AppField theme={withAppAnswer(theme, true)} onChange={() => {}} />);
    expect(on).toContain("App name");
    expect(on).toContain("App icon");
    const off = renderToStaticMarkup(<AppField theme={withAppAnswer(theme, false)} onChange={() => {}} />);
    expect(off).toContain("Let customers install this website as an app");
    expect(off).not.toContain("App name");
  });
});
