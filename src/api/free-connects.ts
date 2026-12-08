import { request } from "./http.ts";

export type FreeConnectsStatus = "ACTIVE" | "USED" | "EXPIRED" | "CANCELLED";

/** Free connects a Super Admin gave a company. */
export type FreeConnectsGrant = {
  id: string;
  amountRupees: number;
  connects: number;
  remaining: number;
  expiresAt: string;
  note: string | null;
  status: FreeConnectsStatus;
  createdAt: string;
  endedAt: string | null;
};

export type GiveFreeConnects = { rupees: number; expiresOn: string; note: string };

/** Super Admin: a company's free connects. */
export function freeConnectsApi(clientId: string) {
  const base = `/admin/clients/${clientId}/free-connects`;
  return {
    list: () => request<{ grants: FreeConnectsGrant[]; connectsPerRupee: number }>(base),
    give: (input: GiveFreeConnects) =>
      request<{ grant: FreeConnectsGrant }>(base, { method: "POST", body: input }).then((data) => data.grant),
    cancel: (grantId: string) =>
      request<{ grant: FreeConnectsGrant }>(`${base}/${grantId}/cancel`, { method: "POST" }).then((data) => data.grant),
  };
}
