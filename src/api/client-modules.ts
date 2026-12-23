import { request } from "./http.ts";

type ModuleStatus = {
  /** Chosen by the client. Kept while the Super Admin blocks it. */
  installed: boolean;
  /** False while the Super Admin blocks it for this client. */
  allowed: boolean;
  /** Installed and allowed; a submodule also needs its module. */
  active: boolean;
};

export type Submodule = ModuleStatus & { key: string; name: string; summary: string };

export type ModuleCategory = "business" | "marketing" | "ai";

export type ClientModule = Submodule & {
  /** Hidden from the company until the Super Admin allows it. */
  adminOnly: boolean;
  category: ModuleCategory;
  /** Worth knowing before installing. */
  installNote: string | null;
  /** What stops when it is removed. */
  removeNote: string;
  submodules: Submodule[];
};

type ModulesResponse = { modules: ClientModule[] };

/** The signed-in client's own modules (Apps page). */
export const accountModulesApi = {
  list: () => request<ModulesResponse>("/account/modules").then((data) => data.modules),
  setInstalled: (key: string, installed: boolean) =>
    request<ModulesResponse>(`/account/modules/${key}`, { method: "PUT", body: { installed } }).then((data) => data.modules),
};

/** Super Admin: one client's modules. */
export const adminClientModulesApi = {
  list: (clientId: string) => request<ModulesResponse>(`/admin/clients/${clientId}/modules`).then((data) => data.modules),
  change: (clientId: string, key: string, change: { installed?: boolean; allowed?: boolean }) =>
    request<ModulesResponse>(`/admin/clients/${clientId}/modules/${key}`, { method: "PUT", body: change }).then((data) => data.modules),
};
