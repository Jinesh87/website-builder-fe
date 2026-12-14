import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import type { AuthUser } from "../../api/auth.ts";
import { AuthContext } from "../../auth/auth-context.ts";
import AccountSettingsPage from "./AccountSettingsPage.tsx";

const user = {
  id: "u1",
  email: "owner@example.com",
  username: null,
  fullName: "Owner",
  phone: null,
  role: "CLIENT",
  status: "ACTIVE",
  emailVerified: true,
  client: { id: "c1", businessName: "Ramu" },
  createdAt: new Date(0).toISOString(),
} as AuthUser;
const auth = { user, loading: false, login: async () => ({ user }), logout: async () => {}, setSessionUser: () => {} };

const render = (url: string) =>
  renderToStaticMarkup(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[url]}>
        <AccountSettingsPage />
      </MemoryRouter>
    </AuthContext.Provider>,
  );

describe("account settings media library tab", () => {
  it("offers a Media library tab", () => {
    expect(render("/account")).toMatch(/role="tab"(?:(?!<\/button>).)*Media library/s);
  });

  it("opens the media library from ?tab=media", () => {
    const html = render("/account?tab=media");
    expect(html).toContain("Images, videos and documents for your websites.");
    expect(html).toMatch(/aria-selected="true"(?:(?!<\/button>).)*Media library/s);
  });
});
