import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import type { AuthUser } from "../api/auth.ts";
import { AuthContext } from "../auth/auth-context.ts";
import ClientLayout from "./ClientLayout.tsx";

function render(shopFeatureEnabled: boolean, url: string, accountsFeatureEnabled = false, activeModules: string[] = []): string {
  const user = {
    id: "u1",
    email: "owner@example.com",
    username: null,
    fullName: "Shop Owner",
    phone: null,
    role: "CLIENT",
    status: "ACTIVE",
    emailVerified: true,
    client: { id: "c1", businessName: "Ramu", shopFeatureEnabled, accountsFeatureEnabled, activeModules },
    createdAt: new Date(0).toISOString(),
  } as AuthUser;
  const auth = { user, loading: false, login: async () => ({ user }), logout: async () => {}, setSessionUser: () => {} };
  return renderToStaticMarkup(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[url]}>
        <ClientLayout />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

const links = (html: string) => [...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]*(?:<[^a][^>]*>[^<]*)*)<\/a>/g)].map((m) => m[1]);

describe("client sidebar shop links", () => {
  it("shows Products, Inventory and Orders under Shop when the shop is on", () => {
    const html = render(true, "/dashboard");
    expect(links(html)).toEqual(expect.arrayContaining(["/shop?section=products", "/shop?section=inventory", "/shop?section=orders"]));
  });

  it("hides them when the shop feature is off", () => {
    expect(render(false, "/dashboard")).not.toContain("section=orders");
  });

  it("keeps the chosen website and highlights the open section", () => {
    const html = render(true, "/shop?website=w1&section=orders");
    expect(html).toContain('href="/shop?website=w1&amp;section=inventory"');
    expect(html).toMatch(/class="[^"]*font-semibold[^"]*"[^>]*href="\/shop\?website=w1&amp;section=orders"|href="\/shop\?website=w1&amp;section=orders"[^>]*class="[^"]*font-semibold/);
  });
});

describe("client sidebar analytics", () => {
  it("links to the Analytics page", () => {
    expect(links(render(false, "/dashboard"))).toContain("/analytics");
  });
});

describe("client sidebar media library", () => {
  it("leaves it out of the sidebar (it lives in Account settings)", () => {
    const hrefs = links(render(false, "/dashboard"));
    expect(hrefs).not.toContain("/media");
    expect(hrefs).toContain("/account");
  });
});

describe("client sidebar accounts links", () => {
  it("shows Accounts without a shop once it is installed, with the parts that are on", () => {
    const hrefs = links(render(false, "/dashboard", true, ["accounts", "accounts.stock", "accounts.purchases"]));
    expect(hrefs).toEqual(expect.arrayContaining(["/accounts?section=invoices", "/accounts?section=stock", "/accounts?section=purchases"]));
    expect(hrefs).toContain("/accounts?section=suppliers");
    expect(hrefs).not.toContain("/accounts?section=reports");
    expect(hrefs.some((href) => href.startsWith("/shop"))).toBe(false);
  });

  it("hides it otherwise", () => {
    expect(render(true, "/dashboard")).not.toContain("/accounts");
  });
});

describe("client sidebar apps link", () => {
  it("always shows Apps", () => {
    expect(links(render(false, "/dashboard"))).toContain("/apps");
  });
});
