import { request } from "./http.ts";

export type SearchConsoleSettings = {
  configured: boolean;
  /** settings = saved here by the Super Admin; env = from the server's .env file. */
  source: "settings" | "env" | null;
  /** The robot email to add as a user in Search Console. */
  clientEmail: string | null;
  platformProperty: string | null;
  updatedAt: string | null;
};

export type SearchConsoleSettingsResponse = { settings: SearchConsoleSettings; properties: string[] };
export type SearchConsoleSettingsInput = { serviceAccountJson?: string; platformProperty?: string };

const BASE = "/admin/settings/search-console";

/** Super Admin: the Google key every website's Analytics uses. */
export const adminSearchConsoleApi = {
  get: () => request<SearchConsoleSettingsResponse>(BASE),
  save: (input: SearchConsoleSettingsInput) => request<SearchConsoleSettingsResponse>(BASE, { method: "PUT", body: input }),
  remove: () => request<SearchConsoleSettingsResponse>(BASE, { method: "DELETE" }),
};
