import { request } from "./http.ts";

/** A company's own OpenAI key. The full key is never sent back. */
export type ClientAiKey = {
  /** Super Admin switch: the company may use its own key. */
  available: boolean;
  hasKey: boolean;
  /** e.g. "sk-••••••••3f9a" */
  maskedKey: string | null;
  updatedAt: string | null;
  /** AI runs on this key (switch on and a key saved): no connects used. */
  inUse: boolean;
};

type Response = { aiKey: ClientAiKey };

function keyApi(base: string) {
  return {
    get: () => request<Response>(base).then((data) => data.aiKey),
    /** OpenAI checks the key before it is saved. */
    save: (apiKey: string) => request<Response>(base, { method: "PUT", body: { apiKey } }).then((data) => data.aiKey),
    remove: () => request<Response>(base, { method: "DELETE" }).then((data) => data.aiKey),
  };
}

/** The signed-in company's own key. */
export const accountAiKeyApi = keyApi("/account/ai-key");

/** Super Admin: a company's switch and key. */
export function adminAiKeyApi(clientId: string) {
  const base = `/admin/clients/${clientId}/ai-key`;
  return {
    ...keyApi(base),
    setAvailable: (available: boolean) =>
      request<Response>(`${base}/available`, { method: "PATCH", body: { available } }).then((data) => data.aiKey),
  };
}
